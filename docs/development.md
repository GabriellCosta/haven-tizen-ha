# Changing and developing Haven

[Back to the README](../README.md)

- [How it works](#how-it-works)
- [Changing the design](#changing-the-design)
- [Themes](#themes)
- [Try it on a computer](#try-it-on-a-computer)
- [Repository layout](#repository-layout)

## How it works

```
 Fridge (Family Hub browser)              Home Assistant
 ┌──────────────────────────┐             ┌─────────────────────────────────────┐
 │ Haven shell              │  HTTP       │ /config/www/haven/                  │
 │  - loads + caches design │ ──────────► │   app/       the page (shell)       │
 │  - rollback, safe mode   │             │   design/    style.css, design.js   │
 │  - signs in to HA        │             │   wallpapers/*.jpg + list.json      │
 │ Haven design (from HA)   │  WebSocket  │                                     │
 │  - touch, widgets,       │ ◄─────────► │ API: states, areas, energy prefs,   │
 │    cameras, picker,      │             │   subscribe_entities, call_service, │
 │    theme                 │             │   camera/stream (HLS)               │
 └──────────────────────────┘             └─────────────────────────────────────┘
```

- **The shell** (`app/index.html`, `app/shell/boot.js`) is the page the fridge opens, served by Home
  Assistant from `/config/www/haven/app/` (`tools/publish_app.py` copies it there). It finds the
  design folder from its own address (`.../haven/app/` -> `.../haven/`), signs in to Home Assistant
  (below) and loads the design.
- **The design** (`style.css` + `design.js`) lives in `/config/www/haven/design/`. Haven checks for
  changes when it opens, when you come back to it, and every 15 minutes. The last working version
  is cached in the browser's storage.
- **Signing in:** Home Assistant's OAuth2 login, as its own web page does it. `client_id` is the
  page's origin plus `/`, `redirect_uri` the page itself: Home Assistant accepts both because they
  are on its own host. The shell keeps the refresh token in localStorage, renews the 30-minute
  access token before each WebSocket connection (`Haven.freshToken`), and `Haven.ha()` hands the
  design the current token. A long-lived token (`?token=` or `haToken` in `shell-config.js`) wins
  over the sign-in; that is how a computer test against `tools/serve.py` works.
- **Widgets** use one WebSocket to Home Assistant, subscribed only to the entities on screen.
- **Touch** is a layer in `design.js` (search for `---- touch`): taps become the keys the pages
  already handle (`press(k)` calls `onKey`), so each panel's logic stays in one place. Home,
  Controls and the panels scroll natively; Music and Media draw only the rows on screen, so a swipe
  moves them by its length (`musDrag`, `medDrag`).
- **Layout:** the stage is 1080 px wide and as tall as the window's shape (1350 to 2400; `fit()` in
  `boot.js`), one page per 1080 px (`PAGE_W`). The portrait rules are the last block of `style.css`:
  a header (`--head`, the clock), a tab bar at the bottom (`--foot`), and each page between them.
- **Wallpapers** come from a small Python script on Home Assistant (Pillow ships with HA). It writes
  1920x1080 copies of your picture folder plus a `list.json`.
- **Cameras:** the Cameras page shows recent stills from Home Assistant's camera proxy (only while
  that page is on screen). Tapping one asks Home Assistant to convert the camera's RTSP feed to HLS,
  played in a `<video>` element, with refreshing snapshots as the fallback. One live stream at a
  time.

## Changing the design

Edit `app/design/style.css` or `design.js` in this repository, then ship it:

- **With the integration (HACS):** copy the page into it with
  `python3 tools/publish_app.py custom_components/haven/frontend`, raise `version` in
  `custom_components/haven/manifest.json`, and push. HACS offers the update; after the restart the
  fridge picks up the new design by itself. To try a change before that, copy it over the
  installed one (`/config/custom_components/haven/frontend/design/`, over the Samba share): no
  restart is needed for the design.
- **Without it (files in `/config/www/haven`):** `python3 tools/publish_design.py
  /Volumes/config/www/haven`, or edit the files there with the Studio Code Server add-on.
- Either way, also run `python3 tools/publish_design.py ha/www/haven` to keep this repository's
  copy in step.

How the fridge handles it:

| Situation | What the fridge shows |
|---|---|
| You saved a change | Haven downloads it and reloads after 20 s without a touch, or when you come back to it (never during a video) |
| The change has an error | The previous working design, plus a message with the error. That version is skipped until you edit again. |
| Home Assistant is offline | The last working design, instantly. Built-in wallpapers instead of your photos. |
| First open with HA offline | Nothing: the page itself comes from Home Assistant |
| It looks wrong | Add `?safe=1` to the address: the built-in design until you check for an update in Settings |

Rules for `design.js`:
- The code is plain ES5 from the TV version. The fridge's browser is Chrome 130 (see the
  [probe](fridge.md)), so newer JavaScript and CSS work there; the portrait CSS already uses
  `calc()` and custom properties. Keep to what Chrome 130 runs.
- Use `window.Haven` for storage, updates and the Home Assistant connection.
- Call `Haven.ready()` once the screen is drawn. If it doesn't, the shell rolls the change
  back.
- Every control needs a way in by touch: a tap target, or a swipe the touch layer turns into a key.

Changes to `index.html` and `shell/boot.js` (and the built-in copy of the design in `app/design/`)
reach the fridge with `python3 tools/publish_app.py`, then a reload of the page.

## Themes

`THEMES` in `design.js` is the whole theme system. Each entry is an id, a name,
whether it is a dark or a light palette, and the CSS variables it overrides. Settings > Theme
lists them, and `auto` picks `dark` at night and `light` by day. The base palettes stay in
`style.css` (`#stage.theme-dark` / `#stage.theme-light`), so a theme is usually a dozen colours:

```js
{ id: 'warm', label: 'Warm', dark: true, vars: { '--fg': '#fff3e0', '--bar': '#ffb15c' } }
```

Anything painted with a literal colour in `style.css` ignores the picker, so give it a
variable (`--wx`, `--bar`, …) instead when it belongs to the theme.

Two variables change more than colour: `--r` scales every corner (`0` is square, `1` is the
design's own radii; Night City uses `0`) and `--font` swaps the typeface. `"Haven Tomorrow"`
is embedded in `style.css` (SIL Open Font License); add your own `@font-face` there and a theme
can name it, since the fridge's browser may have few fonts of its own.

## Try it on a computer

```
python3 tools/serve.py        # fake Home Assistant at http://localhost:8123/local/haven/
```

**With sample data:** `python3 tools/preview.py --demo` builds the page as Home Assistant would serve
it and adds `tools/demo-ha.js`, a pretend Home Assistant (sensors, lights, weather, cameras, energy,
photos and songs). Open `http://localhost:8123/local/haven/app/`, or the computer's IP on the fridge.
Never copy `demo-ha.js` to Home Assistant.

**Against the design folder:** copy `app/shell-config.example.js` to `app/shell-config.js`, then open
`app/index.html?base=http://localhost:8123/local/haven/` in Chrome. Turn on the device toolbar
(touch emulation) at 1086x1569 (the fridge's browser) or 1080x1920 (full screen), or use the keyboard:
- **Arrow keys** move, **Enter** opens, **Esc** closes.
- **Page Up / Page Down** dim the focused light on Controls.
- **`Y`** toggles the status panel, **`r`** within 6 seconds is safe mode.

Edit `ha/www/haven/design/*` and watch it update. Add `&ha=http://<HA-IP>:8123&token=<token>`
to try the widgets against a real Home Assistant with a long-lived token. That needs
`cors_allowed_origins` under `http:` in HA, since the page then isn't served by Home Assistant.
The sign-in only works on a page Home Assistant serves itself (`tools/publish_app.py`).

## Repository layout

```
app/                            the page the fridge opens (copied into the integration, or to
                                  /config/www/haven/app/)
  index.html                    shell page
  shell-config.example.js       for a computer test: copy to shell-config.js (never to /config/www)
  shell/boot.js                 loader, cache, rollback, safe mode, Home Assistant sign-in
  design/                       built-in copy of the design (first run and fallback)
  img/                          built-in wallpapers + walls.js
custom_components/haven/        the HACS integration: serves frontend/ at /haven/app/ and
                                  /haven/design/, and /config/www/haven/wallpapers at /haven/wallpapers/
  frontend/                     a copy of app/, made by tools/publish_app.py (keep it in step)
hacs.json                       tells HACS this repository is an integration
ha/                             files for Home Assistant's /config
  www/haven/design/             the live design the fridge loads
  www/haven/fridge-probe.html   checks what the fridge's browser can do (docs/fridge.md)
  www/haven/wallpapers/         filled by the sync script
  haven/haven_wallpapers.py     resizes your pictures and writes list.json
  haven/haven_media_thumbs.py   thumbnails and screen-sized copies for the Media page
  packages/haven.yaml           shell commands, sync automation, scripts, notifications,
                                  Pexels key helper
  examples/haven_notify_camera.yaml
tools/
  serve.py                      fake Home Assistant for testing in a desktop browser; also prints
                                  the probe's results
  publish_app.py                copies the page and the design to Home Assistant, or into the
                                integration (custom_components/haven/frontend)
  preview.py                    serves the page as Home Assistant would; --demo adds sample data
  demo-ha.js                    the pretend Home Assistant behind preview.py --demo
  publish_design.py             copies only the design to Home Assistant
  make_wallpapers.py            regenerates the built-in wallpapers and icon
docs/                           the guides linked from the README, and the screenshots
```
