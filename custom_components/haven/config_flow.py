"""Adding Haven (one confirmation), and Configure: what every screen that runs Haven shows."""

from __future__ import annotations

from typing import Any

try:                                   # Home Assistant 2026 moved from voluptuous to probatio
    import probatio as vol
except ImportError:
    import voluptuous as vol

from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.core import callback
from homeassistant.data_entry_flow import section
from homeassistant.helpers import selector

from .const import (CONF_CALENDARS, CONF_HIDE_SETTINGS, CONF_LOOK, CONF_SCREENS, CONF_WIDGETS, DOMAIN,
                    SCREENS, SETTINGS, WIDGET_DOMAINS)


class HavenConfigFlow(ConfigFlow, domain=DOMAIN):
    """Settings > Devices & services > Add integration > Haven."""

    VERSION = 1

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if user_input is None:
            return self.async_show_form(step_id="user")
        return self.async_create_entry(title="Haven", data={})

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        return HavenOptionsFlow()


def _choice(key: str, options: tuple[str, ...], multiple: bool = False) -> selector.SelectSelector:
    return selector.SelectSelector(selector.SelectSelectorConfig(
        options=list(options), multiple=multiple, translation_key=key,
        mode=selector.SelectSelectorMode.LIST if multiple else selector.SelectSelectorMode.DROPDOWN))


class HavenOptionsFlow(OptionsFlow):
    """Settings > Devices & services > Haven > Configure. Left empty, a choice stays on the screen."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if user_input is not None:
            look = {k: v for k, v in (user_input.get(CONF_LOOK) or {}).items() if k in SETTINGS and v in SETTINGS[k]}
            return self.async_create_entry(data={
                CONF_SCREENS: user_input.get(CONF_SCREENS, []),
                CONF_WIDGETS: user_input.get(CONF_WIDGETS, []),
                CONF_CALENDARS: user_input.get(CONF_CALENDARS, []),
                CONF_HIDE_SETTINGS: bool(user_input.get(CONF_HIDE_SETTINGS)),
                CONF_LOOK: look,
            })
        schema = vol.Schema({
            vol.Optional(CONF_SCREENS): _choice(CONF_SCREENS, SCREENS, multiple=True),
            vol.Optional(CONF_WIDGETS): selector.EntitySelector(selector.EntitySelectorConfig(
                filter={"domain": list(WIDGET_DOMAINS)}, multiple=True)),
            vol.Optional(CONF_CALENDARS): selector.EntitySelector(selector.EntitySelectorConfig(
                filter={"domain": "calendar"}, multiple=True)),
            vol.Optional(CONF_HIDE_SETTINGS, default=False): selector.BooleanSelector(),
            vol.Required(CONF_LOOK): section(
                vol.Schema({vol.Optional(k): _choice(k, v) for k, v in SETTINGS.items()}),
                {"collapsed": True},
            ),
        })
        return self.async_show_form(step_id="init", data_schema=self.add_suggested_values_to_schema(schema, self.config_entry.options))
