# Synth Fun — R1 Creation

Hosted (GitHub Pages): https://cmk-rachio.github.io/synth-fun/?v=1
Repo: https://github.com/cmk-rachio/synth-fun
Install QR page: https://cmk-rachio.github.io/synth-fun/install.html

Files:
- `index.html` — the creation itself (single file, static page).
- `creation.json` — card metadata for the install QR code (title, url, description, iconUrl, themeColor).
- `install.html` — install page that turns `creation.json` into a scannable QR code for the r1.
- `install-qr.png` — rendered QR code (same payload as install.html).

Changes from the source file:
- viewport set to the r1 screen: `width=240, initial-scale=1.0, user-scalable=no`
- `sideClick` debounced 250ms (the r1 sends two sideClick events ~50ms apart on a double press)
- everything else unchanged: 15-track list, search, YouTube iframe player, YT.Player loadVideoById, Next/Prev/Play, keyboard fallbacks.

Notes:
- Playlist id `PLHgLw6adGScc` in the source resolves on YouTube to a playlist titled "synth fun" with 15 videos whose IDs match all 15 tracks. Left as-is.
- Track 1, "California Soul (Diplo Remix)" (QLrRIo26tLY), returned YouTube embed error 150 ("video unavailable") in a local test; track 2 played normally. Left as-is.

## Synth Auto
Scan [auto-qr.png](auto-qr.png) to install [Synth Auto](https://cmk-rachio.github.io/synth-fun/auto.html).
The original QR still opens the ordinary player.

To release a player update, edit index.html and bump the synth-version meta tag (one uppercase letter and 1–3 digits). Keep the single inline player script, style and main element. The launcher checks index.html with a unique query at startup and when returning to an idle playlist. An asterisk after the version indicates a saved or bundled fallback. Playback still requires a connection. Launcher changes themselves may require a new installation.

## Local requests (B13)

Enable voice in Parent → Sound & voice. Hold the side button, wait for Listening, say “Play Temporary Love” and release. Alternatively tap the mic and then Done. Confirm the proposed match with a tap or short button press within 15 seconds. A new hold cancels that suggestion. This is a limited playlist command recognizer. An unrelated utterance can still produce a suggestion.

The browser captures up to six seconds of mono audio, downsamples to 16 kHz and passes it to a local worker. No cloud transcription or saved recordings. The worker loads on demand and is released after an idle minute. It uses PocketSphinx.js 1.0.0 with its bundled English model and a small custom grammar (speech/LICENSE.txt). YouTube playback still needs internet access.
