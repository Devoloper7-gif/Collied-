# Collied

A personal offline music player for Android. Pure black, made for OLED. It plays the songs on your phone, keeps its own listening stats, and can merge those stats with a Rhythm backup.

Collied is built for one person's daily use. It is not a commercial product.

## v2.35 - Dark/Light Modes, Full Color Palette, Lyrics Clip Fix, 0.5x Steps & Long-Track Protection

- **Theme modes & complete color palette:** Added **OLED Black**, **Dark** (soft charcoal slate), and **Light** (crisp high-contrast daylight) modes in `Settings > Look`, with zero-flash boot application and dynamic `theme-color` updates. Added a full 18-colour swatch palette tuned for both dark and light backgrounds, **Dynamic** album-art accent (lightness-adjusted per mode), a **Custom** hex colour picker, and automatic contrast-safe `--on-ac` text/icon colour calculation.
- **Lyrics clipping fix:** Fixed active lyric lines clipping at the right edge on both the full lyrics page and player overlay (caused by `scale(1.08)` expanding past narrow right padding) by constraining line width to `90%` (`overflow-wrap: break-word`) and increasing right padding.
- **0.5x Speed & pitch step:** Changed the Speed & pitch slider, `-` / `+` buttons, and preset chips (`0.5x`, `1x`, `1.5x`, `2x`, `3x`) to clean `0.5x` steps with a smoother hold-repeat rate (`400ms` delay, `260ms` interval). Tap the value readout to reset to `1.00x`.
- **12-minute long-track waveform limit (low-memory protection):** Tracks longer than 12 minutes (`720s`) or larger than `28 MB` skip waveform decoding (`npWave`) and live amplitude recording to prevent memory pressure, rendering a clean single seekable progress bar in both the mini and full players instead. Also releases the Recap PNG canvas and Dynamic accent image/canvas promptly after use.
- **Docs & cache:** Bumped `sw.js` (`collied-v235`), synced Japanese `i18n.js` strings, and updated all 8 languages in `manual.js`.
- **Note on native `MediaButtonReceiver` crash:** Crash reports showing `IllegalStateException: Could not find any Service that handles android.intent.action.MEDIA_BUTTON` come from the Android native `AndroidManifest.xml` (not web files); update your native manifest/build workflow accordingly.

## v2.34 - Accurate Stats, 0.01x Speed/Pitch Steppers, Immersive Dim & Cleaner Settings

- **Stats play-count fixes:**
  - Replaced `timeupdate`-delta tracking with wall-clock active playback sessions (clamped to track duration), fixing dropped plays when the screen turns off, WebView sleeps, or playback speed is above 2x.
  - Added overlap-based play deduplication (`samePlay` / `dedupLocal`) and a concurrency lock on `drainNativePlays` to prevent double-counting between native background playback and foreground sessions.
  - Remapping songs during Rhythm `rematch()` now migrates prior local plays, favourites, and playlists to the matched ID instead of splitting counts.
  - Fixed numeric coercion in totals, period-filtered `Time of day` / `Listening DNA` / `Last 7 days` charts for 7-day & 30-day views, and clamped Top-5 loyalty to 100%.
- **Speed & pitch 0.01x steppers:** Restored compact `-` and `+` buttons flanking each slider (`0.01x` per tap, press-and-hold to repeat smoothly). Tap the value readout (`1.15x`) to reset to `1.00x`.
- **Circle to dim hides status bar:** Drawing a circle to dim now hides the Android status/system bars (matching the full lyrics page) and restores them cleanly on wake or player close.
- **Cleaner Library & Settings:**
  - Removed the `Online` music downloader from Library; moved `Add songs` to the top of `Settings > Library` (with an inline button kept when the library is empty) so the Library bar stays compact (`Search` + `Sort`).
  - Decluttered Settings by trimming verbose paragraphs, shortening subtitles, hiding `Circle size` when Circle to dim is off, tucking surface sliders under a collapsible `Tune surface` toggle, moving `Problem report` into a sheet, and ordering tabs as `Player · Look · Library · Advanced · About`.

## v2.33 - Reliability, Backup Safety, Ogg/Opus Tags & Library Tools

- **Data safety & core fixes:**
  - Removing a song now keeps the active queue index accurate and cleans up orphaned per-song data (`pitches`, `fxs`, waveforms, auto-scan cache).
  - Collied backup/restore now includes per-song sound effects (`fxs`), merged Rhythm master stats (`master`), and user-edited lyrics (`lyr:*`).
  - `autoFill` now respects the Privacy switch (`Online features off`) immediately without attempting network lookups.
  - Replaced all hardcoded lime highlights/glows in `style.css` with dynamic `var(--ac)` so Dynamic, Violet, Pink, Cyan, Orange, and White accents match across every screen.
- **Performance & metadata:**
  - Startup loads track metadata via an IndexedDB cursor (`trMetaAll`) so audio blobs are not all held in memory at once.
  - Removed the hidden `#f-seek` 700ms polling interval and unused mini-bar gesture listener; added a 140ms debounce to Library search.
  - `meta.js` now reads Ogg Vorbis / Opus tags (title, artist, album, lyrics, embedded `METADATA_BLOCK_PICTURE` covers) and checks the tail of large (>60 MB) MP4/M4A files for `moov` atoms.
- **Everyday library & playback tools:**
  - Sort `Songs` by Title (A-Z), Most played, Recently added, Longest, or Shortest.
  - Single-sheet **Edit song info** for Title, Artist, and Album.
  - **Reorder** songs inside playlists (drag handles), plus **Save as playlist** and **Clear queue** in `Up next`.
  - **Check missing files** under `Settings > Library > Music folder` to find and clean up moved/deleted original-file references.
  - Working **Volume** slider in the browser/PWA `System` sheet and desktop keyboard shortcuts (`Space`, `Left`/`Right` seek, `Shift+Left`/`Right` prev/next, `Esc` back).
- **Docs & translations:** Synced Japanese `i18n.js` strings and updated the 8-language user manual (`manual.js`).

## v2.32 - Smooth sheet animations & cleanup

- Bottom sheets: removed the full-screen blur overlay, staggered child animation, and duplicate close timer so sheets open, drag, and close in one smooth layer without flicker.
- Drag-to-close uses `requestAnimationFrame` and `transitionend` for smooth release and snap-back.
- Speed & pitch: simplified the Sync row to match other settings rows, and fixed a battery-saver selector typo for sheets.

## v2.31 - Simpler Speed & pitch, swipe down to close sheets

- Speed & pitch: removed mood presets, Slowed + Reverb button, fine-step buttons, `-`/`+` buttons, and Reset/Apply. Kept Sync speed & pitch, two sliders, and 5 speed buttons (`0.75x`, `1x`, `1.25x`, `1.5x`, `2x`). Changes apply immediately and save per song.
- Bottom sheets: drag down from the top bar (or when scrolled to the top) to close.

## v2.30 - Dynamic Aura, One-Tap Slowed + Reverb, Browser DSP & Recap PNG

- **Dynamic Album-Art Accent:** New `Dynamic` option in `Settings > Look > Accent colour` extracts the vibrant dominant color from the current song's cover art on a 16x16 canvas and smoothly adapts the OLED accent & subtle top aura while keeping `#000000` pure black.
- **One-Tap Mood Presets & `Slowed + Reverb` Combo:** Inside `Speed & pitch`, tap `Super Slowed` (0.72x), `Slowed` (0.85x), `Normal` (1.00x), `Nightcore` (1.22x), or toggle `Slowed + Reverb` (0.85x + Mid Reverb) in a single tap.
- **Full Browser/PWA Web Audio DSP Parity:** Bass Boost (80Hz lowshelf), Echo (320ms delay feedback), Procedural Convolver Reverb, and 150Hz Linkwitz-Riley Spatial Audio now all run in the browser/PWA too—sharing a single unified `AudioContext` so Lyrics Glow and DSP never collide.
- **Listening DNA & Shareable OLED Recap PNG:** New analytical card in `Stats` showing Chronotype, Top-5 Replay Loyalty %, Peak Hour, and Top Obsession—plus an offline **Export Recap PNG** button that renders a 1080×1920 pure-black OLED stats poster directly on your phone.
- **Codebase Cleanup:** Fixed duplicate DOM append in Remix builder and unified `MediaElementSource` ownership across Web Audio modules.

## v2.16 - Lyrics editor

- Settings > Advanced > Lyrics editor (also More > Edit lyrics... in the player): edit the text of every line, add, delete, duplicate lines, paste lyrics, fetch them online
- Time tools: tap a time to fine tune it (+/-0.1 s, +/-1 s, type it, set to now), Sync mode with a big Stamp button (tap when a line starts, with an adjustable lead), shift all lines or only the later ones, spread untimed lines evenly, sort by time, out-of-order warning, Undo, Follow the playing line, Copy as .lrc
- Saved lyrics are marked as edited: online lookup never replaces them, and "reload" asks first. The old Lyrics offset is baked into the times when you open the editor
- Works for the song that plays; opening it for another song starts that song

## v2.15 - Small windows, music folder, Open with

- Split screen / small window / landscape: when the window is short or wide, the Speed, Lyrics, System and More buttons move into a vertical column on the right, so the cover, title, wave and controls always fit. Wide windows put the cover on the left. The Spatial audio screen has a side-by-side layout too
- Music folder (Settings > Library): choose a folder once; Collied scans it and its sub-folders every time you open the app (and when you come back to it, at most every 30 s) and adds new songs. Songs you removed do not come back. Uses Android's folder permission, no storage permission needed
- Open with / Share: audio files from other apps (file manager, browser downloads, WhatsApp...) can be opened with Collied. The file is added to your library and starts playing
- Manifest: resizable window, small minimum size, no restart when the window changes size
- Native (Java/manifest) changes are built by GitHub Actions and were not run on a phone before release

## v2.14 - Fixes and polish

- Previous: fast Prev/Next taps no longer leave a different song playing than the one shown (only the newest tap loads). The native player forgets its old "previous song" the moment a new song is chosen, and a second quick Previous tap is passed to the page instead of being lost
- New setting: "Previous restarts the song" (on = after 3 s it restarts the song first; off = always goes to the last song)
- Spatial audio, Echo and Reverb are kept natively too, so they stay the same for every song, also after Android restarts the player
- Settings: the switch can no longer be squeezed out of its row by long text (Circle to dim); glass sliders no longer stick out; new "Show play counts" switch and a "Repair display" button
- Removed an unused helper

## v2.13 - Spatial audio

- System sheet: a long Spatial audio button under Echo and Reverb opens a full screen with two modes: Stereo (sound from the left and right ear, animated side waves) and Spatial (360 degree look, rotating rings around the head), plus Low / Mid / High strength
- Spatial = wide stereo (mid/side). Bass below 150 Hz stays in the centre; above it the side signal is widened. No delay, no crossfeed, mono-safe. It is not HRTF 3D and does not follow your head
- Android: `Wide` audio processor after Echo/Reverb. Browser/PWA: the same idea with Web Audio, so it also works without installing the APK
- The maths was tested on its own and the screen in Chromium; the Android build and the sound were not tested on a phone

## v2.12 - Circle to dim (in-app always-on look)

- Big player: draw a circle on the cover. Clockwise dims everything (only dimmed cover, wave and play/pause stay); anticlockwise, or the Back button, brings it back
- Screen stays on while dimmed; wave and play button shift a few pixels every minute (OLED burn-in)
- Settings > Player: Circle to dim on/off and Circle size
- Dragging the cover down no longer minimises the player (use the title area or the arrow)

## v2.11 - Japanese / English language option

- Settings > Look > Language: English or 日本語, switches every screen at once (no restart)
- Song names, artists and lyrics are never translated
- Android notification and quick-settings tile text is still English (native side, not changed)

## v2.10 - Frosted glass, Stats fixes, new player dock

- Neutral frosted glass (no red/blue edges), glass switch with press swell
- Stats: all-time artist/time/streak calculation fixes, day label fixes
- Big player bottom 4 buttons: one frosted dock

## Screenshots

| Player | Stats | Mini player |
| --- | --- | --- |
| ![Player](screenshots/screen-player.jpg) | ![Stats](screenshots/screen-stats.jpg) | ![Mini player](screenshots/ui-miniplayer.jpg) |

## What it does

**Library**
- Add songs from your phone (mp3, m4a, flac, wav, ogg, opus, aac). Songs are kept inside the app.
- Songs, Favourites, Playlists and Artists views, with search.
- Reads title, artist, album, cover and embedded lyrics from ID3v2, FLAC and MP4 tags.

**Player**
- Island mini player: a wide bar above the tabs. Tap it and it grows upward into a card with the wave, seek by touch and play or pause. Drag down on it (or tap an empty spot) to close it; swipe up on the open card for the big player. Swipe left for the next song and right for the previous one.
- Library has Songs, Favourites, Albums, Playlists and Artists. Albums come from the song tags (songs without one go to "Unknown album"). Double-tap a song to play it and open the big player.
- The big player seek bar is the song's real wave: drag it to seek.
- Settings is split into four short pages: Player, Look, Library, About. Look has Animations (Full, Calm, Off), Battery saver look and Vibration feedback.
- Up next: drag the handle to reorder songs. Sleep timer fades the volume out over the last 30 seconds.
- Library > Data: back up and restore Collied's own data (playlists, likes, plays, settings). Song files are not inside the backup.
- Covers load only when they come near the screen, so long libraries stay light.
- Small touches: sparkle when you like a song, sliders grow while you hold them and stretch a little if you pull past the end.
- Cover gestures: tap shows the lyrics (tap again for the cover), double tap plays or pauses, swipe left or right for next or previous. The heart next to the title likes the song.
- Bottom row: Speed, Lyrics, System, More. Queue is the button at the top right. Sleep timer, Like and Song info are inside More.
- Lyrics button shows the lyrics over the cover. Tap a lyric line to open the full black lyrics page; back returns to the player.
- System opens the phone volume (tick "Use phone volume") and, far below it, one Bass bar. Bass is a bass boost only (APK). It uses the phone's own bass effect, which not every phone supports; at 0% Collied leaves the phone's sound untouched. No equalizer, no other effects, so Dolby and system effects work as the phone sets them.
- Under Bass there are two buttons, Echo and Reverb (Off, Low, Mid, High). They are made inside Collied (APK only), not by the phone, and your choice is remembered.
- Shuffle, repeat (off, all, one), speed and pitch, sleep timer.
- Loop a part of a song (A-B), and a start point per song to skip intros.
- Soft fade on play, pause and song change.
- Optional lyrics glow: the lyrics pulse with the music. Switch it on or off in Settings.
- The mini player wave is the song's real loudness: the app decodes the file once (Android only), keeps the result per song, and shows the whole wave with the played part lit. If decoding fails it falls back to recording the wave while the song plays.
- The volume slider in System follows the phone's volume buttons.
- Song info (in More): plays, time listened, last 7 days, first and last play, your speed, start point and A-B loop, file format, size and estimated bitrate.

**Covers and lyrics**
- Looks on the phone first: the tag inside the file, the same album, saved lyrics and `.lrc` files next to the song.
- Only what is still missing is looked up online: covers from iTunes, lyrics from lrclib.net. Results are kept on the phone.
- Synced lyrics follow the song. Press and hold a line to jump to it.

**Stats**
- All time, 30 days, 7 days and a Day view (listening time, plays, first and last play, plays by hour, and the list of plays for that day).
- Tap anything in Stats for a deeper layer: songs, artists, hours, days and the number cards. Each layer links to the next, so the more you tap the more it shows about your taste (favourite time of day, skips, variety, streaks).
- A play counts when you listen to at least 30 seconds or half of the song, whichever is shorter.

**Rhythm stats**
- Import a Rhythm backup (`.json`): stats, playlists and favourites come in.
- Collied keeps a master copy of the stats. An import only adds and never lowers a number, and the same play is never counted twice.
- Export one merged backup. Real-time sync with Rhythm is not possible, so this file is the bridge.

**Look**
- Pure black background, liquid glass surfaces, accent colour and font options, animations that can be switched off.

**Android app (APK)**
- Native player (Android ExoPlayer): the song is played by Android itself, so playback and the notification keep working while the app page sleeps. The next songs are handed to the native player, so when a song ends Android starts the next one by itself (shuffle, repeat and sleep-after-song are respected). The service restarts itself if Android stops it and holds a CPU wake lock while playing. Can be switched off in Settings.
- System media notification with cover, seek bar, previous, play or pause, next, shuffle and repeat. Works on the lock screen too.
- Quick settings tile (play or pause from the notification panel) and optional auto play when headphones connect.
- Find free music online (Internet Archive, Jamendo) with listen and download.
- Headphone and Bluetooth buttons: play or pause, next, previous.
- "Check for updates" in the Backup tab reads your GitHub Releases and gives the APK download link.

## Files

| File | What it is |
| --- | --- |
| `index.html`, `style.css` | Screens and design |
| `app.js` | Everything the app does |
| `meta.js` | Reads tags and covers from song files |
| `i18n.js` | English / Japanese translation layer (phrase table + patterns) |
| `manual.js` | User manual text in 8 languages (Bangla, Hindi, English, Russian, Japanese, French, Spanish, Traditional Chinese) |
| `sw.js`, `manifest.json`, `icon-*.png` | Installable web app (PWA) |
| `package.json`, `capacitor.config.json` | Android wrapper (Capacitor) |
| `.github/workflows/build.yml` | Builds the signed APK |

There is no server and no account. Songs, stats and settings live in the browser storage of the app on your phone.

## Use it in a browser (PWA)

1. Turn on GitHub Pages for this repo (Settings, Pages, deploy from the main branch).
2. Open the page in Chrome on Android and choose Install app.

## Build the APK

The APK is built on GitHub, so no computer or Android Studio is needed.

**One time**
1. Make a keystore (Termux): 
   ```
   pkg install openjdk-17
   keytool -genkeypair -v -storetype PKCS12 -keystore collied.jks -alias collied -keyalg RSA -keysize 2048 -validity 36500
   base64 -w0 collied.jks > ks.txt
   ```
   Use the same password for the store and the key.
2. Add these repository secrets (Settings, Secrets and variables, Actions):
   - `KEYSTORE_BASE64`: the text of `ks.txt`
   - `KEYSTORE_PASSWORD`: your password
   - `KEY_ALIAS`: `collied`
   - `KEY_PASSWORD`: only if different from the store password
3. Keep `collied.jks` and the password safe outside GitHub. Never commit them. If you lose the keystore, new APKs can no longer be installed over the old app.

**Every release**
1. Replace the web files in the repo.
2. Releases, Draft a new release, create a new tag higher than the last one (for example `v1.8`), Publish.
3. After about 5 to 10 minutes the APK `Collied-v1.8.apk` appears on that release.

The version shown in the app is taken from the tag. A new APK installs over the old one and keeps songs and stats, as long as these never change: the package name `com.collied.player`, the keystore, and `androidScheme: https` in `capacitor.config.json`.

In the app, open Backup, Updates, tap Change repo and enter `yourname/yourrepo`, then Check for updates.

## Good to know

- Songs and stats in the browser version (PWA) and in the APK are separate. To move stats, export a backup from one and import it in the other. Songs have to be added again.
- On Android 13 and newer, allow notifications for the media card to show.
- For music to keep playing with the screen off, set battery use for Collied to Unrestricted.
- Restoring a Collied export back into Rhythm has not been verified.
- Dolby and equalizer are handled by the phone itself; Collied does not touch them.
- Phone makers' battery rules can still stop background playback on some devices.

## Privacy

Everything stays on your phone. The only network calls are the cover search (iTunes), the lyrics search (lrclib.net) and the update check (GitHub). Nothing about you is sent anywhere else. This repo is public, so never put keys or passwords in it.

## v2.17: User manual + easier lyric syncing
- **User manual** in 8 languages (Settings > About, Settings > Advanced, and the (i) button in the lyrics editor). The app UI stays English / Japanese.
- Editor: hint line in Sync mode, a **previous line** button next to Stamp (goes back one line and replays it), "How to sync?" link when lines have no time, (i) button that opens the sync steps.

## v2.18: fixes only
- Android: if Android stops the music by itself (another app takes the audio and lets go), Collied starts again when nobody else is playing. If you pause from the app, notification, control panel, headset or sleep timer, it stays paused.
- Lyrics open/close: the level meter is now only switched off instead of freed and rebuilt each time.
- Stats: Song info, Stats and Daily use one time formula and the same song matching; notes show when plays have no history entry.
- Removed unused code and CSS.

## v2.19
- Bass, Echo, Reverb and Spatial audio are remembered per song (like speed and pitch). A song with nothing saved plays clean.
- Shuffle and repeat are one setting for every song and come back after the app was closed.
- Settings > Advanced > "Keep playing in the background": opens the phone's battery list (installed app only).

## v2.20: Remix
- Settings > Advanced > **Remix** (also More > "Remix with another song…"): pick song A and B, choose **Crossfade** (A fades into B) or **Overlay** (both together, B can start later), set Start/Use seconds, then Make remix, preview and Save.
- Saved remixes go to a new **Remix** chip in the Library (album and artist "Remix"). The last setup is remembered.
- Made with Web Audio on the phone, saved as a 16-bit WAV (about 10 MB per minute). Limit 8 minutes. No beat matching.

## v2.21
- **Speed and pitch separately.** Speed & pitch sheet has two sliders and a **Sync** button on top that joins them again (default: they move together, like before). Separate pitch needs the installed Android app; each song remembers its own values.
- **Privacy:** Settings > Advanced > Privacy switches all online features off (nothing leaves the phone). `no-referrer` and a CSP that blocks plugins, frames and forms were added.
- **Problems and crashes:** a report with how Android ended Collied the last times, the last app crash and page errors; copy it and send it for a fix.

## v2.21.1
- Speed & pitch sheet redesigned like Rhythm: **Sync speed & pitch** switch on top (on = a change to one moves the other by the same amount), fine steps -0.01 / -0.001 / +0.001 / +0.01, a Reset per section, presets, and Reset / Apply at the bottom.
- About: the browser "Install app" part is gone; new **Open source license (Apache 2.0)** button shows the full license text inside the app.
- Manual: new "More features" part in all 8 languages. `LICENSE` is Apache-2.0.

## v2.22 - Songs are not copied any more
- **Songs from your Music folder now play from their original place.** Collied only remembers where the file is (Android's folder permission), so a song no longer takes space three times (original, inside Collied, player copy).
- Settings > Library > Music folder: new switch **Play from original files** (on by default) and a button **Free up space (use original files)** that switches songs you already added (same name and size as a file in the folder) to the original and deletes Collied's own copies. Asks first.
- If you move, rename or delete an original, that song cannot play ("Original file not found"); put it back or choose the folder again. "Stop watching this folder" keeps the permission while such songs exist.
- Songs added with the **Add** button, **Open with**, Remix and downloads are still stored inside Collied (Android does not give an app a lasting link to files picked that way).
- Song info shows where a song is stored. Removing a song never touches the original file.
