/* A pretend Home Assistant for previews: replaces the WebSocket to /api/websocket with sample
 * sensors, lights, weather, cameras, energy and photos, so every page can be seen filled in.
 * Only for a computer or fridge preview (tools/preview.py puts it in the page). Never copy it to
 * Home Assistant, and never use it with a real token: it answers everything itself. */
(function () {
    'use strict';
    var RealWS = window.WebSocket;
    // Haven only connects with a token; this one means nothing to a real Home Assistant.
    try {
        if (!window.localStorage.getItem('haven.haToken')) { window.localStorage.setItem('haven.haToken', JSON.stringify('demo-preview')); }
    } catch (e) { /* no storage: the widgets stay empty */ }
    var IMG = '/local/haven/app/img/';     // Haven puts the Home Assistant address in front
    var now = Date.now();

    function st(eid, state, attrs) { return { entity_id: eid, state: String(state), attributes: attrs || {}, last_changed: new Date(now - 3600000).toISOString() }; }
    var STATES = [
        st('weather.home', 'partlycloudy', { friendly_name: 'Home', temperature: 14, humidity: 71, wind_speed: 12, wind_bearing: 240, temperature_unit: '°C', wind_speed_unit: 'km/h', precipitation_unit: 'mm', supported_features: 3 }),
        st('sensor.fridge_temperature', 3, { friendly_name: 'Fridge Temperature', unit_of_measurement: '°C', device_class: 'temperature', state_class: 'measurement' }),
        st('sensor.freezer_temperature', -18, { friendly_name: 'Freezer Temperature', unit_of_measurement: '°C', device_class: 'temperature', state_class: 'measurement' }),
        st('binary_sensor.fridge_door', 'off', { friendly_name: 'Fridge Door', device_class: 'door' }),
        st('sensor.kitchen_temperature', 21.4, { friendly_name: 'Kitchen Temperature', unit_of_measurement: '°C', device_class: 'temperature', state_class: 'measurement' }),
        st('sensor.living_room_temperature', 20.8, { friendly_name: 'Living Room Temperature', unit_of_measurement: '°C', device_class: 'temperature', state_class: 'measurement' }),
        st('sensor.bedroom_temperature', 19.2, { friendly_name: 'Bedroom Temperature', unit_of_measurement: '°C', device_class: 'temperature', state_class: 'measurement' }),
        st('sensor.outdoor_temperature', 13.6, { friendly_name: 'Outdoor Temperature', unit_of_measurement: '°C', device_class: 'temperature', state_class: 'measurement' }),
        st('sensor.kitchen_humidity', 52, { friendly_name: 'Kitchen Humidity', unit_of_measurement: '%', device_class: 'humidity', state_class: 'measurement' }),
        st('sensor.solar_power', 2350, { friendly_name: 'Solar Power', unit_of_measurement: 'W', device_class: 'power', state_class: 'measurement' }),
        st('sensor.solar_energy', 1000.0, { friendly_name: 'Solar Energy', unit_of_measurement: 'kWh', device_class: 'energy', state_class: 'total_increasing' }),
        st('sensor.grid_import', 5000.0, { friendly_name: 'Grid Import', unit_of_measurement: 'kWh', device_class: 'energy', state_class: 'total_increasing' }),
        st('sensor.grid_export', 300.0, { friendly_name: 'Grid Export', unit_of_measurement: 'kWh', device_class: 'energy', state_class: 'total_increasing' }),
        st('light.kitchen', 'on', { friendly_name: 'Kitchen', brightness: 200, supported_color_modes: ['brightness'], color_mode: 'brightness' }),
        st('light.kitchen_island', 'off', { friendly_name: 'Kitchen Island', supported_color_modes: ['brightness'] }),
        st('light.living_room', 'on', { friendly_name: 'Living Room', brightness: 120, supported_color_modes: ['brightness'], color_mode: 'brightness' }),
        st('light.living_room_lamp', 'off', { friendly_name: 'Living Room Lamp', supported_color_modes: ['brightness'] }),
        st('light.bedroom', 'off', { friendly_name: 'Bedroom', supported_color_modes: ['brightness'] }),
        st('light.hallway', 'on', { friendly_name: 'Hallway', brightness: 255, supported_color_modes: ['onoff'], color_mode: 'onoff' }),
        st('light.garden', 'off', { friendly_name: 'Garden', supported_color_modes: ['onoff'] }),
        st('switch.coffee_machine', 'off', { friendly_name: 'Coffee Machine' }),
        st('scene.dinner', 'unknown', { friendly_name: 'Dinner' }),
        st('scene.good_night', 'unknown', { friendly_name: 'Good Night' }),
        st('camera.front_door', 'idle', { friendly_name: 'Front Door', entity_picture: IMG + 'wall-01.jpg', supported_features: 2 }),
        st('camera.garden', 'idle', { friendly_name: 'Garden', entity_picture: IMG + 'wall-03.jpg', supported_features: 2 }),
        st('calendar.family', 'off', { friendly_name: 'Family' }),
        st('calendar.school', 'off', { friendly_name: 'School' })
    ];

    // Calendar events from today: [calendar, day from today, start hour (null: all day), hours or days, title, place]
    var EVENTS = [
        ['family', 0, 8.5, 0.5, 'School run', ''], ['family', 0, 19, 1.5, 'Dinner with Ana and Rui', 'Home'],
        ['school', 1, null, 1, 'Sports day', ''], ['family', 1, 17.25, 1, 'Swimming lesson', 'Municipal pool'],
        ['family', 3, 10, 2, 'Groceries', 'Market'], ['school', 4, null, 3, 'Winter break', ''],
        ['family', 6, 12, 2, 'Lunch at grandma\'s', 'Porto'], ['family', 9, 9, 1, 'Dentist', 'Clinic, 2nd floor']
    ];
    function iso(d) { return new Date(d).toISOString(); }
    function ymd(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
    function calEvents(ids) {
        var out = {}, t0 = new Date(); t0.setHours(0, 0, 0, 0);
        (ids || []).forEach(function (eid) { out[eid] = { events: [] }; });
        EVENTS.forEach(function (e) {
            var eid = 'calendar.' + e[0], day = new Date(t0.getFullYear(), t0.getMonth(), t0.getDate() + e[1]), start, end;
            if (!out[eid]) { return; }
            if (e[2] === null) { start = ymd(day); end = ymd(new Date(day.getFullYear(), day.getMonth(), day.getDate() + e[3])); }
            else { start = iso(day.getTime() + e[2] * 3600000); end = iso(day.getTime() + (e[2] + e[3]) * 3600000); }
            out[eid].events.push({ start: start, end: end, summary: e[4], location: e[5] || undefined });
        });
        return out;
    }
    // Configure in the integration: nothing set, or with ?managed=1 a sample choice
    var MANAGED = /[?&]managed=1(&|$)/.test(window.location.search)
        ? { screens: ['calendar', 'controls'], widgets: ['sensor.fridge_temperature', 'sensor.freezer_temperature', 'light.kitchen', 'scene.dinner'], calendars: ['calendar.family'],
            settings: { theme: 'light', clock24: 'false', interval: '300' }, hide_settings: /[?&]hide=1(&|$)/.test(window.location.search) }
        : { screens: [], widgets: [], calendars: [], settings: {}, hide_settings: false };
    var AREAS = [['kitchen', 'Kitchen'], ['living_room', 'Living Room'], ['bedroom', 'Bedroom'], ['hallway', 'Hallway'], ['garden', 'Garden']];
    var AREA_OF = {
        'sensor.fridge_temperature': 'kitchen', 'sensor.freezer_temperature': 'kitchen', 'binary_sensor.fridge_door': 'kitchen',
        'sensor.kitchen_temperature': 'kitchen', 'sensor.kitchen_humidity': 'kitchen', 'light.kitchen': 'kitchen', 'light.kitchen_island': 'kitchen',
        'switch.coffee_machine': 'kitchen', 'sensor.living_room_temperature': 'living_room', 'light.living_room': 'living_room',
        'light.living_room_lamp': 'living_room', 'sensor.bedroom_temperature': 'bedroom', 'light.bedroom': 'bedroom',
        'light.hallway': 'hallway', 'light.garden': 'garden', 'camera.garden': 'garden', 'sensor.outdoor_temperature': 'garden'
    };

    function forecast(type) {
        var out = [], d = new Date(), i, conds = ['partlycloudy', 'rainy', 'cloudy', 'sunny', 'sunny', 'pouring', 'partlycloudy'];
        d.setMinutes(0, 0, 0);
        if (type === 'hourly') {
            for (i = 0; i < 24; i++) {
                out.push({ datetime: new Date(d.getTime() + i * 3600000).toISOString(), condition: i > 6 && i < 11 ? 'rainy' : 'partlycloudy',
                    temperature: Math.round(14 + 4 * Math.sin((d.getHours() + i - 9) / 24 * 2 * Math.PI)), precipitation: i > 6 && i < 11 ? 1.2 : 0, precipitation_probability: i > 6 && i < 11 ? 70 : 10 });
            }
        } else {
            d.setHours(12);
            for (i = 0; i < 7; i++) {
                out.push({ datetime: new Date(d.getTime() + i * 86400000).toISOString(), condition: conds[i], temperature: 15 + (i % 3) * 2, templow: 8 + (i % 2), precipitation: conds[i] === 'rainy' || conds[i] === 'pouring' ? 4 : 0 });
            }
        }
        return out;
    }

    function stats(ids) {
        var start = new Date(), res = {}, h;
        start.setHours(0, 0, 0, 0);
        var hours = Math.max(1, new Date().getHours());
        ids.forEach(function (id) {
            var rows = [];
            for (h = 0; h < hours; h++) {
                var sun = Math.max(0, Math.sin((h - 6) / 13 * Math.PI));
                var change = id === 'sensor.solar_energy' ? 1.1 * sun : id === 'sensor.grid_export' ? 0.4 * sun : 0.5 - 0.3 * sun;
                rows.push({ start: start.getTime() + h * 3600000, end: start.getTime() + (h + 1) * 3600000, change: Math.round(change * 100) / 100 });
            }
            res[id] = rows;
        });
        return res;
    }

    function media(id) {
        var root = !id || id === 'media-source://media_source' || /\/local\/?$/.test(id) || id === 'media-source://media_source/local/.';
        var pics = [1, 2, 3, 4, 5, 6].map(function (n) {
            return { title: 'Photo ' + n + '.jpg', media_class: 'image', media_content_type: 'image/jpeg', media_content_id: 'media-source://media_source/local/Photos/wall-0' + n + '.jpg', can_play: true, can_expand: false, thumbnail: null };
        });
        if (root) {
            return { title: 'My media', media_class: 'directory', media_content_id: id, can_expand: true, children: [
                { title: 'Photos', media_class: 'directory', media_content_type: '', media_content_id: 'media-source://media_source/local/Photos', can_expand: true, can_play: false, thumbnail: null },
                { title: 'Music', media_class: 'directory', media_content_type: '', media_content_id: 'media-source://media_source/local/Music', can_expand: true, can_play: false, thumbnail: null }
            ].concat(pics.slice(0, 2)) };
        }
        if (/\/Music$/.test(id)) {
            var songs = ['Morning Light', 'Kitchen Radio', 'Slow Sunday', 'Coffee Break', 'Rainy Window', 'Late Dinner', 'Night Drive', 'Old Friends'];
            return { title: 'Music', media_class: 'directory', media_content_id: id, can_expand: true, children: songs.map(function (t, i) {
                return { title: (i + 1 < 10 ? '0' : '') + (i + 1) + ' ' + t + '.mp3', media_class: 'music', media_content_type: 'audio/mpeg',
                    media_content_id: id + '/' + encodeURIComponent(t) + '.mp3', can_play: true, can_expand: false, thumbnail: null };
            }) };
        }
        return { title: 'Photos', media_class: 'directory', media_content_id: id, can_expand: true, children: pics };
    }

    function FakeWS(url) {
        var self = this;
        this.url = url;
        this.readyState = 0;
        this.subs = {};
        setTimeout(function () {
            self.readyState = 1;
            if (self.onopen) { self.onopen({}); }
            self._emit({ type: 'auth_required', ha_version: '2026.12.0' });
        }, 30);
    }
    FakeWS.prototype._emit = function (msg) {
        var self = this;
        setTimeout(function () { if (self.readyState === 1 && self.onmessage) { self.onmessage({ data: JSON.stringify(msg) }); } }, 15);
    };
    FakeWS.prototype._result = function (id, result) { this._emit({ id: id, type: 'result', success: true, result: result }); };
    FakeWS.prototype.close = function () {
        var self = this;
        if (this.readyState > 1) { return; }
        this.readyState = 3;
        setTimeout(function () { if (self.onclose) { self.onclose({}); } }, 0);
    };
    FakeWS.prototype.send = function (text) {
        var m = JSON.parse(text), self = this, t = m.type;
        if (t === 'auth') { this._emit({ type: 'auth_ok', ha_version: '2026.12.0' }); return; }
        if (t === 'get_states') { this._result(m.id, STATES); return; }
        if (t === 'get_config') { this._result(m.id, { state: 'RUNNING', unit_system: { temperature: '°C' }, location_name: 'Home', time_zone: 'Europe/Lisbon' }); return; }
        if (t === 'config/area_registry/list') { this._result(m.id, AREAS.map(function (a) { return { area_id: a[0], name: a[1] }; })); return; }
        if (t === 'config/device_registry/list') { this._result(m.id, []); return; }
        if (t === 'config/entity_registry/list') {
            this._result(m.id, STATES.map(function (s) { return { entity_id: s.entity_id, area_id: AREA_OF[s.entity_id] || null, device_id: null }; }));
            return;
        }
        if (t === 'energy/get_prefs') {
            this._result(m.id, { energy_sources: [
                { type: 'grid', flow_from: [{ stat_energy_from: 'sensor.grid_import' }], flow_to: [{ stat_energy_to: 'sensor.grid_export' }] },
                { type: 'solar', stat_energy_from: 'sensor.solar_energy', stat_rate: 'sensor.solar_power' }
            ], device_consumption: [] });
            return;
        }
        if (t === 'recorder/get_statistics_metadata') {
            this._result(m.id, (m.statistic_ids || []).map(function (id) { return { statistic_id: id, statistics_unit_of_measurement: 'kWh' }; }));
            return;
        }
        if (t === 'recorder/statistics_during_period') { this._result(m.id, stats(m.statistic_ids || [])); return; }
        if (t === 'subscribe_entities') {
            var want = m.entity_ids, a = {};
            STATES.forEach(function (s) { if (!want || want.indexOf(s.entity_id) >= 0) { a[s.entity_id] = { s: s.state, a: s.attributes }; } });
            this.subs[m.id] = 'entities';
            this._result(m.id, null);
            this._emit({ id: m.id, type: 'event', event: { a: a } });
            return;
        }
        if (t === 'weather/subscribe_forecast') {
            this._result(m.id, null);
            this._emit({ id: m.id, type: 'event', event: { type: m.forecast_type, forecast: forecast(m.forecast_type) } });
            return;
        }
        if (t === 'haven/config') { this._result(m.id, MANAGED); return; }
        if (t === 'call_service' && m.domain === 'calendar' && m.service === 'get_events') {
            var cids = m.target && m.target.entity_id;
            this._result(m.id, { context: { id: 'demo' }, response: calEvents(cids instanceof Array ? cids : [cids]) });
            return;
        }
        if (t === 'call_service') {
            var eid = (m.target && m.target.entity_id) || (m.service_data && m.service_data.entity_id);
            eid = eid instanceof Array ? eid[0] : eid;
            var s = STATES.filter(function (x) { return x.entity_id === eid; })[0];
            this._result(m.id, { context: { id: 'demo' } });
            if (s) {
                if (/^(light|switch)\./.test(eid)) {
                    s.state = m.service === 'turn_on' ? 'on' : m.service === 'turn_off' ? 'off' : (s.state === 'on' ? 'off' : 'on');
                    if (m.service_data && m.service_data.brightness_pct) { s.attributes.brightness = Math.round(m.service_data.brightness_pct * 2.55); s.state = 'on'; }
                } else {
                    s.state = new Date().toISOString();
                }
                for (var sid in this.subs) {
                    if (this.subs.hasOwnProperty(sid)) {
                        var c = {};
                        c[eid] = { '+': { s: s.state, a: s.attributes } };
                        this._emit({ id: Number(sid), type: 'event', event: { c: c } });
                    }
                }
            }
            return;
        }
        if (t === 'media_source/browse_media') { this._result(m.id, media(m.media_content_id)); return; }
        if (t === 'media_source/resolve_media') {
            var file = /wall-\d+\.jpg$/.exec(m.media_content_id || '');
            this._result(m.id, { url: IMG + (file ? file[0] : 'wall-01.jpg'), mime_type: 'image/jpeg' });
            return;
        }
        if (t === 'camera/stream') { this._emit({ id: m.id, type: 'result', success: false, error: { code: 'demo', message: 'no live video in the preview' } }); return; }
        if (t === 'unsubscribe_events') { delete this.subs[m.subscription]; this._result(m.id, null); return; }
        // anything else: an empty answer
        this._result(m.id, null);
    };

    window.WebSocket = function (url, protocols) {
        if (/\/api\/websocket$/.test(url)) { return new FakeWS(url); }
        return protocols ? new RealWS(url, protocols) : new RealWS(url);
    };
    window.WebSocket.prototype = RealWS.prototype;
    window.WebSocket.OPEN = 1;
    window.WebSocket.CLOSED = 3;
}());
