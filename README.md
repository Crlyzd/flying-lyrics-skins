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
3. Add a metadata comment at the top of your `.css` file:
   ```css
   /* @name: Your Skin Name */
   ```
4. Test your skin in Flying Lyrics:
   - Open the Flying Lyrics popup → **Skins** → paste your CSS into the **Custom CSS** editor, **or**
   - Upload to a GitHub Gist and paste the `https://gist.githubusercontent.com/...` raw `.css` URL into **Skins → Community**.

### Skin Rules & Limits
- **Max CSS size:** 160 KB
- **Fonts:** `@import url('https://fonts.googleapis.com/css2?...');` is allowed. Other `@import` rules are stripped.
- **Images inside CSS:** External `url(...)` links are stripped for privacy & Manifest V3 security. Use inline `data:image/...` URIs (≤ 96 KB) if your CSS needs embedded graphics, or use a `banner` image in `skins.json` for the gallery tile.
- **No unsafe CSS:** `expression()`, `-moz-binding`, `behavior`, and `<style>` tags are blocked.

## Submitting a Skin (Pull Request)

1. Fork this repository.
2. Add your stylesheet at `skins/<id>/<id>.css`.
3. *(Optional)* Add a compressed banner image at `skins/<id>/banner.jpg` (recommended: landscape, ≤ 200 KB).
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
5. Open a Pull Request with a screenshot or preview of your skin in action.

## License

Licensed under **GPL-3.0**. See [LICENSE](./LICENSE).
