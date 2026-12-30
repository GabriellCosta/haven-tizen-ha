"""Haven: the fridge's home screen, served by Home Assistant itself.

Serves the page that ships inside this integration (frontend/, a copy of the repository's app/
made by tools/publish_app.py), so nothing is copied to /config/www by hand:

    /haven/app/         the page (the fridge's bookmark)
    /haven/design/      the design the page checks for updates
    /haven/wallpapers/  /config/www/haven/wallpapers, when the wallpaper script has made it

These are public like /local/: the page holds no data, and the fridge signs in to Home Assistant
(its own login page) before it shows any.
"""

from __future__ import annotations

from pathlib import Path

from aiohttp import web

from homeassistant.components.http import HomeAssistantView, StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

from .const import DOMAIN, URL_BASE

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


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Start serving Haven."""
    # Home Assistant can't take an HTTP path back, so they're added once per run; a reload of the
    # entry (or removing it and adding it again) finds them in place.
    if hass.data.get(DOMAIN):
        return True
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
