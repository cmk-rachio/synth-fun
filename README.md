# Synth Fun — R1 Creation (prepared, not yet hosted or installed)

Files:
- `index.html` — the creation itself (single file, works as a static page).
- `creation.json` — card metadata for the install QR code (title, url, description, iconUrl, themeColor).
- `install.html` — install page that turns `creation.json` into a scannable QR code for the r1. Needs the hosted HTTPS URL in `creation.json` first.

Not hosted yet. After hosting, set `url` in `creation.json` to the hosted address (with `?v=1` for cache busting), open `install.html`, scan the QR on the r1.

Changes from the source file:
- viewport set to the r1 screen: `width=240, initial-scale=1.0, user-scalable=no`
- `sideClick` debounced 250ms (r1 sends two sideClick events ~50ms apart on a double press)
- everything else unchanged: 15-track list, search, YouTube iframe player, YT.Player loadVideoById, Next/Prev/Play, keyboard fallbacks.
