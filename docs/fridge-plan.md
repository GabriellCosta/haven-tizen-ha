# Haven for the fridge: plan

## Context
This repository is now a fridge-only fork of [Haven](https://github.com/natureglass/haven-tizen-ha)
(MIT), a Home Assistant home screen for Samsung TVs. The target is a Samsung RS6HDG883ES9EF, a 2024
Family Hub side-by-side (Samsung France: "RS8000NC side-by-side Family Hub 614L"). Its screen size
is unconfirmed: Family Hub side-by-sides usually have a 21.5" portrait screen. The fridge has a
browser. Family Hub development is for Samsung partners, with no documented Developer Mode.

## Done
- **Probe:** `ha/www/haven/fridge-probe.html` and [fridge.md](fridge.md) steps A-D. `tools/serve.py`
  prints the results it receives.
- **Fork:** removed the remote's keys, the app dock and app launching, the TV's AVPlay player,
  Jellyfin and the Library page, the TV backlight (ESP32 sketch, HA script, docs), the Tizen package
  (`config.xml`) and the TV install guides. Kept: Home, Controls, Weather, Cameras (live video),
  Music, Energy, Media, notifications, themes, wallpapers, effects, updates from Home Assistant.
- **Touch:** always on. Swipes between pages, tabs, side arrows, tiles, Settings rows, the widget
  picker, the Screens panel (tap to show or hide, tap the number to move up), ✕ and tapping
  outside a panel, videos. A touch counts as activity for the screen saver and for applying
  design updates.
- **Served by Home Assistant:** `tools/publish_app.py` copies the page to
  `/config/www/haven/app/` and the design to `/config/www/haven/design/`, never `shell-config.js`.
  The page finds its design folder from its own address.
- **Sign-in:** Home Assistant's OAuth2 login in the shell. The first open of the published page
  goes to the login page; the refresh token stays in the browser; access tokens are renewed
  before each connection, and once more if Home Assistant rejects one. Settings > Home Assistant
  sign-in signs in, or out with a second tap. `?token=` still works and is removed from the address.
- **Safe mode:** `?safe=1`, removed from the address at once, skips the downloaded designs.

## Probe results (2026-12-29, step A)
- Browser: `SAMSUNG Family Hub 11.0`, SamsungBrowser/1.0, **Chrome 130**, language pt-PT.
- Screen 1080x1920 portrait, devicePixelRatio 1. The page gets **1086x1569**: the browser's bars
  take about 350 px of height.
- Touch and pointer events, coarse pointer (maxTouchPoints reports 0 anyway). Fullscreen API: yes.
  Screen wake lock: no.
- localStorage: at least 4 million characters. WebSocket, fetch, Promise, ES2017, ES modules,
  custom elements, shadow DOM: all yes.
- Video: H.264 MP4 "probably", HLS "maybe".
- No `tizen` or `webapis` objects in the browser.
- Not yet: the WebSocket to the real Home Assistant (probe with `?ha=http://<HA-IP>:8123`), steps
  B-D.

So: modern Chrome, so ES5 is no longer required. The 1920x1080 stage shows at about 1086x611, the
top 40% of the window, which makes the portrait layout the main job.

## Next
1. **Finish the probe** (Home Assistant WebSocket, fridge.md B-D).
2. **Layout: done (portrait).** The stage is 1080 wide and follows the window's height (1569 in the
   browser, 1920 in full screen); the clock is a header, the tabs a bar at the bottom, every page
   re-laid (last block of `style.css`). Settings > Full screen hides the browser's bars. Check it on
   the fridge with `tools/preview.py --demo`, then with real data.
3. **Touch gaps:** dimming (− / + on light tiles). A fridge panel (large fridge and freezer tiles on
   Home) once the fridge's SmartThings entities are known.
4. **Browser behaviour** (probe step B): if the browser forgets the page, leaves it, or can't go
   full screen, check whether a sideloaded app is possible (probe step C plus a test `.wgt`). Only
   then add a Tizen package back, with its own `config.xml`.
5. Optional: kitchen timers (Home Assistant timer helpers).

## Rules
- Chrome 130 or older features only (the fridge's browser).
- Never a token under `/config/www`; `app/shell-config.js` stays out of git and out of Home Assistant.

## Verification
- **On a computer:** `python3 tools/serve.py`, then
  `app/index.html?base=http://localhost:8123/local/haven/` in Chrome with the device toolbar at
  1080x1920, touch on. Swipe and tap through every page and panel. The screen saver and design
  reloads must not fire while tapping.
- **Sign-in,** on Home Assistant itself: publish with `tools/publish_app.py`, open
  `http://<HA-IP>:8123/local/haven/app/`, sign in as a non-admin user. Leave it open for over an hour,
  then restart Home Assistant: the widgets reconnect.
- **On the fridge:** the probe results recorded; then the bookmark: sign in, tap a light, watch the
  fridge temperatures update.
