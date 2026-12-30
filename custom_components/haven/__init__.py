"""Haven: the fridge's home screen, served by Home Assistant itself.

Serves the page that ships inside this integration (frontend/, a copy of the repository's app/
made by tools/publish_app.py), so nothing is copied to /config/www by hand:

    /haven/app/         the page (the fridge's bookmark)
    /haven/design/      the design the page checks for updates
    /haven/wallpapers/  /config/www/haven/wallpapers, when the wallpaper script has made it

These are public like /local/: the page holds no data, and the fridge signs in to Home Assistant
(its own login page) before it shows any.

Configure (the options) chooses the screens, widgets and calendars for every screen at once; the
page reads them over its signed-in connection with the haven/config command.
"""

from __future__ import annotations

from pathlib import Path

from aiohttp import web

try:                                   # Home Assistant 2026 moved from voluptuous to probatio
    import probatio as vol
except ImportError:
    import voluptuous as vol

from homeassistant.components import websocket_api

from homeassistant.components.http import HomeAssistantView, StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers.network import NoURLAvailableError, get_url

from .const import CONF_CALENDARS, CONF_HIDE_SETTINGS, CONF_LOOK, CONF_SCREENS, CONF_WIDGETS, DESIGN_KEYS, DOMAIN, URL_BASE

FRONTEND = Path(__file__).parent / "frontend"


class HavenPageView(HomeAssistantView):
    """The page itself: a folder can't be asked for its index.html."""

    url = f"{URL_BASE}/app/"
    extra_urls = [f"{URL_BASE}/", f"{URL_BASE}/app"]       # both lead to the page
    name = "haven:page"
    requires_auth = False

    async def get(self, request: web.Request) -> web.StreamResponse:
        if request.path != self.url:
            raise web.HTTPFound(self.url)
        # never cached: after an update, the next open is the new page
        return web.FileResponse(FRONTEND / "app" / "index.html", headers={"Cache-Control": "no-cache"})


@websocket_api.websocket_command({vol.Required("type"): "haven/config"})
@callback
def ws_config(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict) -> None:
    """What Configure set; an empty choice leaves it to the screen."""
    entries = hass.config_entries.async_entries(DOMAIN)
    opts = entries[0].options if entries else {}
    result = {k: list(opts.get(k) or []) for k in (CONF_SCREENS, CONF_WIDGETS, CONF_CALENDARS)}
    result["settings"] = {DESIGN_KEYS.get(k, k): v for k, v in (opts.get(CONF_LOOK) or {}).items()}
    result[CONF_HIDE_SETTINGS] = bool(opts.get(CONF_HIDE_SETTINGS))
    connection.send_result(msg["id"], result)


def _add_link(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """A "Visit" link to the page on the integration's page (Settings > Devices & services)."""
    try:
        # the address set in Settings > System > Network; a device's link must be a full URL
        url = get_url(hass, allow_cloud=False) + f"{URL_BASE}/app/"
    except NoURLAvailableError:
        url = None
    dr.async_get(hass).async_get_or_create(
        config_entry_id=entry.entry_id,
        identifiers={(DOMAIN, entry.entry_id)},
        name="Haven",
        entry_type=dr.DeviceEntryType.SERVICE,
        configuration_url=url,
    )


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Start serving Haven."""
    _add_link(hass, entry)
    # Home Assistant can't take an HTTP path back, so they're added once per run; a reload of the
    # entry (or removing it and adding it again) finds them in place.
    if hass.data.get(DOMAIN):
        return True
    websocket_api.async_register_command(hass, ws_config)
    hass.http.register_view(HavenPageView())    # before the folders, so /haven/app/ is this view
    paths = [
        StaticPathConfig(f"{URL_BASE}/app", str(FRONTEND / "app"), False),
        StaticPathConfig(f"{URL_BASE}/design", str(FRONTEND / "design"), False),
    ]
    walls = Path(hass.config.path("www", "haven", "wallpapers"))
    if await hass.async_add_executor_job(walls.is_dir):
        paths.append(StaticPathConfig(f"{URL_BASE}/wallpapers", str(walls), False))
    await hass.http.async_register_static_paths(paths)
    hass.data[DOMAIN] = True
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Nothing to stop: the paths go at the next restart."""
    return True
