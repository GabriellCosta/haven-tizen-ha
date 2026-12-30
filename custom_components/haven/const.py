"""Constants for Haven."""

DOMAIN = "haven"
URL_BASE = "/haven"

CONF_SCREENS = "screens"
CONF_WIDGETS = "widgets"
CONF_CALENDARS = "calendars"

# the design's screens after Home, which is always there and first (PAGE_KEYS in design.js)
SCREENS = ("controls", "weather", "cameras", "music", "energy", "media", "calendar")
# what the design shows as a widget (BUTTON_DOMAINS, SENSOR_DOMAINS and camera in design.js)
WIDGET_DOMAINS = ("light", "switch", "input_boolean", "fan", "scene", "script", "button", "input_button",
                  "sensor", "binary_sensor", "weather", "climate", "camera")
