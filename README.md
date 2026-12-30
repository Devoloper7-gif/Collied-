<div align="center">
  <img src="icon-192.png" alt="Collied icon" width="88" height="88" />
  <h1>Collied</h1>
  <p><strong>An offline-first, OLED-ready music player for Android &amp; PWA.</strong><br />Zero accounts. Zero ads. Zero tracking. Plays the songs on your device, syncs lyrics &amp; covers, runs studio-grade DSP, and tracks rich listening stats.</p>

  <p>
    <a href="https://github.com/Devoloper7-gif/Collied-/actions/workflows/build.yml"><img src="https://github.com/Devoloper7-gif/Collied-/actions/workflows/build.yml/badge.svg" alt="Build APK" /></a>
    <img src="https://img.shields.io/badge/version-v2.51%20(Stable%202027)-c8ff3d?style=flat-square&labelColor=111114" alt="Version v2.51 Stable 2027" />
    <img src="https://img.shields.io/badge/platform-Android%20%7C%20PWA-7c5cff?style=flat-square&labelColor=111114" alt="Platform Android & PWA" />
    <img src="https://img.shields.io/badge/license-Apache%202.0-f4f4f7?style=flat-square&labelColor=111114" alt="License Apache 2.0" />
    <img src="https://img.shields.io/badge/privacy-100%25%20offline--first-10b981?style=flat-square&labelColor=111114" alt="Offline-First" />
  </p>

  <p>
    <a href="#screenshots">Screenshots</a> ·
    <a href="#features">Features</a> ·
    <a href="#getting-started">Getting Started</a> ·
    <a href="#project-structure">Structure</a> ·
    <a href="docs/SETUP.md">APK Setup</a> ·
    <a href="docs/CHANGELOG.md">Changelog</a>
  </p>
</div>

---

## Screenshots

<div align="center">
  <table>
    <tr>
      <td align="center"><img src="screenshots/player.jpg" alt="Full Player with real waveform" width="210" /><br /><sub><b>Full Player</b></sub></td>
      <td align="center"><img src="screenshots/library.jpg" alt="Library and island mini player" width="210" /><br /><sub><b>Library &amp; Mini Player</b></sub></td>
      <td align="center"><img src="screenshots/stats.jpg" alt="Listening stats and charts" width="210" /><br /><sub><b>Stats &amp; Charts</b></sub></td>
    </tr>
    <tr>
      <td align="center"><img src="screenshots/miniplayer-ja.jpg" alt="Japanese UI localization" width="210" /><br /><sub><b>Japanese UI (EN / 日本語)</b></sub></td>
      <td align="center" colspan="2"><img src="screenshots/speed-pitch.jpg" alt="Speed and pitch sheet" width="320" /><br /><sub><b>Speed &amp; Pitch Controls</b></sub></td>
    </tr>
  </table>
</div>

---

## Highlights

- **Pure black OLED design & themes:** Switch instantly between **OLED Black**, **Dark**, and **Light** modes with 18 curated accents, **Dynamic** album-art accent aura, custom hex picker, Frosted Glass / Soft / Flat surfaces, and battery-saver mode.
- **Native Android + Browser parity:** Runs via **Android ExoPlayer** in the APK (reliable background playback, lock-screen media card, headset keys, Quick Settings tile, SAF folder watching) and works standalone as an installable **PWA** in mobile/desktop browsers.
- **Built-in audio DSP:** Per-song **Bass Boost** (`80 Hz` lowshelf), **Echo**, procedural **Convolver Reverb**, and a mono-safe `150 Hz` **Linkwitz–Riley Spatial Audio** widener — plus independent **Speed & Pitch** control.
- **Synced lyrics & editor:** Local embedded tags & `.lrc` import first, optional `lrclib.net` lookup, full-page lyrics with beat-reactive glow, and a built-in **Stamp Sync** lyrics editor.
- **Offline Remix studio:** Blend any two library songs with **Crossfade** or **Overlay** right on your phone via Web Audio (exports 16-bit WAV, up to 8 min).
- **Deep listening stats & Rhythm merge:** Wall-clock play tracking, Daily/7-day/30-day/All-time views, interactive drill-downs, **Listening DNA**, offline `1080×1920` **Recap PNG** export, and non-destructive **Rhythm** `.json` backup merging.

---

## Features

| Area | What's included |
| --- | --- |
| **Library** | Songs, Favourites, Albums, Artists, Playlists (drag-reorder), Remix tab, debounced search, 5 sort modes, single-sheet tag editor, `Add songs` (MP3, M4A, FLAC, WAV, OGG, Opus, AAC), Android Music folder watcher & `Play from original files` (zero duplicate copies), missing-file checker, `Open with` import |
| **Player** | Island mini player with live waveform & swipe gestures, full-bleed cover player, real-amplitude waveform seek (with >12 min / >28 MB low-memory fallback), A-B loop memory, per-song start points, sleep timer with 30s fade-out, soft play/pause fades, **Circle-to-dim** OLED burn-in-safe mode |
| **Audio & DSP** | Separate or synced Speed & Pitch (`0.50x–3.00x`), per-song Bass Boost, Echo, Reverb, and `150 Hz` Linkwitz–Riley Spatial Audio (Android native DSP + Web Audio parity) |
| **Metadata & Lyrics** | Pure-JS binary tag parser (`meta.js`) for ID3v2, FLAC, OGG/Opus, and MP4/M4A (title, artist, album, embedded covers & lyrics), `.lrc` file import, manual search, offline offset adjust, Stamp-mode Lyrics Editor |
| **Stats & Backups** | All-time / 30d / 7d / Day views, streak tracking, hourly & daily charts, Listening DNA (Chronotype, loyalty %, peak hour), `1080×1920` Recap PNG poster, Rhythm backup import/merge/export, full Collied data backup/restore |
| **Languages & Docs** | Live **English / 日本語** UI (`i18n.js`) plus built-in **8-language user manual** (`manual.js`: বাংলা, हिन्दी, English, Русский, 日本語, Français, Español, 繁體中文) |
| **System & UX** | Haptic feedback, configurable animations (`Full` / `Calm` / `Off`), desktop keyboard shortcuts (`Space`, `←`/`→`, `Shift+←`/`→`, `Esc`), GitHub Releases update checker, on-device Problem Report viewer |

---

## Tech Stack

- **Frontend:** Vanilla HTML5, CSS3 (custom properties, liquid glass surfaces, responsive layouts), Zero-dependency ES6+ JavaScript
- **Storage:** IndexedDB (`tracks` + `kv` stores with cursor-based lazy metadata loading) + `localStorage` preferences
- **Audio:** HTML5 `<audio>`, Web Audio API (`OfflineAudioContext`, `BiquadFilterNode`, `ConvolverNode`, `DelayNode`, `AnalyserNode`), and **Android ExoPlayer** via Capacitor 8
- **Tag Parsing:** Zero-dependency binary parser (`meta.js`) supporting ID3v2, FLAC, OGG/Opus, and MP4/M4A
- **Distribution:** Progressive Web App (`sw.js` + `manifest.json`) & signed Android APK built via GitHub Actions

---

## Project Structure

```text
Collied-/
├── .github/workflows/
│   └── build.yml               # GitHub Actions workflow to build & sign the Android APK
├── docs/
│   ├── CHANGELOG.md            # Full release history (v2.10 – v2.50)
│   └── SETUP.md                # Keystore & GitHub Release APK setup guide
├── screenshots/                # README preview screenshots
├── tests/dsp/
│   ├── T.java                  # Unit test suite for the Spatial Audio DSP (9 checks)
│   └── WideDspHolder.java      # Linkwitz–Riley 150 Hz wide-stereo DSP harness
├── index.html                  # App shell & SVG icon sprite
├── style.css                   # Themes (OLED / Dark / Light), glass styling & responsive rules
├── app.js                      # Core player, library, lyrics, stats, DSP, Remix & native bridge
├── meta.js                     # Binary audio metadata & cover extractor
├── i18n.js                     # English / Japanese live translation engine
├── manual.js                   # Built-in 8-language user manual
├── sw.js                       # Offline-first Service Worker
├── manifest.json               # PWA manifest
├── icon-*.png                  # Standard & maskable PWA/launcher icons
├── package.json                # Capacitor 8 Android wrapper dependencies
├── capacitor.config.json       # Capacitor app ID & Android scheme config
├── LICENSE                     # Apache License 2.0
└── README.md
```

> Web assets (`index.html`, `style.css`, `app.js`, `meta.js`, `i18n.js`, `manual.js`, `sw.js`, `manifest.json`, `icon-*.png`) stay at the repository root so both **GitHub Pages (PWA)** and **`.github/workflows/build.yml` (APK)** work without extra build steps.

---

## Getting Started

### Option 1 — Install as a PWA (Browser)
1. Enable **GitHub Pages** for this repository (*Settings → Pages → Deploy from `main`*).
2. Open the published URL in Chrome (or another supported browser) and tap **Install app**.

### Option 2 — Build the Signed Android APK (No PC Required)
APKs are compiled and signed automatically via GitHub Actions whenever you publish a `v*` tag.

1. Generate a PKCS12 keystore once (e.g., in Termux) and base64-encode it.
2. Add `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS` (and optionally `KEY_PASSWORD`) in *Settings → Secrets and variables → Actions*.
3. Publish a new GitHub Release with a tag like `v2.36` — `Collied-v2.36.apk` will be attached automatically.

👉 See **[docs/SETUP.md](docs/SETUP.md)** for full step-by-step instructions. Keep `appId` (`com.collied.player`), `androidScheme` (`https`), and your keystore unchanged so future APKs update in place without losing data.

---

## Running DSP Tests

The `150 Hz` Linkwitz–Riley mid/side spatial processor includes a standalone Java test suite checking crossover flatness, bass mono-summing, side gain, stability under full-scale noise, dry passthrough, and click-free transitions:

```bash
javac tests/dsp/WideDspHolder.java tests/dsp/T.java && java -cp tests/dsp T
```

---

## Privacy & Network Access

Collied stores **all audio, lyrics, covers, playlists, and listening history on your device**. You can disable every outgoing request anytime via **Settings → Advanced → Online features**.

| Feature | External service | Data sent |
| --- | --- | --- |
| Cover search *(optional)* | `itunes.apple.com` | Song title & artist |
| Lyrics search *(optional)* | `lrclib.net` | Track name, artist, album, duration |
| Update check *(optional)* | `api.github.com` | Repository release check only |

No analytics, telemetry, ads, or accounts exist anywhere in Collied.

---

## Good to Know

- **Separate storage:** Browser PWA storage and Android APK storage are independent — use Collied's backup export/import to move playlists, likes, stats, and settings between them.
- **Permissions (Android 13+):** Allow notifications for the lock-screen media card, and set Battery usage to **Unrestricted** for reliable background playback.
- **Latest release:** `v2.50` adds **Auto Crossfade**, **Loudness Balance**, **mic-free waveform-synced lyrics glow** (removing `RECORD_AUDIO`), **Waveform Scrub Bubble**, **Landscape Split Player**, **Monthly Recap Card preview/share**, **Smart Playlists**, **Duplicate Song Finder**, **Folder Exclude**, **100-play milestone notifications**, **daily peak-hour update alerts**, and fixes **Backup Export**, **Remix Studio**, and the **Update Checker**. Read the full history in **[docs/CHANGELOG.md](docs/CHANGELOG.md)**.

---

## License

Licensed under the **[Apache License, Version 2.0](LICENSE)**. Built for personal daily use — free to use, modify, and share under the license terms.
