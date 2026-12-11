# Flying Lyrics Skins — Agent Rules

This repository hosts community CSS skins for **Flying Lyrics** Skin Mode, served via GitHub Pages and fetched by the extension's **Skins → Community** gallery.

## Repository Structure

```text
flying-lyrics-skins/
├── skins.json              # Gallery index fetched by Flying Lyrics
├── skin-template.css       # Starter template with all CSS variables & DOM classes
└── skins/                  # One folder per skin (<id> in kebab-case)
    └── <skin-id>/
        ├── <skin-id>.css   # Main skin stylesheet (<= 160 KB)
        └── banner.jpg      # Optional gallery preview image (landscape, <= 200 KB recommended)
```

## Mandatory Skin Constraints (MV3 Sanitizer & Gallery Rules)

Every skin MUST pass the extension's `skinSanitizer.js` and `popup-skins-community.js` checks:

1. **Max CSS Size**: **160 KB (163,840 bytes)** hard cap. Anything larger is truncated.
2. **Metadata Headers**: Always include at the top of `<skin-id>.css`:
   ```css
   /* @name: Display Name */
   /* @author: AuthorHandle */
   ```
3. **Allowed `@import` Rules**: Only Google Fonts v2 (`https://fonts.googleapis.com/css2?...`). All other `@import` and `@charset` rules are stripped.
4. **Allowed `url(...)` References**: External `url(...)` links are stripped for privacy and MV3 security. Only inline `data:image/(svg+xml|png|webp|jpeg)` URIs **<= 96 KB (98,304 chars)** are permitted inside CSS.
5. **Blocked Unsafe CSS**: Never use `expression()`, `-moz-binding:`, `behavior:`, or `<style>` tags.
6. **`skins.json` Allowlisted Hosts**: `cssUrl` and `banner` must use `https://` on `crlyzd.github.io`, `raw.githubusercontent.com`, or `gist.githubusercontent.com`.

## Skin Design & Quality Standards

- **Unique Button Layout Per Skin**: Always design a **new, distinct button layout** (`.fl-controls-row`, `.fl-utility-row`, `.fl-btn-like`, and `.fl-controls-deck` spatial geometry, ordering, and button shapes) that differs from **all previous skins** in `skins/`. Before planning or coding a new skin, inspect existing `skins/*/*.css` button layouts so no previous layout is repeated across different characters/themes *(theme/palette variants within the same character family may share their base skin's layout)*.
- **Mandatory Web Research for Character Skins**: Whenever creating a character-themed skin, **always search the web** first for the character's lore, faction, personality, combat mechanics/abilities, signature weapons/items, quotes, outfits, official color palette, and visual motifs before designing or writing CSS.
- **Document Planned Assets & Materials Upfront**: Before implementing a skin (especially when a `Plan/<Character>/` materials folder exists), inspect the available files (dimensions, alpha transparency, visual subjects) and explicitly tell the user **which exact images/materials will be used and where** in the skin.
- **Use `:root` Tokens**: Override `--fl-bg`, `--fl-surface`, `--fl-border`, `--fl-accent`, `--fl-lyric-active`, and `--fl-lyric-inactive` so Quick Color Overrides in the popup work seamlessly.
- **Respect User Preferences**:
  - `body[data-fl-eco="true"]` pauses animations/transitions; avoid relying on animations for essential visibility.
  - `body[data-fl-fluid="true"]` enables smooth lyric scrolling by default via `:where(body[data-fl-fluid="true"]) .fl-lyrics-viewport`. Only override `scroll-behavior` intentionally (e.g. `auto` for retro/e-ink skins).
  - Respect `--fl-font-scale` on lyric text sizes (or `calc(... * var(--fl-font-scale))`) so the `A-` / `A+` zoom buttons continue to work.
- **Contrast & Active States**: Ensure `.fl-lyric-line.is-active`, `.fl-lyric-line.is-past`, `.fl-btn[aria-pressed="true"]`, `.fl-btn.is-active`, `.fl-btn.cc-active`, and `.fl-back-btn` all have clear WCAG-readable contrast.
- **No Unintended Overflow**: Keep `body.fl-skin-root` non-scrolling (`overflow: hidden`) and `.fl-lyrics-viewport` with `min-height: 0; flex: 1;` (or equivalent grid row `minmax(0, 1fr)`).

## Workflow

Whenever the user asks to create, edit, port, or validate a skin, activate the **`skin-creator`** skill at `.agents/skills/skin-creator/SKILL.md`.
For machine-specific sibling paths (e.g. `flying-lyrics` on home vs. work PC), check `.agents/local/paths.md` (gitignored) first before falling back to `../flying-lyrics`.

### Grouped & Staged Git Commit Automation

When the user asks for a commit message or asks to commit changes:
1. **Inspect Status**: Run `git status -s` and inspect untracked/modified changes with `git diff`.
2. **Similarity Grouping**: Group files by logical category/layer based on their semantic relationship (e.g. skin collection, gallery registry, agent rules/skills, tooling). Never lump unrelated changes across the entire repository into a single monolithic commit.
3. **Stage by Group**: Stage each group separately using `git add <file1> <file2> ...`.
4. **Two-Tier Commit Message Construction**:
   - **Broad summary (Line 1)**: Concise overarching summary of the batch purpose.
   - **Specific items (Body)**: Detailed per-file/per-feature bullet points documenting exact changes.
5. **Execute Commits**: Run the commit command directly (e.g., `git commit -m "<broad summary>" -m "<detailed file bullets>"`) so the user does not have to type it manually.
6. **Report**: Present the staged groups, commit hashes, and messages to the user for final review.
