# Changelog

All notable changes to **Collied** are documented here, ordered newest first.

## v2.51 — Stable 2027 (Final Long-Term Stability Release)

- **Fixed Playlist Creation (`asyncPrompt` race):** Fixed the `setTimeout(280)` vs `sheet()` `220ms`/`0ms` `onDismiss` race that discarded the typed name on **New playlist**, **Add to playlist → New playlist**, **Save queue as playlist**, **Rename playlist**, and **Change GitHub repo** across **Full**, **Calm**, and **Off** animation modes. Added `Enter`-to-save, immediate focus/select, double-tap guards, and blank-name validation.
- **Fixed Stacked Sheet & Android Back-Button Handling:** Added generation tracking (`sh._gen`) and cleared `sh._active` immediately inside `closeNow()` so opening a second sheet during a close animation always registers with Android Back. Guarded `bg.onclick` and `opt()` against double-taps, and removed redundant double timeouts in Playlist & Lyrics Editor menus.
- **Playlist, Favourite & Storage Resilience:** Added `ensureSid()` so tracks without a stored `sid` never collide in playlists or favourites, collision-free playlist IDs, `cleanPls()` deep validation for both boot IndexedDB loading and `#bkpfile` restore, and defensive guards in `importBackup()`, `info()`, and `renderList()`.
- **Real-World Audio & Playback Fixes:** Fixed Sleep Timer (`sleepOff`/`sleepSet`) and browser volume slider to respect `targetVol()` (**Loudness balance**), armed native **Auto Crossfade** fade-in on `STATE_READY` / `onIsPlayingChanged(true)` (never expiring while buffering), and added `pointerup`/`pointercancel`/`blur` seekbar safeguards.
- **OOM-Proof Chunked Exports & Android Hardening:** Added native chunked streaming (`saveBegin` / `saveChunk` / `saveEnd` in 1.5 MB slices) in `MediaControlPlugin.java` and `exportFile()` so large Remix WAV exports never OOM mid-range phones, plus `saveFile` size guard, `fetchDoc` null-URI guard, `npPut` rename copy-fallback, and `MainActivity.grabOpen()` clearing `EXTRA_STREAM` so rotating the phone never re-imports a shared song.
- **Updater, Library & Editor Cleanup:** Added `CapacitorHttp` fallback in `checkUpdates()`, reboot-safe peak-hour alert re-arming (`collied_upd_alert_at`), full cleanup in `dropTrack()` / `#clearlib` (closing `#full`, revoking `curUrl`, clearing `hist`/`plan`/`ab`/`last`), `probe()` decoder release, `meta.js` guards for malformed FLAC/ID3/Ogg/MP4 tags, and Lyrics Editor `spread`/input/duplicate-open guards.
- **Version & Cache:** Updated About page to **Collied v2.51 · Stable 2027** and bumped `sw.js` cache to `collied-v251`.

## v2.50 — Crossfade, Loudness Balance, Mic-Free Stability, Smart Playlists, Backup/Remix/Updater Fixes & Notifications

- **Fixed Backup Export & Recap PNG Export (Android WebView):** Added native `saveFile` (`MediaStore.Downloads/Collied` on Android 10+, app downloads dir fallback on Android 9, optional `ACTION_SEND` share sheet) and unified `exportFile()` helper — fixing **Export merged backup**, **Back up Collied data**, **Recap PNG**, and **Remix WAV export** (plus Copy JSON fallback on unsupported browsers).
- **Fixed Update Checker + Daily Peak-Hour Alerts:** Fixed the `ReferenceError: num is not defined` bug inside `newer(num(tag), num(VERSION))` so **Check for updates** works accurately with clear HTTP/rate-limit/timeout status. Added a daily background check that schedules an update notification (`AlarmManager.setAndAllowWhileIdle` via `AlertReceiver` — no `SCHEDULE_EXACT_ALARM` needed) at the user's **most listening hour of the week**.
- **Fixed Remix Studio:** Fixed `setValueCurveAtTime` overlap crash, enabled mixing songs with unprobed `dur === 0`, cut peak RAM by >60% with decode-trim-release (`32 kHz` auto-step for mixes >3 min), added `au.load()`, skipped wasted online metadata lookups on local remixes, and added **Export WAV**.
- **100-Play Milestone Notifications:** Celebrates every multiple of 100 plays per song (`100`, `200`, `300`...) with an in-app celebratory toast + native Android notification (no duplicates, tracks both live and background native plays).
- **Auto Crossfade (`Off / 2s–10s`) & Loudness Balance:** Equal-power tail fade-out / fade-in transitions on both ExoPlayer and Web `<audio>`, plus optional RMS-based volume normalization computed from each song's decoded `wr:` waveform.
- **Mic-Free Background Stability:** Removed `RECORD_AUDIO` permission from `AndroidManifest.xml` and drove lyrics glow directly from decoded real waveform energy (eliminating Android `killBackgroundUserProcessesWithAudioRecordPermission`).
- **Waveform Scrub Bubble, Landscape Split Player & Recap Preview:** Floating **Liquid Silver** timestamp pill with second-boundary haptic tick while dragging `#f-wave`/`#m-wave`, 2-column landscape player layout (`@media (orientation: landscape)`), and **Monthly Recap Card** preview sheet with **Save PNG** and **Share**.
- **Smart Playlists, Duplicate Song Finder & Folder Exclude:** Auto-updating **Most Played**, **Recently Added**, **Forgotten Favorites**, and **Night Listening** playlists; one-tap duplicate cleanup (preserving stats); and configurable exclude keywords (e.g. `whatsapp, call, recording, ringtone, notification`) during folder scans and imports.
- **Cache:** Bumped `sw.js` cache to `collied-v250`.

## v2.49 — Real Waveform Generation Fix (`content://` + JS Fallback)

- **Native Android `npWave` fix for `Play from original files`:** Updated `npWave` in `MediaControlPlugin.java` to resolve zero-copy `content://` URIs via `songUri()` + `ParcelFileDescriptor` (with `setDataSource(ctx, uri, null)` fallback), instead of rejecting `"no file"` whenever a song wasn't copied into app cache. Also added duration-hint fallback, multi-PCM decoding (`16-bit`, `32-bit float`, `8-bit`, `24-bit packed`, `32-bit`), `INFO_OUTPUT_FORMAT_CHANGED` tracking, safe buffer slicing, and empty/broken-PTS rejection.
- **Web Audio `decodeAudioData` fallback & cache validation:** Added `OfflineAudioContext` waveform decoding fallback in `app.js` when running in the browser/PWA or if native `npWave` fails (safe size caps, zero leftover contexts). Validates cached `wr:<id>` arrays and automatically clears/regenerates corrupt or all-zero entries, prevents duplicate concurrent decodes, allows retrying transient failures, and triggers waveform checks on `paintNow()`, `openFull()`, and `loadedmetadata`.
- **Unclipped live waveform dynamics:** Removed the `* 1.6` saturation sent to `window.__lvCb` (which pinned loud tracks into a flat wall of identical max-height bars), replaced peak-hold clipping with smoothed per-bin RMS averaging, and added dynamic percentile scaling on live fallback bars in both `#f-wave` and `#m-wave`.
- **Cache:** Bumped `sw.js` cache to `collied-v249`.

## v2.48 — Liquid Silver Minimal Glass & Calm iOS Animations

- **Liquid Silver Minimal Glass (`surf-glass` default):** Implemented the user-selected **Liquid Silver** glass preset across `#mini`, `#mini.open`, `#nav`, `header#top`, `.f-ext`, and `#f-close`/`#f-qtop` — **Reflection `120%`**, **Blur `14px`**, **Edge bend `16`** (static rounded-capsule SVG convex-lens refraction), **Tint `13%`**, **Sheen `0.34`** (calm static `118°` studio reflection ribbon — zero jittery pointer-tracking), **Bounce `0.20`**, and **Grain `0.04`**.
- **Updated `Tune surface` sliders:** Expanded **Opacity** to **`0%–100%`** (default `13%`), renamed **Edge light** → **Reflection** (`0%–150%`, default `120%`), lowered default **Blur** to `14 px`, and added **Edge bend** (`0–28`, default `16`). Preserves **Mini player background (`Match / Solid / Frosted / Clear`)** and clean `saver`/`noblur`/`nobend` fallbacks.
- **Calm iOS-style animations:** Replaced rubbery bounce overshoot with Apple-style deceleration (`cubic-bezier(0.32, 0.72, 0, 1)`) across sliding pills, sheets, full-player open/close, `#mini.open` expansion, lyrics depth, and tactile presses. Removed the nervous `#mini.playing #m-art` breathing pulse and switched song-row entrance to a subtle vertical glide (`6px`).
- **Cache:** Bumped `sw.js` cache to `collied-v248`.

## v2.47 — Mini Player Background Controls, Live Glass Opacity & Bulletproof Player Top Buttons

- **Direct Mini Player Background setting:** Added **Match / Solid / Frosted / Clear** (`collied_mini_bg`) directly under **Settings → Look → Surface style**, applying immediately to both collapsed `#mini` and expanded `#mini.open` across **OLED Black**, **Dark**, **Light**, **Glass**, **Soft**, and **Flat** (and included in backup restore allowlist, **Reset appearance**, and **Repair display**).
- **Fixed Glass Opacity slider across all modes:** Removed the Dark Mode (`--mini-bg` / `--sheet-bg`) and Light Mode hardcoded overrides that previously ignored the Glass Opacity (`--gt`) slider. Renamed **Transparency** → **Opacity** and expanded its range to **`20%–100%`** (`100%` = fully solid) so `#mini`, `#mini.open`, `header#top`, `#nav`, `.sh-box`, and cards all respond live in **OLED**, **Dark**, and **Light**.
- **Fixed expanded mini-player Android WebView blur:** Removed permanent `will-change: transform` from `#mini` so Android WebView composites `backdrop-filter: blur(var(--bl))` properly over scrolled library rows instead of showing unblurred clear text through the waveform.
- **Smart `Tune surface` toggle:** Blur and Opacity sliders now appear whenever **Surface style** is Frosted glass **or** **Mini player background** is set to **Frosted** / **Clear**.
- **Bulletproof `#f-close` & `#f-qtop` parity:** Explicitly scoped both IDs with matching `opacity: 1`, `filter: none`, frosted translucent background, `backdrop-filter: blur(16px)`, border, shadow, and `22px` icon sizing across every mode, surface style, `saver`, and `noblur` state.
- **Cache:** Bumped `sw.js` cache to `collied-v247`.

## v2.46.2 — Ghost Loader, Unified Transparent Controls & Rhythm UI Polish

- **0.5s Ghost / Skeleton Loading Screen:** Added an instant zero-flash inline `#boot-skel` shimmer overlay (header, chips, search bar, 6 song rows, mini-player capsule, and bottom nav) that stays visible until the inner Library loads (~`0.5s` minimum, `1.6s` failsafe) before fading out smoothly. Adapts to **OLED Black**, **Dark**, **Light**, and **Glass / Soft / Flat**, and respects `Calm`, `Off`, and `prefers-reduced-motion`.
- **Unified transparent top player buttons (`#f-close` & `#f-qtop`):** Fixed the CSS ID specificity conflict (`#f-close` vs `.f-top button`) and removed the opaque Soft override so **both** buttons render as **100% identical** frosted translucent drop-down circles (`44×44px`, `backdrop-filter: blur(16px)`, matching border/shadow/icon sizing) across **Glass**, **Soft**, and **Flat** (OLED, Dark, and Light) with clean `saver`/`noblur` fallbacks.
- **Full 3-Surface Audit & Rhythm-Inspired Modernization:**
  - **Frosted Glass:** Balanced translucent chrome density (`#nav`, `header#top`, `#mini`, `.sh-box`) to stop chart bleed behind bottom nav, refined specular inner edges, and unified glass styling across `.emp-card`, `.dna-pills`, `.snav`, `.tn-sync`, `.spabtn`, `.fxb`, and `.daystrip`.
  - **Soft (Neumorphic):** Extended borderless plush elevation and recessed inputs/pills to `.snav`, `.tn-sync`, `.spabtn`, `.fxb`, `.ac-chip`, `.tn-chips`, `.tn-step`, `.qrow.drag`, and Light Soft contrast.
  - **Flat (Material-Flat):** Replaced jagged `0px` corners with Rhythm-style rounded tonal active row pills (`14px`), rounded album cards (`18px`), zero drop shadows, crisp hairline dividers, and a flat tonal `.f-ext` dock across OLED, Dark, and Light.
  - **Shared Layout Polish:** Aligned `#q` + `#sortbtn` horizontally (`44px`), prevented `#chips` clipping (`Remix` fully visible on `390px`), inset `#m-bar` cleanly inside a `24px` `#mini` capsule, centered `#nav .nav-pill` without touching the divider line, toned down `.snav-pill`/`.ac-sw.on` halos, kept `Export Recap PNG` compact, improved disabled `Low/Mid/High` Spatial Audio legibility, and gave paused full-player artwork extra top breathing room. Preserves v2.46.1 no-box bold active dock buttons, bold accent lyrics, and `#spa` `z-index: 45`.
- **Cache:** Bumped `sw.js` cache to `collied-v2462`.

## v2.46.1 — Spatial Audio, Soft Mode, Stats/Day & Player Hotfixes

- **Spatial Audio access fix:** Raised `#spa` `z-index` from `38` → `45` so Spatial Audio opens **above** the System sheet (`40`) while keeping `#toast` (`60`) on top. Verified live click-through (`Stereo` ↔ `Spatial` ↔ `Low/Mid/High`).
- **Clean active dock & bold accent lyrics:** Removed tinted/bordered boxes behind active `.f-ext button.on` buttons (`Speed`, `Lyrics`, `System`), using clean bold text + accent colour instead. Upgraded `#lyr p.on` and `#lpage #lyr p.on` to bold (`900`) accent colour (`var(--ac)`) with no box behind lyrics.
- **Stats & Date page stability:** Stopped `.kpi`, `.card`, `.bars i`, and `.top` from re-animating repeatedly when switching period chips or tapping dates (`#stats.no-reanim`). Fixed `shiftDay()` allowing navigation into tomorrow, disabled `#dnext` on today, preserved `#dstrip.scrollLeft` without left-to-right jumping, sleeked up `.daystrip` activity bars, and aligned `.dna-pills` to 3 equal single-line columns.
- **Soft (neumorphic) mode restored:** Re-applied borderless Soft elevation across OLED Black, Dark, and Light modes for `#mini`, `.card`, `.kpi`, `.tcard`, `#list .row`, `.alb`, `.emp-card`, `.dna-pills span`, `.f-ext`, `.f-top button`, `#nav .nav-pill`, `.chips`, `.daystrip`, and `.sh-box`.
- **Cache:** Bumped `sw.js` cache to `collied-v2461`.

## v2.46 — Flagship Fluid Animations & Daily Essentials

- **Fluid Motion Engine (GPU-only, honors `Calm`, `Off` & `prefers-reduced-motion`):**
  - Added physics-based `linear()` spring tokens (`--sp-snappy`, `--sp-smooth`, `--sp-gentle`) with graceful `cubic-bezier` fallbacks.
  - Added GPU sliding pill indicators on `#chips` (Library), `#pchips` (Stats), and `#nav` (bottom bar) with automatic active-chip scroll-into-view.
  - Upgraded `#mini` → `#full` open/close to a shared-origin Web Animations API morph (`translate3d` + `scale` + rounded-corner bloom/collapse).
  - Flipped `#full` play/pause artwork depth to Apple-Music style (`scale(1)` playing, `scale(0.91)` rounded floating card when paused) and added directional parallax track swap (`swap-next` / `swap-prev`) for artwork and title/artist.
  - Added distance-based spotlight lyrics depth (`d1` / `d2` / `d3`) using GPU `opacity` and `transform` (zero `text-shadow` repaint lag).
  - Added smooth `tabGlide` tab transitions and magnetic spring press feedback on buttons, rows, and album cards.
- **Daily Essentials & Scale:**
  - Upgraded Session Resume (`kv 'last'`) to save and restore the actual playback queue, song, timestamp, and progress UI (paused, ready to play) across restarts.
  - Added sleek 5-second **Undo** toast action button for queue clear, queue item removal, and playlist item removal.
  - Added windowed progressive library rendering (`120` tracks per batch + `IntersectionObserver` auto-load + `"Show more"` fallback) so 2,000+ track libraries stay silky fast.
  - Fixed `scanFolder()` `O(N²)` lookups to `O(N)` `Set`, revoked `curUrl` when deleting the active track, and expanded `main` bottom padding smoothly while `#mini.open` is active (`body.mini-open`).
- **Cache:** Bumped `sw.js` cache to `collied-v246`.

## v2.40 — Flagship UI Modernization, DSP Safety & Performance Overhaul

- **Phase 1 — P0 Stability, Native Thread Safety & DSP Hardening:**
  - Added `MEDIA_BUTTON` intent filter to `.MediaService` for lock-screen/headset controls.
  - Added `content://` URI reference methods (`npRef` / `npDrop`), try-with-resources FD leak fix in `npPut`, and cached `cachedPos`/`cachedDur` + main-thread dispatch in `NativePlayer`.
  - Hardened `Fx` and `WideDsp` with immutable `volatile Coeffs`, sample-rate clamping, `onFlush()`/`onReset()` buffer clears, denormal/non-finite sanitization, and `Math.tanh` soft limiting (preserving bit-exact `wet=0` passthrough). Expanded DSP test suite to 13/13 checks.
  - Fixed `onPlayerError()` wake-lock release, `BassBoost` reuse per audio session, `MainActivity.onPause()` WebView lifecycle, Remix Blob/WAV URL leaks, strict backup restore allowlist validation, and 1-tap `#mini` → `#full` player open (fixing accidental seeks).
- **Phase 2 — Flicker Fixes, Performance & P1/P2 Bug Fixes:**
  - Eliminated 100Hz strobing in `prefers-reduced-motion` and `calm` modes, removed nested `backdrop-filter` from toggle switches, prevented `#full.dragging` blur flashes, and moved `.m-eq` bars to GPU `transform: scaleY()`.
  - Optimized `dedupLocal()` and `histData()` from `O(N²)` to `O(N)` `Map` lookups; cached waveform `lo/hi` percentiles and CSS variables; capped `meta.js` reads (`0 bytes` for `.wav`, `≤ 4 MB` header otherwise).
  - Hardened `sw.js` (skip range/`206` caching, `503 Offline` for missing non-HTML assets), set `manifest.json` orientation to `any`, lowered `#spa` `z-index` below sheets/toasts, fixed Light-mode WCAG contrast (`relLum`), fixed `window.NPM` scope in folder scan, validated `https://` updater links, and removed duplicate `i18n.js` keys.
- **Phase 3 — Full Flagship UI Modernization:**
  - Refined tonal surfaces across OLED Black, Dark, and Light modes with restrained glass borders, `tabular-nums`, `:focus-visible` rings, `≥44×44px` touch targets, `aria-label` on all sliders, and `role="status"` on `#toast`.
  - Redesigned `#mini` as a floating `64px` pill with an inset `2px` progress bar, upgraded `#f-play` to a sleek circular `68px` button, added matching frosted pills to `#f-close`/`#f-qtop`, replaced heavy lyrics blur with a zero-blur ambient mesh + GPU spotlight highlight, added icon+CTA empty states across all views, and added compact landscape (`844×390`), narrow (`320px`), tablet (`768px`), and desktop (`1100px`) responsive layouts.
- **Cache:** Bumped `sw.js` cache to `collied-v240`.

## v2.35 — Theme Modes, Full Palette, Lyrics Fix & Long-Track Protection

- **Theme modes & 18-colour palette:** Added **OLED Black**, **Dark** (soft charcoal slate), and **Light** (crisp daylight) modes in `Settings > Look` with zero-flash boot application and dynamic `theme-color` updates. Added 18 curated accent swatches tuned for dark and light modes, **Dynamic** album-art accent (lightness-adjusted per mode), a **Custom** hex picker, and automatic contrast-safe `--on-ac` foreground calculation.
- **Lyrics clipping fix:** Constrained active lyric lines to `90%` width (`overflow-wrap: break-word`) with wider right padding so `scale(1.08)` no longer clips at the right edge on the full lyrics page or player overlay.
- **Speed & pitch updates:** Updated presets and step controls for clean adjustments (tap the value readout to reset to `1.00x`).
- **Long-track memory protection:** Tracks longer than `12 min` (`720s`) or larger than `28 MB` skip waveform decoding (`npWave`) and live amplitude recording, showing a clean seekable progress bar in both the mini and full players. Also releases Recap PNG canvas and Dynamic accent image/canvas memory promptly after use.
- **Docs & cache:** Bumped `sw.js` (`collied-v235b`), synced Japanese `i18n.js` strings, and updated all 8 languages in `manual.js`.
- **Native note:** `IllegalStateException: Could not find any Service that handles android.intent.action.MEDIA_BUTTON` originates from Android's native `AndroidManifest.xml` rather than web assets.

## v2.34 — Accurate Stats, 0.01x Steppers & Cleaner Settings

- **Stats accuracy:** Replaced `timeupdate`-delta tracking with wall-clock active playback sessions (clamped to track duration), fixing dropped plays when the screen turns off, WebView sleeps, or speed exceeds `2x`.
- **Deduplication:** Added overlap-based play deduplication (`samePlay` / `dedupLocal`) and a concurrency lock on `drainNativePlays` to prevent double-counting between native background and foreground sessions.
- **Migration:** Rhythm `rematch()` now migrates prior local plays, favourites, and playlists to the matched ID instead of splitting counts.
- **Charts:** Fixed numeric coercion in totals, period-filtered `Time of day` / `Listening DNA` / `Last 7 days` charts for 7-day & 30-day views, and clamped Top-5 loyalty to `100%`.
- **Speed & pitch:** Restored compact `-` / `+` buttons flanking each slider (`0.01x` per tap, press-and-hold to repeat).
- **Immersive dim:** Circle-to-dim now hides Android status/system bars and restores them on wake or player close.
- **Library & Settings polish:** Removed the online downloader from Library, moved `Add songs` to `Settings > Library` (kept inline when empty), tucked surface sliders behind `Tune surface`, moved `Problem report` into a sheet, and ordered tabs as `Player · Look · Library · Advanced · About`.

## v2.33 — Reliability, Backup Safety, Ogg/Opus Tags & Library Tools

- **Data safety:** Removing a song preserves the active queue index and cleans up orphaned per-song data (`pitches`, `fxs`, waveforms, auto-scan cache). Backup/restore now includes `fxs`, `master`, and user-edited lyrics (`lyr:*`).
- **Privacy enforcement:** `autoFill` immediately respects `Online features off` without making network calls.
- **Dynamic accents everywhere:** Replaced hardcoded lime highlights in `style.css` with `var(--ac)`.
- **Performance & metadata:** Loaded startup track metadata via an IndexedDB cursor (`trMetaAll`) instead of reading all blobs into RAM; removed `#f-seek` 700ms polling; added 140ms debounce to Library search; added Ogg Vorbis / Opus metadata + `METADATA_BLOCK_PICTURE` covers and >60 MB MP4 tail `moov` lookup in `meta.js`.
- **Library tools:** Sort `Songs` (Title, Most played, Recently added, Longest, Shortest), single-sheet **Edit song info**, playlist drag-reorder, **Save as playlist** & **Clear queue** in `Up next`, **Check missing files**, browser Volume slider, and desktop keyboard shortcuts (`Space`, `←`/`→`, `Shift+←`/`→`, `Esc`).

## v2.32 — Smooth Bottom Sheets & Cleanup

- Removed full-screen blur overlay, staggered child animations, and duplicate close timers for single-layer smooth sheet dragging via `requestAnimationFrame` and `transitionend`.
- Aligned the Speed & pitch Sync row with other settings rows and fixed a battery-saver selector typo.

## v2.31 — Simpler Speed & Pitch, Drag-to-Close Sheets

- Simplified Speed & pitch to Sync toggle, two sliders, and 5 speed buttons applying immediately per song.
- Added swipe-down gesture to close bottom sheets from the grab bar or top of scroll.

## v2.30 — Dynamic Aura, Browser Web Audio DSP & Recap PNG

- **Dynamic album-art accent:** Extracts vibrant dominant colour from the active cover on a 16×16 canvas to drive `--ac` and a subtle top aura over `#000000`.
- **One-tap presets:** Added mood presets and `Slowed + Reverb` combo inside `Speed & pitch` *(later streamlined in v2.31+)*.
- **Browser DSP parity:** Bass Boost (`80 Hz` lowshelf), Echo (`320 ms` feedback delay), procedural Convolver Reverb, and `150 Hz` Linkwitz–Riley Spatial Audio sharing one unified `AudioContext`.
- **Listening DNA & Recap PNG:** Added Chronotype, Top-5 Replay Loyalty %, Peak Hour, Top Obsession, and offline `1080×1920` OLED Recap PNG export.

## v2.22 — Play from Original Files

- Songs from the watched Music folder now play directly from their original URI via Android folder permission (no triple storage duplication).
- Added **Play from original files** toggle (default on) and **Free up space (use original files)** migration button.

## v2.21.1 — Redesigned Speed & Pitch & Built-In License

- Redesigned Speed & pitch sheet with top Sync toggle, fine-step controls, presets, and Reset/Apply.
- Added in-app **Open source license (Apache 2.0)** viewer and expanded the 8-language manual.

## v2.21 — Separate Speed/Pitch, Privacy Toggle & Crash Reports

- Added independent Speed and Pitch sliders with Sync toggle (separate pitch requires the Android APK).
- Added **Online features** privacy kill-switch (`no-referrer` + CSP blocking plugins/frames/forms).
- Added **Problem report** capturing Android exit history, last crash, and recent page errors.

## v2.20 — Offline Remix Studio

- Added **Remix** (`Settings > Advanced > Remix` or `More > Remix with another song…`) to blend two library tracks via **Crossfade** or **Overlay** entirely offline using Web Audio, exported as 16-bit WAV (up to 8 min) into the `Remix` library filter.

## v2.19 — Per-Song Effects & Persistent Playback Modes

- Bass, Echo, Reverb, and Spatial Audio saved per song.
- Shuffle and Repeat persist globally across app restarts.
- Added Android battery-unrestricted settings shortcut.

## v2.18 — Reliability & Consistency Fixes

- Improved Android audio-focus recovery (resumes only after system interruptions, never after manual pause).
- Reused level meter instance across lyrics open/close.
- Unified time formula and song matching across Song info, Stats, and Daily views.

## v2.17 — 8-Language User Manual & Sync Helpers

- Added built-in user manual in Bangla, Hindi, English, Russian, Japanese, French, Spanish, and Traditional Chinese.
- Added previous-line jump, sync hint bar, and manual help link inside the Lyrics editor.

## v2.16 — Lyrics Editor

- Full line-by-line editor with paste, online fetch, add/delete/duplicate, Stamp-based **Sync mode** with adjustable reaction lead, bulk time shift, even spreading, sort, out-of-order warnings, Undo, Follow, and `.lrc` copy.
- Edited lyrics are protected from automatic online overwrite.

## v2.15 — Responsive Windows, Music Folder & Open With

- Adaptive split-screen / landscape layout shifting the player dock to a vertical column.
- Automatic Music folder + subfolder watcher (Android SAF permission, no broad storage permission).
- `Open with` / Share intent import for audio files from other apps.

## v2.14 — Previous/Next Race Fix & Polish

- Token-guarded `playIndex` so rapid Prev/Next taps always match the displayed track.
- Added **Previous restarts the song** setting (`3s` threshold) and **Show play counts** toggle.
- Persisted native Spatial, Echo, and Reverb settings across player restarts.

## v2.13 — Spatial Audio

- Added dedicated full-screen **Spatial audio** mode (Stereo / Spatial, Low / Mid / High) using a `150 Hz` Linkwitz–Riley crossover mid/side widener—mono-safe and low-CPU, implemented natively on Android and via Web Audio in browsers.

## v2.12 — Circle to Dim (OLED Always-On Look)

- Draw a clockwise circle on the cover to dim the player (counter-clockwise or Back to wake), with subtle periodic pixel shift to prevent OLED burn-in.

## v2.11 — Japanese Localization

- Added instant English ↔ Japanese UI switching (`Settings > Look > Language`) without translating song titles, artists, or lyrics.

## v2.10 — Frosted Glass & Player Dock

- Neutral frosted glass styling, press-swell switches, Stats calculation fixes, and unified bottom dock.
