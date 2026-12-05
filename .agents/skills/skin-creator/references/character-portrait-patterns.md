# Character-Portrait & Contour-Adaptive Skin Patterns

Lessons and proven CSS patterns from building character-themed skins (e.g. `sunbringer-zzz`, `angels-of-delusion`).

---

## 1. Compressing Assets for MV3 Sanitizer Limits

- `skinSanitizer.js` enforces **<= 98,304 chars (96 KB)** per inline `data:image/...` URI and **<= 163,840 bytes (160 KB)** total CSS.
- **Full-body transparent portraits**: Scale to `~900–1000px` height with Lanczos resampling and encode as lossy WebP with alpha + `sharp-yuv` (`magick ... -resize x1000 -filter Lanczos -define webp:method=6 -define webp:use-sharp-yuv=true -quality 82`), targeting **<= 85,000 base64 chars** (`~62 KB` binary) so lines stay crisp on tall PiP windows and HiDPI/scaled monitors.
- **Emblems / logos**: Scale to `~150–180px` width as WebP, targeting **<= 8,000 base64 chars** (`~5–6 KB` binary).
- Always clean up temporary `.webp` files after base64-encoding into CSS.

---

## 2. Right-Standing Edge-to-Edge Portrait (`.fl-deco-2`)

`skin-base.css` sets `inset: 0;` (`top: 0; right: 0; bottom: 0; left: 0;`) on `.fl-deco-1` and `.fl-deco-2`.

- **Avoid narrow `width: 68%` boxes:** Clipping `.fl-deco-2` to `width: 68%` + `left: auto` slices off left-flowing hair or accessories whenever the PiP window is tall and narrow (`W / H` smaller than the portrait's aspect ratio). Instead, span full width (`left: 0; right: 0; width: auto; top: 2%; bottom: 0;`).
- **Unclipped full-height scaling (`background-size: contain;`):** With `left: 0; right: 0; top: 2%; bottom: 0;` and `background-position: right bottom; background-size: contain;`, the character stands at `98%` height in normal windows and scales down proportionally in ultra-skinny windows without ever slicing hair or sleeves.
- **Pop-out layering (`z-index: 10`)**: Setting `z-index: 10; pointer-events: none;` lets hair/horn tips overlap UI borders like a 3D pop-out card while keeping every button and lyric clickable.

```css
.fl-deco-2 {
    display: block;
    position: absolute;
    top: 2%;
    right: 0;
    bottom: 0;
    left: 0;
    width: auto;
    z-index: 10;
    pointer-events: none;
    background-image: var(--sb-portrait);
    background-position: right bottom;
    background-size: contain;
    background-repeat: no-repeat;
}
```

---

## 3. Contour-Adaptive (Non-Uniform) Left-Stage UI

Instead of locking all UI rows into a single straight-line column, use a 1-column grid (`grid-template-columns: minmax(0, 1fr);`) with `.fl-controls-deck { display: contents; }` and tune `margin-right` per row so cards hug the character's silhouette:

- **Top bar (`.fl-header`)**: `margin-right: 0;` to span full width to the right edge.
- **Controls / Utility / Seeker**: Step `margin-right` outward/inward to clear the head and windblown hair without covering the face.
- **Track Card / Lyrics Viewport**: Step back outward into the open space beside the waist and legs, using `backdrop-filter: blur(7px)` on translucent surfaces.

---

## 4. WCAG Contrast on Inactive Lyrics & Badges

- Do **not** compound low `opacity` (`< 0.7`) on `.fl-lyric-line.is-past` / `.is-future` with a low-alpha `--fl-lyric-inactive` (`rgba(..., 0.56)`), as the combined alpha drops contrast below 4.5:1.
- Keep `.fl-lyric-line.is-future { opacity: 1; }`, `.fl-lyric-line.is-past { opacity: 0.8; }`, and `--fl-lyric-inactive` at `~0.84–0.86` alpha (or equivalent high-contrast color on light themes).

---

## 5. Gallery Banner Standard (`banner.jpg`)

- Landscape **`960x536`** JPEG (`quality=88, optimize=True`), keeping file size well under the `200 KB` recommendation (typically `~90–130 KB`).
