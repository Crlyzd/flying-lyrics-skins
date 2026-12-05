# Flying Lyrics Skin Mode — DOM & CSS Contract

Complete reference of the Document PiP DOM shell (`skinDomBuilder.js`, `skinLyricsRenderer.js`), base styles (`skin-base.css`), and sanitizer limits (`skinSanitizer.js`).

---

## 1. DOM Hierarchy

```html
<body class="fl-skin-root" data-fl-eco="false" data-fl-fluid="true">
  <div class="fl-skin-shell">
    <div class="fl-deco-1" aria-hidden="true"></div>
    <div class="fl-deco-2" aria-hidden="true"></div>

    <header class="fl-header">
      <div class="fl-brand">FLYING LYRICS</div>
      <div class="fl-header-right">
        <div id="sync-indicator" class="fl-sync-badge">
          <div class="sync-dot"></div>
          <div class="sync-spinner"></div>
          <span id="sync-text">UNSYNCED</span>
        </div>
        <button id="back-btn" class="fl-back-btn" type="button" title="Back to tab">⤺</button>
      </div>
    </header>

    <section class="fl-track-card">
      <img id="skin-cover-art" class="fl-cover-art" alt="" />
      <div class="fl-track-meta">
        <div id="skin-track-title" class="fl-track-title"></div>
        <div id="skin-track-artist" class="fl-track-artist"></div>
        <div id="skin-track-album" class="fl-track-album"></div>
      </div>
      <button id="skin-like-btn" class="btn fl-btn fl-btn-like" type="button" aria-pressed="false" title="Like Track">
        <!-- SVG icon -->
      </button>
    </section>

    <main id="skin-lyrics-viewport" class="fl-lyrics-viewport">
      <div id="skin-lyrics-list" class="fl-lyrics-list">
        <!-- Repeated per lyric line -->
        <div class="fl-lyric-line is-past|is-active|is-future" data-index="0">
          <div class="fl-lyric-romaji"></div>
          <div class="fl-lyric-text"></div>
          <div class="fl-lyric-trans"></div>
        </div>
      </div>
    </main>

    <footer id="ui-container" class="fl-controls-deck">
      <div class="fl-progress-row">
        <span id="skin-time-current" class="fl-time-current">00:00</span>
        <div id="seeker-container" class="fl-seeker-track">
          <div id="seeker-bar" class="fl-seeker-fill"></div>
        </div>
        <span id="skin-time-duration" class="fl-time-duration">00:00</span>
      </div>

      <div class="fl-utility-row">
        <button id="skin-font-dec" class="btn fl-btn fl-btn-font-dec" type="button" title="Smaller Lyrics">A-</button>
        <button id="skin-font-inc" class="btn fl-btn fl-btn-font-inc" type="button" title="Larger Lyrics">A+</button>
        <button id="mute-btn" class="btn fl-btn fl-btn-mute" type="button" title="Mute / Unmute"><!-- SVG --></button>
        <button id="cc-btn" class="btn fl-btn fl-btn-cc" type="button" title="Translate Lyrics"><!-- SVG --></button>
      </div>

      <div id="controls" class="fl-controls-row">
        <button id="skin-shuffle-btn" class="btn fl-btn fl-btn-shuffle" type="button" title="Shuffle"><!-- SVG --></button>
        <button id="prev" class="btn fl-btn fl-btn-prev" type="button" title="Previous"><!-- SVG --></button>
        <button id="playpause" class="btn fl-btn fl-btn-play" type="button" title="Play / Pause"><!-- SVG --></button>
        <button id="next" class="btn fl-btn fl-btn-next" type="button" title="Next"><!-- SVG --></button>
        <button id="skin-repeat-btn" class="btn fl-btn fl-btn-repeat" type="button" title="Repeat"><!-- SVG --></button>
      </div>
    </footer>
  </div>

  <div id="size-warning" class="fl-size-warning">
    <div class="fl-size-warning-pill"><span>Window too small</span></div>
    <div class="fl-size-warning-sub">Please resize the window to view lyrics properly.</div>
  </div>

  <div id="seeker-tooltip" class="fl-seeker-tooltip"></div>
</body>
```

---

## 2. CSS Custom Properties (`:root`)

| Variable | Default (`skin-base.css`) | Purpose |
| :--- | :--- | :--- |
| `--fl-bg` | `#121216` | Root background |
| `--fl-surface` | `rgba(255, 255, 255, 0.06)` | Card, viewport, badge, and button surface |
| `--fl-border` | `rgba(255, 255, 255, 0.14)` | Borders on cards, badges, buttons |
| `--fl-accent` | `#1DB954` | Seeker fill, active button border/text, highlights |
| `--fl-lyric-active` | `#ffffff` | Active lyric text & root text color |
| `--fl-lyric-inactive` | `rgba(255, 255, 255, 0.55)` | Past and future lyric text color |
| `--fl-font-scale` | `1` | Dynamically updated by `A-` / `A+` buttons (`0.7` to `1.6`) |

> **Tip**: Users can override `--fl-bg`, `--fl-surface`, `--fl-border`, `--fl-accent`, `--fl-lyric-active`, and `--fl-lyric-inactive` from the popup's **Quick Color Overrides**. Reference these variables instead of hardcoding colors where appropriate.

---

## 3. State Classes & Body Attributes

### Body Attributes
- `body[data-fl-state="playing|paused|waiting"]` — Current playback state synced on every render tick (`waiting` when no track is playing).
- `body[data-fl-eco="true"]` — Eco Mode active; `skin-base.css` pauses animations and shortens transitions to `0.01ms`.
- `body[data-fl-fluid="true"]` — Fluid Motion active; `skin-base.css` sets `scroll-behavior: smooth` on `.fl-lyrics-viewport` via `:where(body[data-fl-fluid="true"]) .fl-lyrics-viewport`.

### Sync Badge (`#sync-indicator`)
- `.is-retrying` — Shows `.sync-spinner`, hides `.sync-dot`
- `.is-synced` — Synced lyrics loaded
- `.is-missing:not(.is-retrying)` — No synced lyrics found
- `.is-failed` — Fetch error

### Track Cover Art (`.fl-cover-art`)
- `.is-empty` — Active when no track is playing, no artwork exists, or artwork failed to load (`src` attribute is removed). Defaults to a subtle centered music-note `background-image` at `opacity: 0.55`.
- **Customizing / animating the placeholder**: Override `.fl-cover-art.is-empty` (or `body[data-fl-state="waiting"] .fl-cover-art`) with your own `background` / `background-image` (set `opacity: 1` and `background-size` if needed) plus CSS `@keyframes` animations, or `display: none` to hide it. Note that `#skin-cover-art` is an `<img>` element, so `::before` / `::after` pseudo-elements do not render on `.fl-cover-art` itself—attach extra overlay elements to `.fl-track-card` instead.

### Lyric Lines (`.fl-lyric-line`)
- `.is-past` — Lines before the active line
- `.is-active` — Currently playing line
- `.is-future` — Upcoming lines
- `.is-waiting-quote` — Present on the rotating fun quote / stat line rendered when no track is playing
- `.fl-lyric-romaji:empty`, `.fl-lyric-trans:empty`, `.fl-track-album:empty` — Hidden by default (`display: none`)

### Buttons (`.fl-btn`)
- `[aria-pressed="true"]` — Liked track (`#skin-like-btn`), active shuffle/repeat/mute
- `.is-active` — Active toggle state
- `.cc-active` — Translation toggle active (`#cc-btn`)
- `:disabled` — Unavailable control (e.g. Like/Shuffle/Repeat when unsupported by player)

### Small Window Fallback
- `@media (max-width: 179px), (max-height: 219px)` displays `.fl-size-warning` (pill card matching Document PiP, tinted by `--fl-accent`).

### Performance Tip for Skin Authors
- Skin Mode keeps full native sharpness and renders live CSS without stripping effects. Go easy on stacking many `backdrop-filter: blur(...)` panels under large `filter: drop-shadow(...)` layers or heavy `@keyframes` so playback stays lightweight.

---

## 4. Sanitizer & Gallery Rules (`skinSanitizer.js` & `popup-skins-community.js`)

- **Max CSS file size**: `163,840` bytes (160 KB).
- **Metadata comments**:
  - `/* @name: ... */` (1–48 chars)
  - `/* @author: ... */` (1–48 chars)
  - `/* @preview: data:image/(jpeg|png|webp|svg+xml);base64,... */` (optional, <= 96 KB)
- **`@import` allowlist**: Only `https://fonts.googleapis.com/css2?...`
- **`url(...)` allowlist**: Only `https://fonts.googleapis.com/css2?...` or inline `data:image/(svg+xml|png|webp|jpeg)` <= `98,304` chars (96 KB).
- **Blocked patterns**: `@charset`, `expression(`, `-moz-binding:`, `behavior:`, `<style`, `</style`.
- **`skins.json` URL hosts**: `https://` on `crlyzd.github.io`, `raw.githubusercontent.com`, or `gist.githubusercontent.com`.
