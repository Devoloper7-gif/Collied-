# Collied

A personal offline music player for Android. Pure black, made for OLED. It plays the songs on your phone, keeps its own listening stats, and can merge those stats with a Rhythm backup.

Collied is built for one person's daily use. It is not a commercial product.

The app runs as a web app (PWA) and as an Android APK (Capacitor wrapper with a native player). Both use the same screens.

## What it does

**Library**
- Add songs from the phone. Songs are kept inside the app.
- Songs, Favourites, Playlists and Artists views, with search.
- Reads title, artist, album, cover and embedded lyrics from the song tags.

**Player**
- Mini bar and full player, with swipe gestures to open, close and change songs.
- Shuffle, repeat, speed and pitch, sleep timer, queue, like.
- Loop a part of a song (A-B) and a start point per song.
- Lyrics over the cover; tap a lyric line to open the full black lyrics page. The screen stays on while that page is open.
- Output device and volume panel, and a shortcut to the phone's sound effects (APK).

**Covers and lyrics**
- Looks on the phone first (tags, saved lyrics, `.lrc` files). Only what is missing is looked up online and then kept on the phone.

**Stats**
- All time, 30 days, 7 days and a Day view. Tap anything for a deeper layer.
- A play counts after 30 seconds or half of the song, whichever is shorter.

**Rhythm backup**
- Import a Rhythm backup (`.json`). Collied keeps a master copy that only grows and never counts the same play twice.
- Export one merged backup. Real-time sync is not possible, so this file is the bridge.

**Android app (APK)**
- Native player: Android plays the song itself, so music keeps going when the app page sleeps, and the next song starts by itself when one ends.
- Media notification, lock screen and headset buttons, quick settings tile, optional auto play when headphones connect.
- Find free music online (legal sources) with listen and download.
- "Check for updates" reads your GitHub Releases.

## Files

| File | What it is |
| --- | --- |
| `index.html`, `style.css` | Screens and design |
| `app.js` | Everything the app does |
| `meta.js` | Reads tags and covers from song files |
| `sw.js`, `manifest.json`, `icon-*.png` | Installable web app (PWA) |
| `package.json`, `capacitor.config.json` | Android wrapper |
| `.github/workflows/build.yml` | Builds the signed APK (includes the native Android code) |

There is no server and no account. Songs, stats and settings live in the app's own storage on the phone.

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
1. Replace the changed files in the repo.
2. Releases, Draft a new release, create a tag higher than the last one, Publish.
3. After about 5 to 10 minutes the APK appears on that release.

The version shown in the app is taken from the tag. A new APK installs over the old one and keeps songs and stats, as long as these never change: the package name `com.collied.player`, the keystore, and `androidScheme: https` in `capacitor.config.json`.

In the app, open Settings, Updates, tap Change repo and enter `yourname/yourrepo`, then Check for updates.

## Good to know

- Songs and stats in the browser version and in the APK are separate. To move stats, export a backup from one and import it in the other. Songs have to be added again.
- On Android 13 and newer, allow notifications for the media card to show.
- For music to keep playing with the screen off, set battery use for Collied to Unrestricted.
- Plays of songs that Android advanced while the page was asleep are not counted in Stats.
- Dolby and sound effects depend on the phone maker.
- Phone makers' battery rules can still stop background playback on some devices.
- Restoring a Collied export back into Rhythm has not been verified.

## Privacy

Everything stays on your phone. The only network calls are the cover search (iTunes), the lyrics search (lrclib.net), the free music search (Internet Archive, Jamendo) and the update check (GitHub). Nothing about you is sent anywhere else. This repo is public, so never put keys or passwords in it.
