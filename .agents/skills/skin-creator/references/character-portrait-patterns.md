# Character-Portrait & Contour-Adaptive Skin Patterns

Lessons and proven CSS patterns from building character-themed skins (e.g. `sunbringer-zzz`, `angels-of-delusion`).

---

## 1. Compressing Assets for MV3 Sanitizer Limits

- `skinSanitizer.js` enforces **<= 32,768 chars** per inline `data:image/...` URI and **<= 65,536 bytes (64 KB)** total CSS.
- **Full-body transparent portraits**: Scale to `~450px` height and encode as lossy WebP with alpha (`ffmpeg` / `cwebp`), targeting **<= 24,000 base64 chars** (`~17 KB` binary).
- **Emblems / logos**: Scale to `~150–180px` width as WebP, targeting **<= 8,000 base64 chars** (`~5–6 KB` binary).
- Always clean up temporary `.webp` files after base64-encoding into CSS.

---

## 2. Right-Standing Edge-to-Edge Portrait (`.fl-deco-2`)

`skin-base.css` sets `inset: 0;` (`top: 0; right: 0; bottom: 0; left: 0;`) on `.fl-deco-1` and `.fl-deco-2`.

- **Always reset `left: auto;`**: Without `left: auto;`, `left: 0` overrides `right: 0` in LTR when `width` is set, pinning the portrait to the left side behind the lyrics.
- **Full-height scaling for tall portraits**: For vertical ~1:2 portraits, `background-size: contain;` shrinks the character to fit a narrow column width. Use `background-size: auto 98%;` with a wide container (`width: 68%;`) and `background-position: right bottom;` so the character stands full-height top-to-bottom without clipping hair or accessories.
- **Pop-out layering (`z-index: 10`)**: Setting `z-index: 10; pointer-events: none;` lets hair/horn tips overlap UI borders like a 3D pop-out card while keeping every button and lyric clickable.

```css
.fl-deco-2 {
    display: block;
    position: absolute;
    top: 0;
    right: -6px;
    bottom: 0;
    left: auto;
    width: 68%;
    z-index: 10;
    pointer-events: none;
    background-image: var(--sb-portrait);
    background-position: right bottom;
    background-size: auto 98%;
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
