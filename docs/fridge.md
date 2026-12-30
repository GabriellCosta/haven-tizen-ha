# Haven on a Samsung fridge screen

[Back to the README](../README.md) · [Plan](fridge-plan.md)

Work in progress. Step 1 finds out what the fridge's screen can do. What comes next depends on
the answers. Written for a Samsung Family Hub (RS6HDG883ES9EF); other Family Hub models should be
similar.

## Step 1: probe the fridge

Nothing is installed on the fridge, and nothing is kept: the storage test writes one test value
and removes it at once.

### A. What its browser can do

Pick one way to serve the probe page:

- **From Home Assistant:** copy `ha/www/haven/fridge-probe.html` to `/config/www/haven/`, then on the
  fridge's browser open `http://<HA-IP>:8123/local/haven/fridge-probe.html`.
- **From this computer:** run `python3 tools/serve.py`, then on the fridge open
  `http://<computer-IP>:8123/local/haven/fridge-probe.html?ha=http://<HA-IP>:8123`.
  The fridge and the computer must be on the same network. If macOS asks whether Python may
  accept incoming connections, allow it. The results print in the terminal as they come in,
  touch tests included, so you don't need to copy them by hand.

On the page, tap the touch box once and swipe across it once, then tap the link at the bottom to
open Home Assistant's own dashboard. Photograph the screen or copy the text at the bottom, unless
the terminal already shows it. The lines that matter most:

| Line | Why |
|---|---|
| screen, window, orientation | The size and shape to design for. Haven is drawn for 1920 x 1080 landscape |
| touch events, touch test | Haven is built for a remote; on the fridge it needs taps and swipes |
| WebSocket, localStorage space | Haven needs both. It keeps its design twice while an update downloads: about 2 million characters |
| HA WebSocket | `reachable (auth_required)` means the fridge can talk to Home Assistant |
| ES2017, ES modules, custom elements, shadow DOM | Haven doesn't need these. They hint whether Home Assistant's own dashboard runs here. The link at the bottom shows for sure |
| fullscreen API, screen wake lock | Whether a page can hide the browser's bars and keep the screen on |
| window.tizen, tizen.application | Almost certainly `no` in a browser. `yes` means the browser has device APIs |

### B. How the browser behaves (by hand)

1. Leave the probe page open until the screen dims or goes back to the fridge's own home screen.
   Then wake it and open the browser again. Is the page still there, or did it reload or close?
2. Does the browser have a full-screen mode, or a way to hide its address bar?
3. Is there a way to bookmark a page, or to open one when the browser starts?

### C. Can it take a sideloaded app?

1. On the fridge, open the Apps screen and type **1 2 3 4 5**, as on the TVs. Also look under
   Settings > About for a *Developer mode* entry. If a Developer Mode switch shows up, turn it on,
   enter this computer's IP and restart the fridge, as on a TV.
2. From the computer, check whether the fridge listens for developer connections. Nothing needs
   installing; it only tries to connect:
   ```
   nc -vz -G 3 <fridge-IP> 26101
   ```
   `succeeded` means the developer port is open. `Connection refused` or `timed out` means it isn't.
   The fridge's IP is in your router's list of devices.
3. Only if the port is open, and with Tizen Studio installed:
   ```
   ~/tizen-studio/tools/sdb connect <fridge-IP>
   ~/tizen-studio/tools/sdb devices
   ```

### D. Is the fridge in Home Assistant?

In Home Assistant: **Settings > Devices & services**. Is the fridge listed under SmartThings? If not,
add the SmartThings integration. Note the entity ids of the fridge and freezer temperatures and
the doors. Haven can show them as sensor cards, like any other sensor.

## What happens next

Send back the results of A to D. They decide:

- **The layout.** Haven is drawn at 1920x1080 and scaled to the screen. On a portrait screen that is
  small, so the probe's screen size decides whether a portrait layout comes next.
- **The browser** is the way Haven opens (setup in the [README](../README.md#setup)). If B shows that
  it forgets the page or can't stay on it, a sideloaded app is the fallback, but only if C works
  *and* a small test app installs.

## Touch: what is done

Done: swiping between pages, the tabs and side arrows, tapping tiles (lights, scenes, cameras, days,
sensors), every row in Settings and the widget picker, ✕ and tapping outside a panel to close it,
and videos (tap to pause, swipe to jump 10 seconds).

Also done: Music and Media (tap songs, buttons, chips and tiles; swipe to scroll), the Screens
panel (tap to show or hide, tap the number to move up), and a portrait layout for the fridge's
screen (1080 wide; the height follows the window, 1569 in the browser, 1920 in full screen).

Not done yet:

- **Dimming** a light: no on-screen control yet (Page Up / Page Down on a keyboard).

Try it on a computer or the fridge with sample data: `python3 tools/preview.py --demo`, then open
`http://localhost:8123/local/haven/app/` (on the fridge, the computer's IP instead of localhost). In
Chrome, turn on the device toolbar (touch emulation) at 1086x1569, the fridge browser's size.
