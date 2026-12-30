# Haven for the fridge

A touch home screen for a Samsung Family Hub fridge, powered by Home Assistant: sensors, lights,
cameras, weather, energy, music and photos, on pages you swipe between. It runs in the fridge's own
browser and is served by Home Assistant (a HACS integration), so nothing is installed on the fridge.

A fork of [Haven](https://github.com/natureglass/haven-tizen-ha) by natureglass, a home screen for
Samsung TVs (MIT licence, see [LICENSE](LICENSE)). This fork drops everything TV-only: the remote,
the app dock, the TV's video player, Jellyfin and the TV backlight.

**Status:** built for an RS6HDG883ES9EF (2024 Family Hub side-by-side): a portrait layout for its
1080x1920 screen and its browser (Chrome 130, 1086x1569 with the browser's bars). Its browser was
checked with the [probe](docs/fridge.md); Haven itself has been tried on it with sample data, not
yet against a real Home Assistant.

**See it first:** `python3 tools/preview.py --demo` runs Haven with sample sensors, lights, weather
and cameras on your computer. Open `http://<computer-IP>:8123/local/haven/app/` in the fridge's
browser.

![Haven Home page, dark theme](docs/screenshots/home-dark.jpg)

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Requirements](#requirements)
- **[Setup](#setup)**
- [Touch](#touch)
- [Troubleshooting](#troubleshooting)
- [Security notes](#security-notes)
- [Undo](#undo)
- [Credits](#credits)

**Guides**

| Guide | What's in it |
|---|---|
| [Using Haven](docs/guide.md) | Every page and setting |
| [Checking the fridge](docs/fridge.md) | The probe page, the browser, the developer port, the fridge in Home Assistant |
| [Changing and developing Haven](docs/development.md) | How it works, editing the design, themes, trying it on a computer |

## Features

- **[Home](docs/guide.md#home-assistant-widgets):** clock, wallpaper and up to 30 live sensors,
  the fridge's own temperatures and doors among them.
- **[Controls](docs/guide.md#controls):** lights, switches, scenes, scripts and buttons by room.
- **[Weather](docs/guide.md#weather):** the week ahead, in one of two styles.
- **[Cameras](docs/guide.md#cameras):** up to 9, with live streams.
- **[Music](docs/guide.md#music) and [Media](docs/guide.md#media):** the songs, photos and videos in
  Home Assistant's media folder, with a slideshow.
- **[Energy](docs/guide.md#energy):** today's energy, animated like Home Assistant's own card.
- **[Calendar](docs/guide.md#calendar):** the next two weeks from Home Assistant's calendars.
- **[Set up from Home Assistant](docs/guide.md#set-up-from-home-assistant):** choose the screens,
  widgets, calendars and every setting on Haven's integration page, and hide the gear on the fridge.
- **[Notifications](docs/guide.md#notifications):** any Home Assistant automation can show a message
  or a camera at the top right.
- **Looks:** eight themes, [wallpapers](docs/guide.md#wallpapers-and-online-photos), [seasonal and
  weather effects](docs/guide.md#seasonal-and-weather-effects) and a [screen
  saver](docs/guide.md#screen-saver).
- **[Updates from Home Assistant](docs/development.md#changing-the-design):** edit the design there
  and the fridge follows. A broken change is rolled back by itself.

## Screenshots

These still come from the TV version (1920x1080). On the fridge the same pages are portrait: the
clock at the top, the page tabs along the bottom.

| | |
|---|---|
| ![Controls page](docs/screenshots/controls.jpg) | ![Weather page](docs/screenshots/weather-a.jpg) |
| Controls | Weather |
| ![Cameras page](docs/screenshots/cameras.jpg) | ![Energy page](docs/screenshots/energy.jpg) |
| Cameras | Energy |
| ![Music page](docs/screenshots/music.jpg) | ![Media page](docs/screenshots/media.jpg) |
| Music | Media |
| ![Settings](docs/screenshots/settings.jpg) | ![Widget picker](docs/screenshots/widget-picker.jpg) |
| Settings | Home Assistant widgets |
| ![Light theme](docs/screenshots/home-light.jpg) | ![Comic Book theme](docs/screenshots/theme-comic.jpg) |
| Light theme | Comic Book theme |

More in [docs/screenshots](docs/screenshots).

## Requirements

- **Fridge:** a Samsung Family Hub with its browser. Run the [probe](docs/fridge.md#a-the-probe)
  first: it shows whether the browser can run Haven.
- **Home Assistant** with a fixed IP address on your network. Written against HA 2026.x.
- **[HACS](https://hacs.xyz)** on Home Assistant (or, without it, file access to `/config`: the
  Samba share or the Studio Code Server add-on).

## Setup

1. **A fixed address.** Give Home Assistant a fixed IP address (a DHCP reservation on your router).
   The fridge may not resolve `homeassistant.local`.
2. **A user for the fridge** (recommended). In Home Assistant: Settings > People > Users > Add user,
   for example *Fridge*, **not** an administrator. Haven signs in as this user.
3. **Install the Haven integration with HACS.**
   - HACS > ⋮ > **Custom repositories**: add this repository's GitHub address, type
     **Integration**.
   - Find **Haven** in HACS, **Download**, then restart Home Assistant.
   - Settings > Devices & services > **Add integration** > **Haven** > Submit.
     Haven's page there then has a **Visit** link that opens `/haven/app/` (it uses the address in
     Settings > System > Network).

   Home Assistant now serves Haven at `http://<HA-IP>:8123/haven/app/`. Nothing is copied to
   `/config/www` and no configuration changes. Updates come through HACS (Update, then restart);
   the fridge picks up the new design by itself. To remove Haven, delete the integration and remove
   it in HACS.

   <details><summary>Without HACS: copy the files</summary>

   With the Samba share mounted:
   ```
   python3 tools/publish_app.py /Volumes/config/www/haven          # macOS
   python tools\publish_app.py \\homeassistant\config\www\haven     # Windows
   ```
   This copies the page to `/config/www/haven/app/` and the design to `/config/www/haven/design/`.
   It never copies `app/shell-config.js`. The first time `/config/www` exists, restart Home
   Assistant. The fridge's address is then `http://<HA-IP>:8123/local/haven/app/`.
   </details>
4. **Optional: the Home Assistant files** for your own wallpapers, the Media page's thumbnails and
   notifications:
   - `ha/haven/haven_wallpapers.py` and `ha/haven/haven_media_thumbs.py` to `/config/haven/`
   - `ha/packages/haven.yaml` to `/config/packages/haven.yaml`. In it, change `/media/Wallpapers`
     to a folder of pictures for wallpapers. The fridge gets resized copies in `/config/www`, which
     anyone who can reach Home Assistant can open (see [Security notes](#security-notes)), so don't
     point it at private photos. The Media page shows private photos without copies.
   - Make sure `configuration.yaml` loads packages (`packages:` goes **under** `homeassistant:`):
     ```yaml
     homeassistant:
       packages: !include_dir_named packages
     ```
   - Check the configuration, restart Home Assistant, then run `shell_command.haven_wallpapers`
     once from Settings > Developer Tools > Actions.
5. **On the fridge:** open the browser at `http://<HA-IP>:8123/haven/app/`. Haven goes to
   Home Assistant's login page: sign in as the fridge user. If that browser is already signed in to
   Home Assistant's own dashboard (with "Keep me logged in" ticked), Haven uses that sign-in and
   skips the login page. Then bookmark the page, and set it as the browser's home page if the
   browser allows it.

Haven picks a set of widgets by itself. Change them in Settings > Home Assistant widgets, or for
every screen at once from Home Assistant: Settings > Devices & services > Haven > **Configure**.

To try it on a computer first, see [Try it on a computer](docs/development.md#try-it-on-a-computer).

## Touch

| Touch | Does |
|---|---|
| Swipe left / right | Next / previous page (in a camera, photo or video: next / previous) |
| Swipe up / down | Scrolls long pages and lists |
| Tap a tab, or the round arrows at the sides | Goes to that page; the gear opens Settings |
| Tap a tile | Switches a light, runs a scene, opens a camera or a day |
| ✕ at the top right, or tap outside a panel | Closes it |
| `?safe=1` at the end of the address | Opens the built-in design (safe mode) |
| Settings > Full screen | Hides the browser's bars, from the first tap after opening |

A keyboard works too: arrows, Enter, Esc.

## Troubleshooting

Settings > **Status** usually says what's wrong.

| Symptom | Fix |
|---|---|
| The page doesn't load | The address needs `:8123` and the trailing `/app/`. Check it in a computer's browser first |
| Home Assistant's login page doesn't open, or loops | Open Settings > Home Assistant sign-in to try again. Check that the address in Settings > Home Assistant address is `http://<HA-IP>:8123` |
| "Sign in to Home Assistant" on every page | Settings > Home Assistant sign-in. A sign-in ends if the user's refresh token is removed in Home Assistant or isn't used for 90 days |
| *Integration 'packages' not found* | `packages:` must be under `homeassistant:` in `configuration.yaml` |
| A page is missing | Tick it in Settings > Screens (or in Haven's Configure in Home Assistant, if set there). Energy needs an Energy dashboard in Home Assistant, Calendar a calendar |
| A camera shows only snapshots | Status shows why; use the camera's H.264 sub-stream |
| Media thumbnails stay empty (icons only) | Copy `haven_media_thumbs.py` and `haven.yaml` (setup step 4), restart Home Assistant |
| Music: "No songs in Music yet" | Copy songs into `/media/Music`, or pick the folder in Settings > Music folder |
| No notifications | Status, the Notifications line. *Not set up* means `haven.yaml` isn't in `/config/packages/` yet |
| It looks wrong after a design change | Add `?safe=1` to the address, then fix the design and choose Settings > Check for design update |
| Energy numbers lag behind | Home Assistant makes its energy statistics once an hour; the page shows the same as its card |

**HTTPS:** if Home Assistant has a certificate for a domain, open Haven at that domain
(`https://your.domain:PORT/haven/app/`), not the IP: the browser refuses a certificate that
doesn't match the address.

## Security notes

- The fridge signs in with Home Assistant's own login and keeps only a refresh token, in the
  browser's storage for this page. Use a separate non-admin user: it can still read and switch
  everything, but it can't change Home Assistant's configuration.
- Haven can also reuse the sign-in that Home Assistant's own dashboard keeps in the same browser.
  It only reads it, and Haven's sign-out forgets it without ending it, so the dashboard stays
  signed in.
- If the fridge is sold or reset, remove its sign-in: in Home Assistant, the fridge user's profile >
  Security > Refresh tokens, or delete the user.
- A long-lived token also works (`?token=` once, or `haToken` in `shell-config.js` for a computer
  test), but never put one in `/config/www`: everything there can be fetched without logging in by
  anyone who can reach Home Assistant, from the internet too if it's exposed.
  `tools/publish_app.py` never copies `shell-config.js`.
- The Haven integration serves only the page, the design and the resized wallpapers, without a
  login, like `/local/`: nothing in them is private. Your data comes only after signing in.
- `/config/www/haven` (without the integration) holds the same.
- The Media page uses the signed-in connection: Home Assistant hands out a link per file, signed and
  valid for 24 hours. Thumbnails stay in `/media/.haven`, nothing goes to `/config/www`.
- A Pexels key typed in Settings stays in that browser. One in Home Assistant's helper is read over
  the signed-in connection and only held in memory.

## Undo

Delete the bookmark on the fridge. On Home Assistant: delete the Haven integration (Settings >
Devices & services) and remove it in HACS, then restart. Also delete whatever you added of
`/config/www/haven`, `/config/haven` and `/config/packages/haven.yaml`, and the fridge user (or its
refresh token).

## Credits

Haven was built by [natureglass](https://github.com/natureglass) together with Claude (Anthropic).
The fridge fork was adapted from it with Claude. MIT licence: see [LICENSE](LICENSE).
