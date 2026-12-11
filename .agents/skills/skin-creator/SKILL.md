---
name: skin-creator
description: >-
  Use this skill whenever the user wants to create, design, customize, port, or
  validate a Flying Lyrics Skin Mode CSS skin in this repository.
---

# Flying Lyrics Skin Creator

A step-by-step workflow to design, build, and validate standard W3C CSS skins for **Flying Lyrics** Skin Mode.

## Reference & Tooling

- **DOM & CSS Contract**: [dom-and-css-contract.md](./references/dom-and-css-contract.md) — full DOM tree, `:root` tokens, state classes, and sanitizer regexes.
- **Validator Script**: [validate-skin.mjs](./scripts/validate-skin.mjs) — zero-dependency Node.js validator matching `skinSanitizer.js` and `skins.json` rules.
- **Starter Template**: [`../../../skin-template.css`](../../../skin-template.css).
- **Live Example**: [`../../../skins/angels-of-delusion/angels-of-delusion.css`](../../../skins/angels-of-delusion/angels-of-delusion.css).
- **Character-Portrait Patterns**: [character-portrait-patterns.md](./references/character-portrait-patterns.md) — WebP asset sizing (`~900–1000px` sharp-YUV), unclipped `contain` full-height portraits (`left: 0; right: 0; top: 2%`), contour-adaptive `margin-right` rows, and `960x536` banners.

## Step-by-Step Workflow

### 1. Clarify the Skin Brief
Before writing CSS:
- **Research Character & Lore (Web Search)**: For any character-themed skin, always search the web for lore, faction, personality, abilities/weapons, quotes, outfits, colors, and motifs before designing.
- **Inspect Existing Skins for a New Button Layout**: Check all existing skins in `skins/*/*.css` and design a **new button layout** (`.fl-controls-row`, `.fl-utility-row`, `.fl-controls-deck`, `.fl-btn-like`) that differs from all previous skins *(except palette variants of the same character)*.
- **Inventory & Map Materials**: Inspect any provided `Plan/<Character>/` materials and specify which exact images/assets will be used and where (`.fl-deco-2`, `.fl-deco-1`, `.fl-cover-art.is-empty`, `.fl-brand::before`, `banner.jpg`).
- **Confirm Concise Skin Details**:
  - **Skin Name & ID**: Display name (`@name`) and kebab-case folder/file ID (e.g., `midnight-vinyl`).
  - **Author**: Handle for `/* @author: ... */`.
  - **Aesthetic & Palette**: Mood, colors (`--fl-bg`, `--fl-surface`, `--fl-border`, `--fl-accent`, active/inactive lyric colors), and Google Fonts v2 families.
  - **Layout & Features**: Distinct button layout, CSS Grid/`order` structure, decorative layers (`.fl-deco-1`, `.fl-deco-2`), and scroll style (smooth vs. instant/stepped).

### 2. Scaffold the Skin Files
1. Create `skins/<id>/<id>.css` starting from `skin-template.css` (or a clean structure with `@name` and `@author` headers).
2. Read [dom-and-css-contract.md](./references/dom-and-css-contract.md) if you need exact IDs, classes, or state selectors.

### 3. Implement the CSS
Follow these rules while authoring `skins/<id>/<id>.css`:
- **Metadata**: Put `/* @name: ... */` and `/* @author: ... */` on lines 1–2.
- **Fonts**: Use `@import url('https://fonts.googleapis.com/css2?...');` only.
- **Tokens**: Define `:root` variables (`--fl-bg`, `--fl-surface`, `--fl-border`, `--fl-accent`, `--fl-lyric-active`, `--fl-lyric-inactive`).
- **Scale & Controls**:
  - Use `--fl-font-scale` for `.fl-lyric-romaji`, `.fl-lyric-text`, and `.fl-lyric-trans` so `A-` / `A+` zoom works.
  - Style `.fl-btn` states: `:hover`, `:active`, `:disabled`, `[aria-pressed="true"]`, `.is-active`, `.cc-active`.
  - Style `#sync-indicator` states: `.is-retrying`, `.is-synced`, `.is-missing`, `.is-failed`.
- **Lyric States**: Differentiate `.fl-lyric-line.is-past`, `.fl-lyric-line.is-active`, and `.fl-lyric-line.is-future`.
- **Inline Assets**: If embedding SVG/WebP patterns or icons via `url(...)`, keep each `data:image/...` URI **<= 96 KB** and total CSS **<= 160 KB**.

### 4. Validate the Skin
Run the validator from the repository root:
```bash
node .agents/skills/skin-creator/scripts/validate-skin.mjs <id>
```
Fix any errors (oversized CSS/data URI, disallowed `@import` or external `url()`, unsafe CSS, missing metadata) until it exits with code `0`.

### 5. Register & Test
1. If the user wants the skin published to the Community Gallery, add an entry to `skins.json`:
   ```json
   {
     "id": "<id>",
     "name": "<Display Name>",
     "author": "<Author>",
     "cssUrl": "https://crlyzd.github.io/flying-lyrics-skins/skins/<id>/<id>.css"
   }
   ```
   Include `"banner": "https://crlyzd.github.io/flying-lyrics-skins/skins/<id>/banner.jpg"` if `banner.jpg` exists (recommended landscape, <= 200 KB).
2. Re-run `node .agents/skills/skin-creator/scripts/validate-skin.mjs` (without arguments) to validate all skins and `skins.json`.
3. Tell the user how to preview immediately in Flying Lyrics:
   - **Quickest**: Open Flying Lyrics popup → **Visuals → Skins** → paste CSS into **Custom CSS** (or import the `.css` file).
   - **Remote**: Push to GitHub / Gist and paste the raw HTTPS URL in **Skins → Community**.
