#!/usr/bin/env node
/**
 * Zero-dependency validator for Flying Lyrics Community Skins.
 * Mirrors src/content/ui/skinSanitizer.js and src/popup/js/popup-skins-community.js.
 *
 * Usage:
 *   node .agents/skills/skin-creator/scripts/validate-skin.mjs            # Validate all skins & skins.json
 *   node .agents/skills/skin-creator/scripts/validate-skin.mjs <skin-id>  # Validate a specific skin
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..', '..', '..', '..');
const SKINS_DIR = path.join(REPO_ROOT, 'skins');
const SKINS_JSON_PATH = path.join(REPO_ROOT, 'skins.json');

const MAX_CSS_BYTES = 163840;
const MAX_DATA_URI_CHARS = 98304;
const MAX_BANNER_WARN_BYTES = 200 * 1024;
const ALLOWED_HOSTS = new Set([
    'crlyzd.github.io',
    'raw.githubusercontent.com',
    'gist.githubusercontent.com'
]);

const GOOGLE_FONT_IMPORT_RE = /^@import\s+(?:url\(\s*(['"]?)(https:\/\/fonts\.googleapis\.com\/css2\?[^)'"\s;]+)\1\s*\)|(['"])(https:\/\/fonts\.googleapis\.com\/css2\?[^'"\s;]+)\3)\s*;?$/i;
const ALLOWED_DATA_URI_RE = /^data:image\/(?:svg\+xml|png|webp|jpeg);base64,[a-z0-9+/=]+$/i;
const ALLOWED_SVG_UTF8_RE = /^data:image\/svg\+xml[;,]/i;
const UNSAFE_CSS_RE = /(?<![a-z-])expression\s*\(|-moz-binding\s*:|(?<![a-z-])behavior\s*:|<\/?style/i;

function isAllowedHttpsUrl(rawUrl) {
    try {
        const parsed = new URL(String(rawUrl).trim());
        return parsed.protocol === 'https:' && ALLOWED_HOSTS.has(parsed.hostname.toLowerCase());
    } catch {
        return false;
    }
}

function validateCssFile(skinId, cssPath) {
    const errors = [];
    const warnings = [];

    if (!fs.existsSync(cssPath)) {
        errors.push(`Missing CSS file: ${path.relative(REPO_ROOT, cssPath)}`);
        return { errors, warnings };
    }

    const rawCss = fs.readFileSync(cssPath, 'utf8');
    const byteLength = Buffer.byteLength(rawCss, 'utf8');

    if (!rawCss.trim()) {
        errors.push('CSS file is empty.');
    }
    if (byteLength > MAX_CSS_BYTES) {
        errors.push(`CSS size ${byteLength} bytes exceeds 160 KB (${MAX_CSS_BYTES} bytes) cap.`);
    }

    const nameMatch = rawCss.match(/\/\*\s*@name:\s*([^*\n\r]{1,48})\s*\*\//i);
    const authorMatch = rawCss.match(/\/\*\s*@author:\s*([^*\n\r]{1,48})\s*\*\//i);
    if (!nameMatch) warnings.push('Missing /* @name: ... */ metadata comment.');
    if (!authorMatch) warnings.push('Missing /* @author: ... */ metadata comment.');

    if (UNSAFE_CSS_RE.test(rawCss)) {
        errors.push('Contains unsafe legacy CSS (expression, -moz-binding, behavior, or <style> tag).');
    }

    if (/@charset\s+[^;]+;/i.test(rawCss)) {
        errors.push('Contains @charset rule (stripped by sanitizer).');
    }

    const imports = rawCss.match(/@import\s+[^;]+;?/gi) || [];
    for (const imp of imports) {
        if (!GOOGLE_FONT_IMPORT_RE.test(imp.trim())) {
            errors.push(`Disallowed @import rule: ${imp.trim()}`);
        }
    }

    const urlMatches = rawCss.matchAll(/url\(([^)]+)\)/gi);
    for (const match of urlMatches) {
        const inner = match[1].trim().replace(/^['"]|['"]$/g, '');
        if (!inner) {
            errors.push('Empty url() reference found.');
            continue;
        }
        if (inner.startsWith('https://fonts.googleapis.com/css2?')) {
            continue;
        }
        if (ALLOWED_DATA_URI_RE.test(inner) || ALLOWED_SVG_UTF8_RE.test(inner)) {
            if (inner.length > MAX_DATA_URI_CHARS) {
                errors.push(`Inline data URI length (${inner.length} chars) exceeds 96 KB (${MAX_DATA_URI_CHARS} chars) cap.`);
            }
            continue;
        }
        errors.push(`Disallowed url() reference (stripped by MV3 sanitizer): ${inner.slice(0, 80)}`);
    }

    const bannerPath = path.join(path.dirname(cssPath), 'banner.jpg');
    if (fs.existsSync(bannerPath)) {
        const bannerSize = fs.statSync(bannerPath).size;
        if (bannerSize > MAX_BANNER_WARN_BYTES) {
            warnings.push(`banner.jpg is ${(bannerSize / 1024).toFixed(1)} KB (recommended <= 200 KB).`);
        }
    }

    return { errors, warnings, byteLength };
}

function validateSkinsJson(targetId = null) {
    const errors = [];
    const warnings = [];

    if (!fs.existsSync(SKINS_JSON_PATH)) {
        errors.push('Missing skins.json at repository root.');
        return { errors, warnings };
    }

    let parsed;
    try {
        parsed = JSON.parse(fs.readFileSync(SKINS_JSON_PATH, 'utf8'));
    } catch (err) {
        errors.push(`Invalid JSON in skins.json: ${err.message}`);
        return { errors, warnings };
    }

    if (!Array.isArray(parsed.skins)) {
        errors.push('skins.json must contain a "skins" array.');
        return { errors, warnings };
    }

    const seenIds = new Set();
    for (const entry of parsed.skins) {
        if (!entry || typeof entry !== 'object') {
            errors.push('Invalid entry in skins.json.');
            continue;
        }
        if (!entry.id || !/^[a-z0-9-]+$/.test(entry.id)) {
            errors.push(`Invalid or non-kebab-case id in skins.json: "${entry.id}"`);
        } else if (seenIds.has(entry.id)) {
            errors.push(`Duplicate id in skins.json: "${entry.id}"`);
        } else {
            seenIds.add(entry.id);
        }

        if (targetId && entry.id !== targetId) continue;

        if (!entry.name) errors.push(`Entry "${entry.id}" is missing "name".`);
        if (!entry.author) warnings.push(`Entry "${entry.id}" is missing "author".`);
        if (!isAllowedHttpsUrl(entry.cssUrl)) {
            errors.push(`Entry "${entry.id}" has disallowed cssUrl: "${entry.cssUrl}"`);
        }
        if (entry.banner && !isAllowedHttpsUrl(entry.banner)) {
            errors.push(`Entry "${entry.id}" has disallowed banner URL: "${entry.banner}"`);
        }
    }

    return { errors, warnings };
}

function main() {
    const targetId = process.argv[2]?.trim() || null;
    let skinIds = [];

    if (targetId) {
        skinIds = [targetId];
    } else if (fs.existsSync(SKINS_DIR)) {
        skinIds = fs.readdirSync(SKINS_DIR, { withFileTypes: true })
            .filter(d => d.isDirectory())
            .map(d => d.name);
    }

    let totalErrors = 0;
    let totalWarnings = 0;

    for (const id of skinIds) {
        const cssPath = path.join(SKINS_DIR, id, `${id}.css`);
        const res = validateCssFile(id, cssPath);
        const sizeLabel = res.byteLength != null ? `${(res.byteLength / 1024).toFixed(1)} KB` : 'missing';
        console.log(`\n[Skin: ${id}] (${sizeLabel})`);

        for (const w of res.warnings) {
            totalWarnings++;
            console.log(`  WARN: ${w}`);
        }
        for (const e of res.errors) {
            totalErrors++;
            console.error(`  FAIL: ${e}`);
        }
        if (res.errors.length === 0 && res.warnings.length === 0) {
            console.log('  PASS');
        }
    }

    const jsonRes = validateSkinsJson(targetId);
    console.log('\n[skins.json]');
    for (const w of jsonRes.warnings) {
        totalWarnings++;
        console.log(`  WARN: ${w}`);
    }
    for (const e of jsonRes.errors) {
        totalErrors++;
        console.error(`  FAIL: ${e}`);
    }
    if (jsonRes.errors.length === 0 && jsonRes.warnings.length === 0) {
        console.log('  PASS');
    }

    console.log(`\nSummary: ${totalErrors} error(s), ${totalWarnings} warning(s).`);
    process.exit(totalErrors > 0 ? 1 : 0);
}

main();
