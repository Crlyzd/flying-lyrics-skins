# Flying Lyrics — Community Skins

Community-made CSS skins for **Flying Lyrics** Skin Mode, hosted on GitHub Pages and fetched directly by the extension's **Skins → Community** gallery.

## Repository Structure

```text
flying-lyrics-skins/
├── skins.json              # Index fetched by Flying Lyrics
├── skin-template.css       # Starter template with all CSS variables & DOM classes
└── skins/                  # One folder per community skin
    └── your-skin-id/
        ├── your-skin-id.css
        └── banner.jpg      # Optional preview image (.jpg / .webp / .png)
```

## Creating a Skin

1. Copy [`skin-template.css`](./skin-template.css) to `skins/<your-skin-id>/<your-skin-id>.css`.
2. Customize the CSS variables in `:root` and style any of the `.fl-*` classes.
3. Add metadata comments at the top of your `.css` file (`@preview` is optional for standalone `.css` sharing):
   ```css
   /* @name: Your Skin Name */
   /* @author: YourName */
   ```
4. Test your skin in Flying Lyrics:
   - Open the Flying Lyrics popup → **Skins** → paste your CSS into the **Custom CSS** editor (or import the `.css` file), **or**
   - Upload to a GitHub Gist and paste the `https://gist.githubusercontent.com/...` raw `.css` URL into **Skins → Community**.
5. Validate your skin locally before opening a PR:
   ```bash
   node .agents/skills/skin-creator/scripts/validate-skin.mjs <your-skin-id>
   ```

### Skin Rules & Limits
- **Max CSS size:** 160 KB (`163,840` bytes)
- **Fonts:** `@import url('https://fonts.googleapis.com/css2?...');` is allowed. Other `@import` and `@charset` rules are stripped.
- **Images inside CSS:** External `url(...)` links are stripped for privacy & Manifest V3 security. Use inline `data:image/...` URIs (≤ 96 KB / `98,304` chars) if your CSS needs embedded graphics, or use a `banner` image in `skins.json` for the gallery tile.
- **No unsafe CSS:** `expression()`, `-moz-binding`, `behavior`, and `<style>` tags are blocked.

### Authoring Tips & References
- **Full DOM & CSS Contract:** See [`dom-and-css-contract.md`](./.agents/skills/skin-creator/references/dom-and-css-contract.md) for the complete HTML tree, `:root` tokens, and state classes, and [`character-portrait-patterns.md`](./.agents/skills/skin-creator/references/character-portrait-patterns.md) for character-portrait WebP & layout techniques.
- **Live Examples:** Browse [`skins/angels-of-delusion/`](./skins/angels-of-delusion/angels-of-delusion.css) and [`skins/sunbringer-zzz/`](./skins/sunbringer-zzz/sunbringer-zzz.css) for grid layouts, custom controls, and portrait artwork.
- **Zoom (`A-` / `A+`):** Multiply lyric font sizes by `var(--fl-font-scale)` (e.g. `calc(15px * var(--fl-font-scale))`) so the window zoom buttons keep working.
- **Eco Mode & Fluid Motion:** `body[data-fl-eco="true"]` pauses CSS animations/transitions automatically. `body[data-fl-fluid="true"]` enables smooth lyric scrolling by default—override `scroll-behavior` on `.fl-lyrics-viewport` only if your skin intentionally wants instant/stepped scrolling.
- **Performance (Go Gentle on Heavy Filters):** Skins render live HTML/CSS at full resolution without forced downscaling, so avoid stacking many overlapping `backdrop-filter: blur(...)` cards underneath large `filter: drop-shadow(...)` portraits or heavy continuous `@keyframes` animations—this keeps CPU/GPU usage low during playback, especially around the ticking progress bar.
- **Playback & Control States:** Target `body[data-fl-state="playing|paused|waiting"]`, `.fl-btn-play[data-state="playing|paused"]`, `.fl-btn-shuffle[data-shuffle="off|on|smart"]`, `.fl-btn-repeat[data-repeat="off|all|one"]`, and `.fl-btn-like[aria-pressed="true"]`.
- **Empty / Waiting Cover Art:** `.fl-cover-art.is-empty` is active when no track is playing, no cover exists, or artwork fails to load (showing a subtle music-note fallback). Override `.fl-cover-art.is-empty` (or `body[data-fl-state="waiting"] .fl-cover-art`) with your own `background` / `background-image`, `opacity: 1`, and `@keyframes` animations—or `display: none` to hide it. Because `#skin-cover-art` is an `<img>`, `::before` / `::after` pseudo-elements do not render on `.fl-cover-art` itself; attach extra overlays to `.fl-track-card` instead.

## Submitting a Skin (Pull Request)

1. Fork this repository.
2. Add your stylesheet at `skins/<id>/<id>.css`.
3. *(Optional)* Add a compressed banner image at `skins/<id>/banner.jpg` (recommended: landscape `960×536`, ≤ 200 KB).
4. Add an entry to `skins.json`:
   ```json
   {
     "id": "your-skin-id",
     "name": "Your Skin Name",
     "author": "YourGitHubUsername",
     "cssUrl": "https://crlyzd.github.io/flying-lyrics-skins/skins/your-skin-id/your-skin-id.css",
     "banner": "https://crlyzd.github.io/flying-lyrics-skins/skins/your-skin-id/banner.jpg"
   }
   ```
   - `banner` is optional (omit it if you don't have one).
   - `cssUrl` and `banner` must use `https://` on `crlyzd.github.io`, `raw.githubusercontent.com`, or `gist.githubusercontent.com`.
5. Run `node .agents/skills/skin-creator/scripts/validate-skin.mjs` (without arguments) to validate all skins and `skins.json`.
6. Open a Pull Request with a screenshot or preview of your skin in action.

## License

Licensed under **GPL-3.0**. See [LICENSE](./LICENSE).
