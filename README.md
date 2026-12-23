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

## Music Player
Scan [music-player-qr.png](music-player-qr.png) for [Music Player](https://cmk-rachio.github.io/synth-fun/auto.html). The QR encodes the compact JSON from music-player.json. The blue icon is music-note.png.
The earlier Synth Auto card (auto-qr.png) uses the same launcher address. Keep the existing card until you verify your playlists and Parent settings on the device.
The original QR still opens the ordinary player.

To release a player update, edit index.html and bump the synth-version meta tag (one uppercase letter and 1–3 digits). Keep the single inline player script, style and main element. The launcher checks index.html with a unique query at startup and when returning to an idle playlist. Open Parent to see the build number. An asterisk after the version indicates a saved or bundled fallback. Playback still requires a connection. Launcher changes themselves may require a new installation.

## Local requests (B13)

Enable voice in Parent → Sound & voice. Hold the side button, wait for Listening, say “Play Temporary Love” and release. Alternatively tap the mic and then Done. Confirm the proposed match with a tap or short button press within 15 seconds. A new hold cancels that suggestion. This is a limited playlist command recognizer. An unrelated utterance can still produce a suggestion.

The browser captures up to six seconds of mono audio, downsamples to 16 kHz and passes it to a local worker. No cloud transcription or saved recordings. The worker loads on demand and is released after an idle minute. It uses PocketSphinx.js 1.0.0 with its bundled English model and a small custom grammar (speech/LICENSE.txt). YouTube playback still needs internet access.

## Synth Auto Studio

Run from this checkout with Node.js 22 or newer, Git and curl. On a new machine run `npm ci --prefix _dev --ignore-scripts` to install the test dependency. The console and app use the existing bundled PeerJS client.

| Command | Purpose |
| --- | --- |
| `./synth dev` | Serve the Mac console on http://127.0.0.1:4371 and open it. Use Ctrl+C in the server terminal to stop. |
| `./synth logs --live` | Follow the local session in another terminal. Starts the console if needed. |
| `./synth logs` | Print recent events from the running server. |
| `./synth test` | Run the local playback, import, controls, gift and diagnostics tests with simulated devices. |
| `./synth deploy --dry-run` | Check the deployment branch and run the tests without pushing. |
| `./synth deploy` | Test committed main, push that exact commit to the project's GitHub origin and compare the three live HTML pages with the local files. |
| `./synth verify` | Repeat the live file comparison without publishing. |

The Simulator uses a local copy of the installed launcher, browser storage and simulated hardware events. Saving changes to the HTML files reloads the preview while it is visible. Reloading the simulator does not update the Rabbit. Keep the device on the published build until the candidate is tested. Use a build number that matches the meta tag, Parent label and live event version in index.html.

### Pair a test session

1. In the local console choose Rabbit logs. On the R1 open Parent, enter the PIN and select Troubleshooting → Live logs.
2. Enter the nine digits in the Mac console within two minutes. Compare the six digits on both devices. Only approve matching codes.
3. Leave the Mac tab open and play music on the R1. The console and terminal show new events only. Queue positions, player state, errors and recovery attempts come from Synth Auto. The stream has no access to YouTube ad decisions or system logs.
4. Use Disconnect on the Mac or Parent → Troubleshooting → Stop live logs on the R1. The session ends automatically after four hours. Closing or replacing the creation can also end the session.

PeerJS uses network signaling to establish a WebRTC data channel. The Mac server listens on loopback only. The receiver accepts playback events, never remote commands. The server keeps up to 2,000 events in memory. Clear view only clears the browser display. Stop the server to discard its buffer. Terminal scrollback and the R1's existing local playback log are separate. Avoid sharing the pairing code or using a shared Mac account during testing.
