"""Adding Haven (one confirmation), and Configure: what every screen that runs Haven shows."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.core import callback
from homeassistant.helpers import selector

from .const import CONF_CALENDARS, CONF_SCREENS, CONF_WIDGETS, DOMAIN, SCREENS, WIDGET_DOMAINS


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


class HavenOptionsFlow(OptionsFlow):
    """Settings > Devices & services > Haven > Configure. Left empty, a choice stays on the screen."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if user_input is not None:
            return self.async_create_entry(data={k: user_input.get(k, []) for k in (CONF_SCREENS, CONF_WIDGETS, CONF_CALENDARS)})
        schema = vol.Schema({
            vol.Optional(CONF_SCREENS): selector.SelectSelector(selector.SelectSelectorConfig(
                options=list(SCREENS), multiple=True, mode=selector.SelectSelectorMode.LIST, translation_key=CONF_SCREENS)),
            vol.Optional(CONF_WIDGETS): selector.EntitySelector(selector.EntitySelectorConfig(
                filter={"domain": list(WIDGET_DOMAINS)}, multiple=True)),
            vol.Optional(CONF_CALENDARS): selector.EntitySelector(selector.EntitySelectorConfig(
                filter={"domain": "calendar"}, multiple=True)),
        })
        return self.async_show_form(step_id="init", data_schema=self.add_suggested_values_to_schema(schema, self.config_entry.options))
