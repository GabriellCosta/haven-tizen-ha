# Using Haven

[Back to the README](../README.md)

- [Moving around](#moving-around)
- [Set up from Home Assistant](#set-up-from-home-assistant)
- [Screens: which pages, in what order](#screens-which-pages-in-what-order)
- [Home Assistant widgets](#home-assistant-widgets)
- [Controls](#controls)
- [Weather](#weather)
- [Cameras](#cameras)
- [Energy](#energy)
- [Calendar](#calendar)
- [Music](#music)
- [Media](#media)
- [Wallpapers and online photos](#wallpapers-and-online-photos)
- [Screen saver](#screen-saver)
- [Notifications](#notifications)
- [Seasonal and weather effects](#seasonal-and-weather-effects)

**When something doesn't work**, open Settings > **Status**: it shows the connection, what each page
is using and the last problem.

## Moving around

| Touch | Does |
|---|---|
| Swipe left / right | Next / previous page; in cameras, photos and videos: next / previous |
| Drag up / down | Scrolls long pages and lists |
| Tap a tab at the top | Goes to that page. The gear opens Settings |
| Tap the round arrow at the side | The next or previous page |
| Tap a light, scene, camera or day | Switches it, runs it, opens it, shows it |
| Tap a setting | Changes it to the next choice, or opens it |
| ✕ at the top right, or tap outside a panel | Closes it |

The tabs are along the bottom; the clock is at the top of every page. Sideways swipes inside
Settings and other panels do nothing, so a stray swipe can't change a setting.

**Full screen:** Settings > **Full screen** > *On* hides the browser's bars. Browsers only allow it
after a tap, so after the page opens, the first tap switches to full screen.

On a computer, the arrow keys, Enter and Esc do the same; see
[Try it on a computer](development.md#try-it-on-a-computer).

## Set up from Home Assistant

Without touching the fridge: in Home Assistant, Settings > Devices & services > Haven >
**Configure**.

- **Screens:** the pages after Home. Unticked pages are hidden.
- **Widgets:** the sensors, lights, switches, scenes and cameras to show, in the order chosen.
- **Calendars:** the ones for the Calendar page. Empty: every calendar.
- **Hide settings on the screen:** removes the gear, so nobody changes Haven by mistake. The gear
  comes back by itself if the screen is ever signed out, so it can sign in again.
- **Screen settings** (folded): everything behind the gear: wallpaper, screen saver, effects, clock,
  weather style, theme, full screen, where sensors go and notifications.

Every screen running Haven picks up a change within a minute. What's set here can't be changed on
the screen (Settings says *set in Home Assistant*); a choice left empty stays the screen's own.

## Screens: which pages, in what order

Settings > **Screens**. Tap a page to show or hide it.

- The first page shown is where Haven opens and where Back takes you.
- **Music** and **Media** start hidden: tick them here. **Energy** appears once Home Assistant has an
  Energy dashboard, **Calendar** once it has a calendar.
- At least one page stays on.

## Home Assistant widgets

On first connection Haven picks a sensible set: weather, a few temperatures, solar, humidity, up to
12 lights and all cameras. Change it in Settings > **Home Assistant widgets**: a *Suggested* section,
then everything else by area, with live values. Tap to tick or untick; items appear in the order you
tick them.

- Sensors go to Home (up to 30); lights, switches, scenes, scripts and buttons to Controls (up to
  48); cameras to Cameras (up to 9).
- The fridge's own temperatures and doors show up here too once the fridge is in Home Assistant
  (SmartThings integration): pick them like any sensor.
- Names are shortened by room: "Living Room Temperature" shows as "Living Room". Rename the entity in
  Home Assistant for a different label.
- Settings > **Sensors location** puts the sensors on *Controls* instead of *Home*, each in its own
  room.

## Controls

Tiles are grouped by room, A to Z, with anything without a room last under *Other*.

- **Tap** switches a light or switch.
- **Scenes, scripts and buttons** run when you tap them. The tile says when they last ran.
- Dimming isn't on the touch screen yet. On a keyboard, Page Up / Page Down dim the focused light.

## Weather

The forecast of your weather entity, or the first one Haven finds. Settings > **Weather style**:

- *Today and week*: a large card and seven days. Works with every weather integration.
- *Next 24 hours and week*: an hourly temperature and rain chart above the week. Needs an hourly
  forecast.

Tap a day and the large card follows.

## Cameras

The grid fits the number you pick, from one full-size camera to 3 by 3. Stills refresh every 4
seconds with up to 4 cameras; with more, the focused one refreshes every 3 seconds and the others
every 12. **Tap** a camera for the live stream; swipe for the next one.

- Pick the light H.264 sub-stream (Reolink *Fluent*, Tapo *SD* or *live view*): it starts quicker and
  older browsers can play it.
- Expect 2 to 5 seconds to start, and a picture a few seconds behind live. If the browser can't play
  the stream, Haven shows a still that refreshes every 2 seconds.
- Home Assistant's streams only carry AAC sound, so some cameras (the Tapo C200, for one) are silent.

## Energy

Appears by itself once Home Assistant has an Energy dashboard (Settings > Dashboards > Energy). It
shows today since midnight, with the same numbers as Home Assistant's own *Energy distribution* card:
solar, grid, battery, gas and water around your home. A dot runs along every flow; the busier the
flow, the faster.

Home Assistant counts energy once an hour, so like its card the page can be up to an hour behind. The
battery's charge is live.

## Calendar

Appears by itself once Home Assistant has a calendar (Google Calendar, CalDAV, Local Calendar and
others). It lists today and the next two weeks, day by day, each calendar in its own colour; swipe
up and down to scroll. All of them by default; choose which in [Configure](#set-up-from-home-assistant).
It reads the calendars again every five minutes while it's on screen.

## Music

Tick **Music** in Settings > **Screens**. It plays the songs in Home Assistant's media folder: the
`Music` folder in *My media* (`/media/Music`) if there is one, otherwise all of it. Settings >
**Music folder** picks another.

- The card at the top has Play all, Shuffle, Repeat, previous and next.
- Title, artist and cover come from the MP3 tags. A song without a cover shows `cover.jpg` or
  `folder.jpg` from its folder.
- The music plays on while you move around, with a small player at the bottom left. A camera or a
  video pauses it until you close them.
- MP3 plays everywhere; Settings > Status lists what this browser can do with AAC, FLAC, OGG and WAV.
- Tap a song to play the folder from there, or a button on the card. Swipe up / down to scroll the songs.

## Media

Tick **Media** in Settings > **Screens**. A gallery of Home Assistant's media folder (`/media`):
folders, photos and videos.

- Full screen, swipe for the next or previous photo, and ✕ to go back to the grid.
- **Slideshow:** tap a full-screen photo to start or stop it. Settings for the time per photo (3 to
  30 seconds), the order and videos are the chips at the top of the gallery.
- **Videos:** tap to pause or play, swipe to jump 10 seconds, ✕ to stop.
- **Music plays on / Music pauses:** what a song does while a video plays. When it plays on, the video
  is muted.
- **Formats:** JPEG, PNG, WebP, GIF and BMP; MP4 and WebM (MOV and MKV depend on the browser). iPhone
  HEIC photos don't show: save them as JPEG (iPhone: Settings > Camera > Formats > Most Compatible).
- Tap a folder to open it, a photo or video to show it. Swipe up / down to scroll the grid.

**Thumbnails** are made by the Home Assistant files (see the README, *Home Assistant files*):

- Opening a folder makes its missing thumbnails, plus a screen-sized copy of each photo. Folders you
  never open are left alone, and your originals are never changed.
- They're kept in `/media/.haven`, take roughly a tenth of the photos' own size, and carry no location
  data. A copy whose original is gone is removed the next time you open the folder.
- To make them all ahead, run the script **Haven: make all media thumbnails** a few times. Each run
  works for 50 seconds and continues where the last one stopped.
- Without these files the browser makes the thumbnails itself: slower, and videos show an icon.

## Wallpapers and online photos

Settings > **Wallpapers**: the six built-in ones, your own pictures from Home Assistant, both, or a new
photo from the internet at each change:

- **Online: seasons and effects:** photos that match the season, the holiday or the weather outside.
- **Online: nature:** landscapes, mountains, forests, lakes and coasts.
- **Online: editors' picks:** Pexels' or Wikimedia Commons' featured photos.

Without a key they come from **Wikimedia Commons**. For **Pexels**, get a free key at
[pexels.com/api](https://www.pexels.com/api/), then either:

- type it under Settings > **Online photos**, or
- paste it into the Home Assistant helper **Haven Pexels key**, which comes with the package. To make
  it yourself: a **Text** helper with the entity ID `input_text.haven_pexels_key`, maximum length
  100, display mode **Password**. A key typed on the fridge wins over this one.

Photos are never saved, and one shows only once it has fully arrived. Settings > **Wallpaper names**
turns names and photo credits on or off. Without internet, Haven shows its own pictures.

## Screen saver

Settings > **Screen saver**: Off, or after 5, 10, 15 or 30 minutes without a touch.

Only the wallpaper, the effects, the clock, the wallpaper name and the small music player stay on
screen. The first touch brings everything back, and does nothing else. It only starts when **Change
wallpaper** isn't *Never*, and never over a panel, a video or a camera.

## Notifications

Any Home Assistant automation can put a card at the top right of the fridge screen: a person in the
garden, the doorbell, the washing machine. It shows on every page, over the screen saver and over
videos. Needs the package (see the README, *Home Assistant files*).

In the automation, use the action **Haven: show a notification**:

```yaml
- action: script.haven_notify
  data:
    title: "Person in the garden"
    camera: camera.garden_camera_fluent
```

| Field | What it does |
|---|---|
| `title`, `message` | The text: one bold line and a smaller one |
| `camera` | Shows this camera's picture, refreshed about every second. Take the low resolution one |
| `duration` | Seconds on screen, 3 to 300 (15 if you leave it out) |
| `id` | A new message with the same ID replaces the card. Different ones stack, two at most |

- Fill in at least a title, a message or a camera.
- To try it, run the script from **Developer Tools > Actions**.
- [haven_notify_camera.yaml](../ha/examples/haven_notify_camera.yaml) is a complete automation for a
  camera that recognises people and animals.
- Settings > **Notifications**: *On*, *Not during films* (videos) or *Off*.
- Cards only show while Haven is open in the browser. One that is still fresh shows when you come
  back; older ones are skipped.

## Seasonal and weather effects

Settings > **Seasonal effects**: *Holidays, seasons and weather* (default), *Holidays and seasons*,
*Weather only* or *Off*. The *Preview* options show any effect right now.

| When | Effect |
|---|---|
| Snow / sleet or hail | Snow / light snow with rain |
| Rain / pouring / thunderstorm | Rain / heavy rain / rain with lightning |
| Fog | Drifting fog |
| Clear night | Stars and the odd shooting star |
| Sunset without heavy cloud | A golden glow |
| 22 Sep to 30 Nov | Autumn leaves |
| 24 to 31 Oct | Halloween |
| 1 Dec to 6 Jan | Christmas snow |
| 31 Dec 23:50 to 1 Jan 00:30 | Fireworks, with a countdown |
| 14 Feb / 17 Mar | Valentine's hearts / St. Patrick's clovers |
| 20 Mar to 15 May | Spring blossoms |
| 4 Jul from 20:00 | Fourth of July fireworks |
| A calendar event with "birthday" in its title | Confetti all day |

When several apply: fireworks, then birthdays, real weather, holidays, seasons, clear-night stars.
Wind from your weather entity blows rain, snow and leaves sideways.

If the fridge's screen struggles, *All + frame rate* shows the frames per second. Fog is the
heaviest. Effects pause on the Cameras page and while a video plays.
