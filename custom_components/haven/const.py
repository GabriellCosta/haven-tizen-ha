"""Constants for Haven."""

DOMAIN = "haven"
URL_BASE = "/haven"

CONF_SCREENS = "screens"
CONF_WIDGETS = "widgets"
CONF_CALENDARS = "calendars"
CONF_HIDE_SETTINGS = "hide_settings"
CONF_LOOK = "look"          # the section with the screen's own settings

# the design's screens after Home, which is always there and first (PAGE_KEYS in design.js)
SCREENS = ("controls", "weather", "cameras", "music", "energy", "media", "calendar")
# what the design shows as a widget (BUTTON_DOMAINS, SENSOR_DOMAINS and camera in design.js)
WIDGET_DOMAINS = ("light", "switch", "input_boolean", "fan", "scene", "script", "button", "input_button",
                  "sensor", "binary_sensor", "weather", "climate", "camera")

# The settings behind the screen's gear (SETTINGS_DEF in design.js), as text: the page turns
# "true" / "60" back into the type it uses. Labels are in strings.json (selector > <key>).
SETTINGS = {
    "interval": ("30", "60", "300", "1800", "0"),
    "saver": ("0", "5", "10", "15", "30"),
    "source": ("both", "ha", "builtin", "online-season", "online-nature", "online-curated"),
    "motion": ("false", "true"),
    "captions": ("true", "false"),
    "season": ("auto", "holidays", "weather", "off"),
    "clock24": ("true", "false"),
    "wx_style": ("a", "b"),
    "theme": ("dark", "light", "slate", "nightcity", "comic", "woodtype", "switch", "geocities", "auto"),
    "full": ("false", "true"),
    "sen_loc": ("home", "controls"),
    "notify": ("on", "nofilm", "off"),
}
# Home Assistant's keys are lowercase; the page's names for the two that aren't
DESIGN_KEYS = {"wx_style": "wxStyle", "sen_loc": "senLoc"}
