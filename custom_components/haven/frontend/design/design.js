/* Haven design: everything you see. This file (and style.css next to it) can be edited
 * on Home Assistant at /config/www/haven/design/ and the screen picks the change up by itself.
 *
 * Rules for this file:
 *  - Plain ES5 (the screen runs an old Chromium): no arrow functions, let/const, classes, `?.`.
 *  - Use window.Haven for storage, the design update check and Home Assistant's address.
 *  - Call Haven.ready() once the screen is drawn, or the shell rolls the change back.
 *  - Never display or log Haven.ha().token.
 */
(function () {
    'use strict';

    var H = window.Haven;

    // Icons drawn in the page: the toolbar's gear, Controls tiles, camera notifications.
    var GLYPHS = {
        play: '<svg class="glyph" viewBox="0 0 100 100"><path d="M38 28 L74 50 L38 72 Z" fill="currentColor" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/></svg>',
        globe: '<svg class="glyph" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="5"><circle cx="50" cy="50" r="30"/><ellipse cx="50" cy="50" rx="13" ry="30"/><path d="M20 50 H80 M25 35 H75 M25 65 H75"/></svg>',
        gear: '<svg class="glyph" viewBox="0 0 100 100"><path fill="currentColor" fill-rule="evenodd" stroke="currentColor" stroke-width="3" stroke-linejoin="round" d="M43.7 23.7 L44.4 14.4 L55.6 14.4 L56.3 23.7 L64.1 27.0 L71.2 20.9 L79.1 28.8 L73.0 35.9 L76.3 43.7 L85.6 44.4 L85.6 55.6 L76.3 56.3 L73.0 64.1 L79.1 71.2 L71.2 79.1 L64.1 73.0 L56.3 76.3 L55.6 85.6 L44.4 85.6 L43.7 76.3 L35.9 73.0 L28.8 79.1 L20.9 71.2 L27.0 64.1 L23.7 56.3 L14.4 55.6 L14.4 44.4 L23.7 43.7 L27.0 35.9 L20.9 28.8 L28.8 20.9 L35.9 27.0 Z M39 50 A11 11 0 1 0 61 50 A11 11 0 1 0 39 50 Z"/></svg>',
        bulb: '<svg class="glyph" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M50 16 C34 16 24 28 24 41 C24 51 30 57 35 62 C38 65 39 68 39 72 H61 C61 68 62 65 65 62 C70 57 76 51 76 41 C76 28 66 16 50 16 Z"/><path d="M40 81 H60 M43 89 H57"/></svg>',
        power: '<svg class="glyph" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"><path d="M50 16 V48"/><path d="M33 27 A30 30 0 1 0 67 27"/></svg>',
        camera: '<svg class="glyph" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round"><rect x="12" y="30" width="54" height="40" rx="9"/><path d="M66 45 L88 33 V67 L66 55 Z"/></svg>',
        fan: '<svg class="glyph" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="7" stroke-linejoin="round"><circle cx="50" cy="50" r="7"/><path d="M50 43 C46 26 52 16 62 18 C70 20 66 36 50 43 Z M57 50 C74 46 84 52 82 62 C80 70 64 66 57 50 Z M50 57 C54 74 48 84 38 82 C30 80 34 64 50 57 Z M43 50 C26 54 16 48 18 38 C20 30 36 34 43 50 Z"/></svg>',
        plus: '<svg class="glyph" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"><path d="M50 24 V76 M24 50 H76"/></svg>',
        // scenes, scripts and buttons on Controls (see RUN_DOMAINS)
        palette: '<svg class="glyph" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round"><path d="M50 16 C29 16 15 31 15 50 C15 69 29 84 47 84 C54 84 57 79 55 73 C53 67 56 62 63 62 H71 C80 62 85 55 85 46 C85 28 70 16 50 16 Z"/><circle cx="33" cy="47" r="5" fill="currentColor" stroke="none"/><circle cx="44" cy="31" r="5" fill="currentColor" stroke="none"/><circle cx="62" cy="31" r="5" fill="currentColor" stroke="none"/><circle cx="72" cy="46" r="5" fill="currentColor" stroke="none"/></svg>',
        script: '<svg class="glyph" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><rect x="22" y="16" width="56" height="68" rx="9"/><path d="M36 36 H64 M36 50 H64 M36 64 H52"/></svg>',
        press: '<svg class="glyph" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="6"><circle cx="50" cy="50" r="32"/><circle cx="50" cy="50" r="15" fill="currentColor" stroke="none"/></svg>'
    };

    var KEY = {
        // Touch is turned into these (see "touch"); a keyboard works too, for trying it on a computer.
        LEFT: 37, UP: 38, RIGHT: 39, DOWN: 40, ENTER: 13, ESC: 27, BACKSPACE: 8,
        Y: 89, B: 66, PAGE_UP: 33, PAGE_DOWN: 34, SPACE: 32
    };

    var MAX_SENSORS = 30, MAX_BUTTONS = 48, MAX_CAMERAS = 9;

    // ------------------------------------------------------------------ themes
    //
    // A theme is the dark/light palette in style.css (its --var block) plus the variables it
    // overrides here. Settings > Theme picks one; 'auto' is Default by night, Light by day.
    // To make a theme: copy an entry, change the id and label, list only the variables it changes.
    // dark: true keeps the white-on-dark icon colours in style.css, false is a light palette.
    var THEMES = [
        { id: 'dark', label: 'Default', dark: true, vars: {} },
        { id: 'light', label: 'Light', dark: false, vars: {} },
        { id: 'slate', label: 'Slate', dark: true, vars: {
            '--fg': '#eaf0f4', '--fg-dim': 'rgba(234, 240, 244, 0.62)',
            '--card-bg': 'rgba(30, 38, 44, 0.6)', '--card-border': 'rgba(255, 255, 255, 0.13)',
            '--tile-bg': 'rgba(255, 255, 255, 0.13)', '--tile-border': 'rgba(255, 255, 255, 0.2)',
            '--focus-bg': '#eaf0f4', '--focus-fg': '#0f171c',
            '--panel-bg': '#141b20', '--panel-fg': '#eaf0f4', '--panel-dim': 'rgba(234, 240, 244, 0.55)',
            '--panel-soft': 'rgba(255, 255, 255, 0.06)', '--panel-hover': 'rgba(255, 255, 255, 0.12)',
            '--panel-border': 'rgba(255, 255, 255, 0.1)',
            '--toast-bg': 'rgba(18, 24, 29, 0.94)', '--toast-fg': '#eaf0f4',
            '--chip-bg': 'rgba(30, 38, 44, 0.6)', '--chip-fg': '#eaf0f4',
            '--chip-on-bg': '#8fe3d0', '--chip-on-fg': '#052621',
            '--veil': 'rgba(6, 12, 14, 0.6)', '--icon-bg': 'rgba(255, 255, 255, 0.12)',
            '--ok': '#8fe3b0', '--music': '#8fe3d0',
            '--wx': '#7fcfe0', '--wx-focus': '#2b7f96', '--bar': '#8fe3d0'
        } },
        // Night City: the palette of the MIT "Blade Runner" Obsidian theme by DuckTapeKiller.
        { id: 'nightcity', label: 'Night City', dark: true, vars: {
            '--r': '0',                        // machined, straight corners
            '--font': '"Haven Tomorrow", "SamsungOne", sans-serif',
            '--fg': '#eef4fb', '--fg-dim': 'rgba(200, 211, 226, 0.7)',
            '--card-bg': 'rgba(11, 15, 24, 0.62)', '--card-border': 'rgba(94, 220, 240, 0.18)',
            '--tile-bg': 'rgba(21, 28, 40, 0.62)', '--tile-border': 'rgba(94, 220, 240, 0.22)',
            '--focus-bg': '#22e0f5', '--focus-fg': '#04060b',
            '--panel-bg': '#0b0f18', '--panel-fg': '#c8d3e2', '--panel-dim': '#94a1b5',
            '--panel-soft': 'rgba(21, 28, 40, 0.7)', '--panel-hover': '#151c28', '--panel-border': '#1e2735',
            '--toast-bg': 'rgba(11, 15, 24, 0.95)', '--toast-fg': '#eef4fb',
            '--chip-bg': 'rgba(11, 15, 24, 0.62)', '--chip-fg': '#c8d3e2',
            '--chip-on-bg': '#22e0f5', '--chip-on-fg': '#04060b',
            '--overlay': 'rgba(2, 4, 8, 0.72)', '--veil': 'rgba(4, 6, 11, 0.6)',
            '--icon-bg': 'rgba(200, 234, 245, 0.12)',
            '--ok': '#6ef7a0', '--music': '#ffb13d',
            '--wx': '#22e0f5', '--wx-focus': '#0a7183', '--bar': '#ff4fa3'
        } },
        // Comic Book: the printed page — cream stock, ink outlines, primary colours and
        // halftone screens. style.css draws the heavy lines and hard shadows under #stage.cb.
        { id: 'comic', label: 'Comic Book', dark: false, chrome: 'cb', vars: {
            '--r': '0',
            '--fg': '#101014', '--fg-dim': 'rgba(16, 16, 20, 0.66)',
            // the paper fades are kept light so they veil neither the wallpaper nor the dock
            // labels; a crisp paper halo on the text does the legibility work instead
            '--shade-top': 'rgba(255, 248, 230, 0.46)', '--shade-bottom': 'rgba(255, 248, 230, 0.52)',
            '--text-shadow': '0 2px 0 rgba(255, 248, 230, 0.9), 0 0 10px rgba(255, 248, 230, 0.85)',
            '--card-bg': 'rgba(255, 248, 230, 0.93)', '--card-border': '#101014',
            '--tile-bg': 'rgba(255, 248, 230, 0.94)', '--tile-border': '#101014', '--tile-fg': '#101014',
            '--focus-bg': '#ffd400', '--focus-fg': '#101014',
            '--panel-bg': '#fff8e6', '--panel-fg': '#101014', '--panel-dim': '#6b6470',
            '--panel-soft': '#f3e7c6', '--panel-hover': '#ffe9a8', '--panel-border': '#101014',
            '--toast-bg': '#e23636', '--toast-fg': '#ffffff',
            '--chip-bg': 'rgba(255, 248, 230, 0.93)', '--chip-fg': '#101014',
            '--chip-on-bg': '#1450a3', '--chip-on-fg': '#ffffff',
            '--overlay': 'rgba(10, 10, 16, 0.6)', '--veil': 'rgba(255, 248, 230, 0.6)',
            '--icon-bg': '#f3e7c6',
            '--ok': '#1a7f37', '--music': '#e23636',
            '--wx': '#1450a3', '--wx-focus': '#e23636', '--bar': '#e23636'
        } },
        // Woodtype: the palette of the MIT "Woodtype" Obsidian theme by abdallahaladl.
        // Cream paper turned ink-dark for a screen: heavy white lines, hard offset shadows
        // (style.css draws those under #stage.wt), squared corners and DM Sans.
        { id: 'woodtype', label: 'Woodtype', dark: true, chrome: 'wt', vars: {
            '--r': '0',
            '--font': '"Haven Woodtype", "SamsungOne", sans-serif',
            '--fg': '#ffffff', '--fg-dim': 'rgba(255, 255, 255, 0.66)',
            '--text-shadow': '2px 2px 0 rgba(0, 0, 0, 0.6)',
            '--card-bg': 'rgba(17, 17, 17, 0.82)', '--card-border': '#ffffff',
            '--tile-bg': 'rgba(26, 26, 26, 0.85)', '--tile-border': '#ffffff', '--tile-fg': '#ffffff',
            '--focus-bg': '#5294ff', '--focus-fg': '#000000',
            '--panel-bg': '#111111', '--panel-fg': '#ffffff', '--panel-dim': '#b9b9b9',
            '--panel-soft': '#232323', '--panel-hover': '#2f2f2f', '--panel-border': '#ffffff',
            '--toast-bg': '#facc00', '--toast-fg': '#000000',
            '--chip-bg': 'rgba(26, 26, 26, 0.85)', '--chip-fg': '#e8e8e8',
            '--chip-on-bg': '#facc00', '--chip-on-fg': '#000000',
            '--overlay': 'rgba(0, 0, 0, 0.74)', '--veil': 'rgba(0, 0, 0, 0.55)',
            '--icon-bg': '#232323',
            '--ok': '#05e17a', '--music': '#ff4d50',
            '--wx': '#facc00', '--wx-focus': '#7a5c00', '--bar': '#facc00'
        } },
        // Switch: the Horizon OS home screen — grey system background, white tiles with
        // hairline edges and soft shadows, cyan focus. style.css draws those under #stage.sw.
        { id: 'switch', label: 'Switch', dark: false, chrome: 'sw', vars: {
            '--r': '0.42',
            '--fg': '#2b2b2b', '--fg-dim': 'rgba(43, 43, 43, 0.66)',
            '--shade-top': 'rgba(238, 238, 238, 0.82)', '--shade-bottom': 'rgba(238, 238, 238, 0.86)',
            '--text-shadow': '0 1px 3px rgba(255, 255, 255, 0.9)',
            '--card-bg': 'rgba(255, 255, 255, 0.95)', '--card-border': '#dcdcdc',
            '--tile-bg': 'rgba(255, 255, 255, 0.96)', '--tile-border': '#dcdcdc', '--tile-fg': '#2b2b2b',
            '--focus-bg': '#ffffff', '--focus-fg': '#2b2b2b',
            '--panel-bg': '#fafafa', '--panel-fg': '#2b2b2b', '--panel-dim': '#6f6f6f',
            '--panel-soft': '#efefef', '--panel-hover': '#e3e3e3', '--panel-border': '#dcdcdc',
            '--toast-bg': '#2b2b2b', '--toast-fg': '#ffffff',
            '--chip-bg': 'rgba(255, 255, 255, 0.95)', '--chip-fg': '#2b2b2b',
            '--chip-on-bg': '#0ab9e6', '--chip-on-fg': '#ffffff',
            '--overlay': 'rgba(90, 90, 90, 0.5)', '--veil': 'rgba(235, 235, 235, 0.6)',
            '--icon-bg': '#efefef',
            '--ok': '#12b36b', '--music': '#e60012',
            '--wx': '#0ab9e6', '--wx-focus': '#067a97', '--bar': '#e60012'
        } },
        // Geocities 98: the MIT Obsidian theme by b1rdmania — midnight starfield navy, neon
        // magenta frames, cyan and yellow text, Comic Neue. style.css draws the glow under #stage.gc.
        { id: 'geocities', label: 'Geocities 98', dark: true, chrome: 'gc', vars: {
            '--r': '0',
            '--font': '"Haven Geocities", "SamsungOne", cursive',
            '--fg': '#eafcff', '--fg-dim': 'rgba(234, 252, 255, 0.8)',
            '--shade-top': 'rgba(0, 0, 34, 0.62)', '--shade-bottom': 'rgba(0, 0, 34, 0.7)',
            '--text-shadow': '0 0 4px rgba(0, 0, 34, 0.95), 0 0 10px rgba(0, 0, 34, 0.8)',
            '--card-bg': 'rgba(0, 0, 58, 0.9)', '--card-border': '#ff00ff',
            '--tile-bg': 'rgba(0, 0, 58, 0.9)', '--tile-border': '#ff00ff', '--tile-fg': '#ffff33',
            '--focus-bg': '#ffff00', '--focus-fg': '#000022',
            '--panel-bg': '#00003a', '--panel-fg': '#eafcff', '--panel-dim': '#66ccff',
            '--panel-soft': '#10004a', '--panel-hover': '#3a0080', '--panel-border': '#ff00ff',
            '--toast-bg': '#ff00ff', '--toast-fg': '#000022',
            '--chip-bg': 'rgba(0, 0, 58, 0.9)', '--chip-fg': '#00ffff',
            '--chip-on-bg': '#ff00ff', '--chip-on-fg': '#15002e',
            '--overlay': 'rgba(0, 0, 34, 0.82)', '--veil': 'rgba(0, 0, 34, 0.6)',
            '--icon-bg': '#10004a',
            '--ok': '#00ff66', '--music': '#ff3366',
            '--wx': '#00ffff', '--wx-focus': '#ffff33', '--bar': '#ff00ff'
        } }
    ];

    // Every theme above, plus the sun-driven automatic one, for the Theme setting.
    function themeOptions() {
        var out = [];
        each(THEMES, function (t) { out.push([t.id, t.label]); });
        out.push(['auto', 'Auto (Default by night, Light by day)']);
        return out;
    }

    function themeById(id) {
        for (var i = 0; i < THEMES.length; i++) { if (THEMES[i].id === id) { return THEMES[i]; } }
        return THEMES[0];                    // a theme that left the list falls back to the default
    }

    // ------------------------------------------------------------------ settings

    var SETTINGS_DEF = [
        { sec: 'Wallpaper', key: 'interval', label: 'Change wallpaper',
          options: [[30, 'Every 30 seconds'], [60, 'Every minute'], [300, 'Every 5 minutes'], [1800, 'Every 30 minutes'], [0, 'Never']] },
        { key: 'saver', label: 'Screen saver',
          options: [[0, 'Off'], [5, 'After 5 minutes'], [10, 'After 10 minutes'], [15, 'After 15 minutes'], [30, 'After 30 minutes']] },
        { key: 'source', label: 'Wallpapers',
          options: [['both', 'Built-in + Home Assistant'], ['ha', 'Home Assistant'], ['builtin', 'Built-in'],
                    ['online-season', 'Online: seasons and effects'], ['online-nature', 'Online: nature'], ['online-curated', 'Online: editors\' picks']] },
        { key: 'motion', label: 'Slow wallpaper motion', options: [[false, 'Off (fastest)'], [true, 'On']] },
        { key: 'captions', label: 'Wallpaper names', options: [[true, 'Show'], [false, 'Hide']] },
        { key: 'season', label: 'Seasonal effects', options: [] },     // filled in by fxOptions()
        { sec: 'Clock and weather', key: 'clock24', label: 'Clock', options: [[true, '24-hour'], [false, '12-hour']] },
        { key: 'wxStyle', label: 'Weather style', options: [['a', 'Today and week'], ['b', 'Next 24 hours and week']] },
        { sec: 'Look', key: 'theme', label: 'Theme', options: [] },     // filled in by themeOptions()
        { key: 'full', label: 'Full screen', options: [[false, 'Off'], [true, 'On (from the first tap)']] },
        { sec: 'Screens', key: '_screens', label: 'Screens', action: 'screens' },
        { key: '_widgets', label: 'Home Assistant widgets', action: 'widgets' },
        { key: 'senLoc', label: 'Sensors location', options: [['home', 'Home'], ['controls', 'Controls']] },
        { sec: 'Services', key: 'musDir', label: 'Music folder', options: [] },            // filled in by musDirOptions()
        { key: '_address', label: 'Home Assistant address', action: 'address' },
        { key: '_signin', label: 'Home Assistant sign-in', action: 'signin' },
        { key: '_pexels', label: 'Online photos', action: 'pexels' },
        { key: 'notify', label: 'Notifications', options: [['on', 'On'], ['nofilm', 'Not during films'], ['off', 'Off']] },
        { sec: 'System', key: '_update', label: 'Check for design update', action: 'update' },
        { key: '_diag', label: 'Status', action: 'diag' }
    ];

    // widgets: entity IDs in display order; null = never chosen, so suggestions get picked.
    var DEFAULTS = { interval: 60, saver: 0, source: 'both', motion: false, season: 'auto', wxStyle: 'a', theme: 'dark', clock24: true,
        captions: true, widgets: null, screens: null, screensOff: null, full: false,
        musDir: '', musDirName: '', musShuffle: false, musRepeat: 'all', senLoc: 'home', medSecs: 5, medShuffle: false, medVideos: false, medMusic: false, notify: 'on' };
    var cfg = {};
    (function () {
        for (var k in DEFAULTS) { if (DEFAULTS.hasOwnProperty(k)) { cfg[k] = H.get(k, DEFAULTS[k]); } }
        // Music arrives switched off, once; after that Settings > Screens decides
        if (!H.get('musIntro', false)) {
            var off = (cfg.screensOff || []).slice(0);
            if (off.indexOf('music') < 0) { off.push('music'); }
            cfg.screensOff = off;
            H.set('screensOff', off);
            H.set('musIntro', true);
        }
        // Media too: Settings > Screens turns it on
        if (!H.get('medIntro', false)) {
            var off2 = (cfg.screensOff || []).slice(0);
            if (off2.indexOf('media') < 0) { off2.push('media'); }
            cfg.screensOff = off2;
            H.set('screensOff', off2);
            H.set('medIntro', true);
        }
    }());

    function save(key) { H.set(key, cfg[key]); }

    // ------------------------------------------------------------------ helpers

    function $(id) { return document.getElementById(id); }
    function each(list, fn) { for (var i = 0; i < list.length; i++) { fn(list[i], i); } }
    function keys(obj) { var out = [], k; for (k in obj) { if (obj.hasOwnProperty(k)) { out.push(k); } } return out; }
    function pad(n) { return n < 10 ? '0' + n : '' + n; }
    function setFocused(el, on) { el.className = el.className.replace(/\s*focused/g, '') + (on ? ' focused' : ''); }
    function cap(s) { s = String(s); return s.charAt(0).toUpperCase() + s.slice(1); }
    function esc(s) {
        return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    var toastTimer = null;
    function toast(msg, ms) {
        var el = $('toast');
        el.textContent = msg;
        el.className = 'show';
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { el.className = ''; }, ms || 2600);
    }

    // ------------------------------------------------------------------ markup

    function build() {
        $('stage').innerHTML =
            '<div id="bg"><div class="wall" id="wallA"></div><div class="wall" id="wallB"></div></div>' +
            '<div id="shade"></div>' +
            '<div id="fxTint"></div>' +
            '<div id="fx"></div><style id="fxStyle"></style>' +
            '<div id="veil"></div>' +
            '<div id="pages">' +
                '<section class="page" id="pageHome">' +
                    '<section id="senBox" hidden><div id="sensors"></div></section>' +
                    '<div id="caption"></div>' +
                '</section>' +
                '<section class="page" id="pageControls">' +
                    '<section id="ctlArea"><div id="ctlTrack"></div></section>' +
                '</section>' +
                '<section class="page" id="pageWeather"><section id="wxArea"></section></section>' +     // pages in id order (P_HOME .. P_MED); where each sits on screen comes from ORDER
                '<section class="page" id="pageCameras"><section id="camArea"></section></section>' +
                '<section class="page" id="pageMusic"><section id="musArea"></section></section>' +
                '<section class="page" id="pageEnergy"><section id="enArea"></section></section>' +
                '<section class="page" id="pageMedia"><section id="medArea"></section></section>' +
                '<section class="page" id="pageCalendar"><section id="calArea"></section></section>' +
            '</div>' +
            '<div id="tabs"></div>' +
            '<div id="saverCap"></div>' +
            '<header id="clock"><div id="time">--:--</div><div id="date"></div></header>' +
            '<div id="haStatus"></div>' +
            '<div id="musMini" hidden><span class="eq"><i></i><i></i><i></i></span><span id="musMiniText"></span><b class="mb"><i id="musMiniFill"></i></b></div>' +
            '<audio id="musAudio"></audio>' +
            '<div id="edgeL" class="edge l"></div><div id="edgeR" class="edge r"></div>' +
            '<div id="dots"></div>' +
            '<section id="player" hidden>' +
                '<img id="camSnap" alt="">' +
                '<video id="camVideo" hidden></video>' +
                '<div id="camBar"><span id="camLive" hidden></span><span id="camName"></span></div>' +
                '<div id="camStatus"></div>' +
                '<div id="camHint"></div>' +
            '</section>' +
            '<section id="medView" hidden>' +
                '<img class="mvimg" id="medA" alt=""><img class="mvimg" id="medB" alt="">' +
                '<div id="medCard"></div><div id="medSpin"></div>' +
                '<div id="medInfo"><div id="medName"></div><div id="medMeta"></div><div id="medHint"></div></div>' +
            '</section>' +
            '<section id="vid" hidden>' +
                '<video id="vidVideo" hidden></video>' +
                '<div id="vidSub"></div><div id="vidCenter"></div><div id="vidMsg"></div>' +
                '<div id="vidOsd">' +
                    '<div class="vtop"><div><h2 id="vidTitle"></h2><div id="vidMeta"></div></div><div id="vidClock"></div></div>' +
                    '<div class="vbot">' +
                        '<div class="vbar"><div id="vidFill"></div><div id="vidMarks"></div><div id="vidThumb"><span id="vidTip"></span></div></div>' +
                        '<div class="vtimes"><span id="vidPos"></span><span id="vidDur"></span></div>' +
                        '<div class="vrow"><span id="vidTracks"></span>' +
                            '<span>Tap to pause  ·  Swipe for 10 s back or forward  ·  ✕ to stop</span></div>' +
                    '</div>' +
                '</div>' +
            '</section>' +
            '<section id="settings" class="overlay" hidden><div class="panel">' +
                '<h2>Haven settings</h2><div id="settingsRows"></div>' +
                '<p class="hint">Tap a setting to change it &middot; &#10005; to close</p></div></section>' +
            '<section id="picker" class="overlay" hidden><div class="panel wide">' +
                '<h2>Home Assistant widgets</h2><p id="pickCount" class="hint left"></p><ul id="pickList" class="picklist"></ul>' +
                '<p class="hint" id="pickHint"></p></div></section>' +
            '<section id="screens" class="overlay" hidden><div class="panel">' +
                '<h2>Screens</h2><p class="hint left">The screens you slide between, in this order. Haven opens on the first one.</p>' +
                '<ul id="scrList" class="picklist"></ul><p id="scrHint" class="hint"></p></div></section>' +
            '<section id="editor" class="overlay" hidden><div class="panel">' +
                '<h2 id="editTitle">Home Assistant address</h2>' +
                '<p class="hint left" id="editHint">The IP is enough, for example 192.168.1.10. Haven adds :8123/local/haven/ itself.</p>' +
                '<input id="addr" type="text" autocomplete="off" spellcheck="false">' +
                '<p class="hint">Done on the keyboard to save &middot; &#10005; to cancel</p></div></section>' +
            '<section id="diag" class="overlay" hidden><div class="panel wide">' +
                '<h2>Status</h2><div id="diagStatus"></div>' +
                '<p class="hint">&#10005; or tap outside to close</p></div></section>' +
            '<div id="toast"></div>' +
            '<div id="notes"></div>' +
            '<div id="fps"></div>' +
            '<div id="countdown"></div>';
    }

    // ------------------------------------------------------------------ theme

    function themeNow() {
        if (cfg.theme !== 'auto') { return themeById(cfg.theme); }
        var sun = ha.states['sun.sun'], dark;
        if (sun && (sun.state === 'below_horizon' || sun.state === 'above_horizon')) {
            dark = sun.state === 'below_horizon';
        } else {
            var h = new Date().getHours();
            dark = h < 7 || h >= 19;
        }
        return themeById(dark ? 'dark' : 'light');
    }

    var appliedTheme = '', appliedVars = [];
    function applyTheme() {
        var t = themeNow(), stage = $('stage'), k;
        var want = 'theme-' + (t.dark ? 'dark' : 'light') + (t.chrome ? ' ' + t.chrome : '');
        if (stage.className !== want) { stage.className = want; }
        if (appliedTheme === t.id) { return; }        // set the palette only when the theme changes
        appliedTheme = t.id;
        each(appliedVars, function (n) { stage.style.removeProperty(n); });
        appliedVars = [];
        for (k in t.vars) {
            if (t.vars.hasOwnProperty(k)) { stage.style.setProperty(k, t.vars[k]); appliedVars.push(k); }
        }
    }

    // ------------------------------------------------------------------ clock

    var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
        'August', 'September', 'October', 'November', 'December'];
    var clockTimer = null;

    var clockDay = '';
    function tickClock() {
        var d = new Date(), h = d.getHours();
        if (clockDay && clockDay !== d.toDateString()) { renderWidgets(); }    // "Activated 23:40" becomes a date
        clockDay = d.toDateString();
        $('time').textContent = cfg.clock24 ? pad(h) + ':' + pad(d.getMinutes())
            : ((h + 11) % 12 + 1) + ':' + pad(d.getMinutes()) + (h < 12 ? ' AM' : ' PM');
        $('date').textContent = DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()];
        applyTheme();
        updateFx();
        clearTimeout(clockTimer);
        clockTimer = setTimeout(tickClock, 60500 - d.getSeconds() * 1000 - d.getMilliseconds());
    }

    // ------------------------------------------------------------------ seasonal effects
    //
    // Weather and holiday effects: snow, rain, storms, fog, stars, golden hour, autumn leaves,
    // Halloween, Valentine's, St. Patrick's, spring blossoms, fireworks, birthdays.
    //
    // Every particle is a small element drawn once and moved only by CSS keyframes (transform and
    // opacity). The screen's compositor animates those by itself, so the effect keeps running evenly while
    // the page's JavaScript is busy, and each particle costs only a few pixels. No canvas, no blur
    // filters, no JavaScript animation loop. Keyframes are generated for the effect in use only.
    // Everything sits over the wallpaper and behind the cards, and is switched off on the Cameras page,
    // in the camera player and while Haven is in the background.
    //
    // What runs, highest first: fireworks (New Year, Fourth of July evening) > a birthday in a Home
    // Assistant calendar > real weather (snow, sleet, rain, storm, fog) > holidays > seasons >
    // clear-night stars. Wind from the weather entity blows falling things sideways, and a warm tint
    // fades in around sunset.

    var FX_LABEL = {
        snow: 'Snow', christmas: 'Christmas snow', sleet: 'Sleet', rain: 'Rain', pouring: 'Heavy rain',
        storm: 'Thunderstorm', fog: 'Fog', stars: 'Clear night', golden: 'Golden hour', windy: 'Windy (leaves)',
        autumn: 'Autumn leaves', thanksgiving: 'Thanksgiving', halloween: 'Halloween', valentine: 'Valentine\'s Day',
        stpatrick: 'St. Patrick\'s Day', spring: 'Spring blossoms', newyear: 'New Year\'s fireworks',
        july4: 'Fourth of July', birthday: 'Birthday'
    };
    var FX_PREVIEWS = ['snow', 'sleet', 'rain', 'pouring', 'storm', 'fog', 'stars', 'golden', 'windy', 'autumn',
        'thanksgiving', 'halloween', 'valentine', 'stpatrick', 'spring', 'newyear', 'july4', 'birthday'];
    var FX_WEATHER = { snowy: 'snow', 'snowy-rainy': 'sleet', hail: 'sleet', rainy: 'rain', pouring: 'pouring',
        'lightning-rainy': 'storm', lightning: 'storm', fog: 'fog' };
    var FX_STOPS = 24;

    each(SETTINGS_DEF, function (def) { if (def.key === 'season') { def.options = fxOptions(); } });
    each(SETTINGS_DEF, function (def) { if (def.key === 'theme') { def.options = themeOptions(); } });
    if (cfg.season === 'on') { cfg.season = 'p:snow'; save('season'); }   // the first test build's "Snow"

    var fx = { sig: '', on: false, name: null, why: '', count: 0, plan: null, fps: null, kf: 0, bdayToast: '' };

    // The Settings options: three modes, a test mode with a frame-rate counter, Off, then a preview of
    // every effect (previews also show the counter).
    function fxOptions() {
        var o = [['auto', 'Holidays, seasons and weather'], ['holidays', 'Holidays and seasons'], ['weather', 'Weather only'],
            ['fps', 'All + frame rate'], ['off', 'Off']];
        each(FX_PREVIEWS, function (n) { o.push(['p:' + n, 'Preview: ' + FX_LABEL[n]]); });
        return o;
    }

    // A weather entity: the one on Home if there is one, otherwise the first one in HA.
    function weatherEid() {
        var list = selected(), i;
        for (i = 0; i < list.length; i++) { if (domainOf(list[i]) === 'weather' && !widgetGone(list[i])) { return list[i]; } }
        for (i = 0; i < ha.all.length; i++) { if (domainOf(ha.all[i].entity_id) === 'weather') { return ha.all[i].entity_id; } }
        return null;
    }

    function calendarEids() {
        var out = [];
        each(ha.all, function (s) { if (domainOf(s.entity_id) === 'calendar' && out.length < 12) { out.push(s.entity_id); } });
        return out;
    }

    // 4th Thursday of November
    function thanksgivingDay(year) { return 1 + (4 - new Date(year, 10, 1).getDay() + 7) % 7 + 21; }

    function calendarFx(d) {
        var m = d.getMonth() + 1, day = d.getDate(), h = d.getHours(), min = d.getMinutes(), md = m * 100 + day;
        if ((md === 1231 && h === 23 && min >= 50) || (md === 101 && h === 0 && min < 30)) { return 'newyear'; }
        if (md === 704) { return h >= 20 ? 'july4' : null; }
        if (md === 214) { return 'valentine'; }
        if (md === 317) { return 'stpatrick'; }
        if (md >= 1024 && md <= 1031) { return 'halloween'; }
        if (m === 11 && day === thanksgivingDay(d.getFullYear())) { return 'thanksgiving'; }
        if (md >= 1201 || md <= 106) { return 'christmas'; }
        if (md >= 922 && md <= 1130) { return 'autumn'; }
        if (md >= 320 && md <= 515) { return 'spring'; }
        return null;
    }

    // An all-day (or current) calendar event with "birthday" in its title.
    function birthdayEvent() {
        var cals = calendarEids();
        for (var i = 0; i < cals.length; i++) {
            var st = ha.states[cals[i]], msg = st && st.attributes && st.attributes.message;
            if (st && st.state === 'on' && /birthday|bday/i.test(msg || '')) { return String(msg); }
        }
        return null;
    }

    // Wind from the weather entity: level 0 calm, 1 breezy, 2 windy; dir +1 blows to the right.
    function windNow() {
        var w = weatherEid(), st = w && ha.states[w], a = (st && st.attributes) || {};
        var unit = String(a.wind_speed_unit || 'km/h'), v = parseFloat(a.wind_speed);
        var kmh = isNaN(v) ? 0 : unit === 'mph' ? v * 1.609 : unit === 'm/s' ? v * 3.6 : unit === 'kn' ? v * 1.852 : v;
        var level = kmh >= 35 ? 2 : kmh >= 15 ? 1 : 0;
        if (st && /^windy/.test(st.state)) { level = Math.max(level, 2); }
        var bearing = parseFloat(a.wind_bearing);          // where the wind comes FROM, degrees from north
        var dir = isNaN(bearing) ? 1 : (-Math.sin(bearing * Math.PI / 180) < 0 ? -1 : 1);
        return { level: level, dir: dir };
    }

    // Sunset glow: the sun just above or below the horizon in the evening, and not overcast.
    function goldenHour(weatherState) {
        var sun = ha.states['sun.sun'], a = sun && sun.attributes;
        if (!a || typeof a.elevation !== 'number' || a.rising) { return false; }
        return a.elevation > -2 && a.elevation < 8 && !FX_WEATHER[weatherState] && weatherState !== 'cloudy';
    }

    function fxPlanNow() {
        var mode = cfg.season === 'on' ? 'p:snow' : cfg.season, calm = { level: 0, dir: 1 };
        var plan = { name: null, why: '', wind: calm, tint: false, meter: mode === 'fps' };   // the counter: only with All + frame rate
        if (mode === 'off') { return plan; }
        if (mode.indexOf('p:') === 0) {
            var p = mode.slice(2);
            plan.why = 'preview';
            if (p === 'golden') { plan.tint = true; return plan; }
            plan.name = p === 'windy' ? 'autumn' : p;
            if (p === 'windy') { plan.wind = { level: 2, dir: 1 }; }
            return plan;
        }
        var useCal = mode !== 'weather', useWx = mode !== 'holidays';
        var w = weatherEid(), wstate = w && ha.states[w] ? ha.states[w].state : '';
        var cal = useCal ? calendarFx(new Date()) : null;
        var wx = useWx ? FX_WEATHER[wstate] || null : null;
        if (cal === 'newyear' || cal === 'july4') { plan.name = cal; plan.why = 'calendar'; }
        else if (useCal && birthdayEvent()) { plan.name = 'birthday'; plan.why = 'calendar'; }
        else if (wx) { plan.name = wx; plan.why = 'weather'; }
        else if (cal) { plan.name = cal; plan.why = 'calendar'; }
        else if (useWx && wstate === 'clear-night') { plan.name = 'stars'; plan.why = 'weather'; }
        plan.wind = useWx ? windNow() : calm;
        plan.tint = useWx && goldenHour(wstate);
        return plan;
    }

    // ---------------------------------------------------- keyframes

    function rnd(a, b) { return a + Math.random() * (b - a); }
    function n1(v) { return (Math.round(v * 10) / 10).toString(); }

    function kfName() { fx.kf++; return 'fx' + fx.kf; }

    // falling: sine sway, wind drift, optional spin and a confetti-style flip
    function kfFall(css, amp, waves, drift, rot, flip) {
        var name = kfName(), s = '@keyframes ' + name + '{';
        for (var k = 0; k <= FX_STOPS; k++) {
            var t = k / FX_STOPS, x = drift * t + amp * Math.sin(2 * Math.PI * waves * t);
            s += (t * 100).toFixed(2) + '%{transform:translate3d(' + n1(x) + 'px,' + Math.round(-70 + 1200 * t) + 'px,0)' +
                (rot ? ' rotate(' + Math.round(rot * t) + 'deg)' : '') +
                (flip ? ' scale(' + Math.cos(2 * Math.PI * flip * t).toFixed(2) + ',1)' : '') + '}';
        }
        css.push(s + '}');
        return name;
    }

    // rising (embers, hearts): fades in at the bottom and out near the top
    function kfRise(css, amp, waves, op) {
        var name = kfName(), s = '@keyframes ' + name + '{';
        for (var k = 0; k <= FX_STOPS; k++) {
            var t = k / FX_STOPS, o = t < 0.12 ? op * t / 0.12 : t > 0.7 ? op * (1 - t) / 0.3 : op;
            s += (t * 100).toFixed(2) + '%{transform:translate3d(' + n1(amp * Math.sin(2 * Math.PI * waves * t)) + 'px,' +
                Math.round(1150 - 1220 * t) + 'px,0);opacity:' + o.toFixed(2) + '}';
        }
        css.push(s + '}');
        return name;
    }

    // rain: a straight slanted line
    function kfRain(css, angle) {
        var name = kfName(), dx = Math.round(Math.tan(angle * Math.PI / 180) * 1260);
        css.push('@keyframes ' + name + '{0%{transform:translate3d(0,-110px,0) rotate(' + (-angle) + 'deg)}' +
            '100%{transform:translate3d(' + dx + 'px,1150px,0) rotate(' + (-angle) + 'deg)}}');
        return name;
    }

    // bats: cross the screen in the first part of the cycle, then wait off screen
    function kfGlide(css, dir, bob) {
        var name = kfName(), s = '@keyframes ' + name + '{', STEPS = 16, from = dir > 0 ? -160 : 2080, to = dir > 0 ? 2080 : -160;
        for (var k = 0; k <= STEPS; k++) {
            var t = k / STEPS;
            s += (t * 45).toFixed(2) + '%{transform:translate3d(' + Math.round(from + (to - from) * t) + 'px,' +
                n1(bob * Math.sin(2 * Math.PI * 2 * t)) + 'px,0)' + (dir < 0 ? ' scale(-1,1)' : '') + '}';
        }
        css.push(s + '100%{transform:translate3d(' + to + 'px,0,0)}}');
        return name;
    }

    // fireworks: one keyframe per spark direction, shared by every burst
    function kfSparks(css, count) {
        var names = [];
        for (var i = 0; i < count; i++) {
            var name = kfName(), a = 2 * Math.PI * i / count, r = 170, cx = Math.cos(a), cy = Math.sin(a);
            css.push('@keyframes ' + name + '{0%{transform:translate3d(0,0,0) scale(.5);opacity:0}' +
                '3%{transform:translate3d(' + n1(cx * 14) + 'px,' + n1(cy * 14) + 'px,0) scale(1);opacity:1}' +
                '28%{transform:translate3d(' + n1(cx * r) + 'px,' + n1(cy * r + 34) + 'px,0) scale(.9);opacity:.9}' +
                '40%{transform:translate3d(' + n1(cx * r * 1.12) + 'px,' + n1(cy * r * 1.12 + 110) + 'px,0) scale(.6);opacity:0}' +
                '100%{transform:translate3d(' + n1(cx * r * 1.12) + 'px,' + n1(cy * r * 1.12 + 110) + 'px,0);opacity:0}}');
            names.push(name);
        }
        return names;
    }

    // ---------------------------------------------------- building an effect

    function particle(cls, style, anim) {
        return '<i class="fxp ' + cls + '" style="' + style + ';animation:' + anim + '"></i>';
    }

    // n particles that fall with sway (and optional spin); returns html
    function fallers(css, n, cls, size, dur, opacity, sway, drift, spin, colors, flip, aspect) {
        var paths = [], html = '';
        for (var v = 0; v < 3; v++) {
            var amp = sway[0] + (sway[1] - sway[0]) * v / 2, rot = spin ? (v === 1 ? -1 : 1) * spin : 0;
            paths.push(kfFall(css, amp, [2, 3, 2][v], drift, rot, flip));
        }
        for (var i = 0; i < n; i++) {
            var w = Math.round(rnd(size[0], size[1])), d = rnd(dur[1], dur[0]);
            var bg = colors ? ';background-color:' + colors[i % colors.length] : '';
            html += particle(cls, 'left:' + rnd(-4, 100).toFixed(2) + '%;width:' + w + 'px;height:' + Math.round(w * (aspect || 1)) +
                'px;opacity:' + opacity + bg, paths[i % 3] + ' ' + n1(d) + 's linear -' + n1(rnd(0, d)) + 's infinite');
        }
        return html;
    }

    function risers(css, n, cls, size, dur, opacity, sway) {
        var paths = [], html = '';
        for (var v = 0; v < 3; v++) { paths.push(kfRise(css, sway * (0.6 + 0.4 * v), [1, 2, 1][v], opacity)); }
        for (var i = 0; i < n; i++) {
            var w = Math.round(rnd(size[0], size[1])), d = rnd(dur[1], dur[0]);
            html += particle(cls + (cls === 'heart' ? ' h' + (i % 3) : ''), 'left:' + rnd(0, 98).toFixed(2) + '%;width:' + w + 'px;height:' + w + 'px',
                paths[i % 3] + ' ' + n1(d) + 's linear -' + n1(rnd(0, d)) + 's infinite');
        }
        return html;
    }

    function rainHtml(css, n, dur, opacity, wind) {
        var angle = [4, 10, 20][wind.level] * wind.dir, path = kfRain(css, angle), html = '';
        for (var i = 0; i < n; i++) {
            var d = rnd(dur[1], dur[0]), len = Math.round(rnd(38, 72));
            html += particle('drop', 'left:' + rnd(-12, 104).toFixed(2) + '%;height:' + len + 'px;opacity:' + n1(opacity * rnd(0.6, 1)),
                path + ' ' + d.toFixed(2) + 's linear -' + (d * rnd(0, 1)).toFixed(2) + 's infinite');
        }
        return html;
    }

    function snowHtml(css, scale, drift) {
        var html = '';
        each([[30, 5, 8, 24, 17, 0.55], [24, 9, 13, 16, 12, 0.75], [12, 15, 21, 11, 8, 0.9]], function (L, i) {
            html += fallers(css, Math.round(L[0] * scale), 'flake', [L[1], L[2]], [L[3], L[4]], L[5], [10 + 8 * i, 24 + 12 * i], drift, 0);
        });
        return html;
    }

    function fireworksHtml(css, colors) {
        var sparks = kfSparks(css, 24), html = '';
        for (var b = 0; b < 4; b++) {
            var cycle = rnd(3.4, 5.8), delay = rnd(0, cycle);
            html += '<div class="burst" style="left:' + (8 + b * 22 + rnd(0, 14)).toFixed(1) + '%;top:' + rnd(14, 50).toFixed(1) + '%;--c:' + colors[b % colors.length] + '">';
            for (var s = 0; s < sparks.length; s++) {
                html += particle('spark', 'left:0;top:0', sparks[s] + ' ' + n1(cycle) + 's ease-out -' + n1(delay) + 's infinite');
            }
            html += '</div>';
        }
        return html;
    }

    var LEAVES = ['#d9622b', '#e8a33d', '#b8452a', '#f0c75e', '#8f3b1b', '#c97b2a'];
    var CONFETTI = ['#ff5c8a', '#ffd36b', '#5cc8ff', '#7be07b', '#c69bff', '#ff9f43'];

    // Builds the particles for one effect; returns [html, count].
    function fxBuild(name, wind) {
        var css = [], html = '', drift = [0, 150, 380][wind.level] * wind.dir;
        fx.kf = 0;
        if (name === 'snow' || name === 'christmas') { html = snowHtml(css, 1, drift); }
        else if (name === 'sleet') { html = snowHtml(css, 0.5, drift) + rainHtml(css, 40, [1.1, 0.8], 0.35, wind); }
        else if (name === 'rain') { html = rainHtml(css, 70, [1.1, 0.7], 0.45, wind); }
        else if (name === 'pouring') { html = rainHtml(css, 115, [0.8, 0.5], 0.55, wind); }
        else if (name === 'storm') {
            html = rainHtml(css, 100, [0.8, 0.5], 0.55, wind) +
                '<i class="flash" style="animation:fxflash ' + n1(rnd(11, 16)) + 's linear -' + n1(rnd(2, 6)) + 's infinite"></i>';
        } else if (name === 'fog') {
            each([[420, 70], [700, 55]], function (b, i) {          // two wide bands: fog is the heaviest effect
                html += '<i class="fogband" style="top:' + b[0] + 'px;animation:fxfog ' + b[1] + 's ease-in-out -' + (i * 13) +
                    's infinite alternate"></i>';
            });
        } else if (name === 'stars') {
            for (var i = 0; i < 45; i++) {
                var sz = Math.round(rnd(3, 5)), d = rnd(2.2, 5.5);
                html += particle('star', 'left:' + rnd(1, 99).toFixed(2) + '%;top:' + rnd(1, 40).toFixed(2) + '%;width:' + sz + 'px;height:' + sz + 'px',
                    'fxtwinkle ' + n1(d) + 's ease-in-out -' + n1(rnd(0, d)) + 's infinite alternate');
            }
            html += particle('shoot', 'left:72%;top:8%', 'fxshoot 23s linear -4s infinite') +
                particle('shoot', 'left:38%;top:4%', 'fxshoot 37s linear -21s infinite');
        } else if (name === 'autumn' || name === 'thanksgiving') {
            html = fallers(css, name === 'thanksgiving' ? 38 : 24, 'leaf', [18, 34], [15, 9], 0.92, [30, 70], drift, 540, LEAVES);
        } else if (name === 'halloween') {
            for (var b = 0; b < 6; b++) {
                var dir = b % 2 ? -1 : 1, cyc = rnd(14, 26), size = Math.round(rnd(56, 96));
                html += '<i class="fxp bat" style="top:' + rnd(6, 46).toFixed(1) + '%;width:' + size + 'px;height:' + Math.round(size * 0.75) +
                    'px;animation:' + kfGlide(css, dir, rnd(16, 40)) + ' ' + n1(cyc) + 's linear -' + n1(rnd(0, cyc)) + 's infinite"><b></b></i>';
            }
            html += risers(css, 30, 'ember', [9, 16], [16, 10], 0.95, 26);
        } else if (name === 'valentine') { html = risers(css, 22, 'heart', [18, 34], [17, 11], 0.85, 40); }
        else if (name === 'stpatrick') { html = fallers(css, 22, 'clover', [20, 34], [16, 10], 0.9, [20, 50], drift, 300); }
        else if (name === 'spring') { html = fallers(css, 30, 'petal', [12, 22], [17, 11], 0.9, [40, 90], drift, 420); }
        else if (name === 'newyear') { html = fireworksHtml(css, ['#ffd36b', '#ffffff', '#ff7ab6', '#7fe3ff', '#c69bff']); }
        else if (name === 'july4') { html = fireworksHtml(css, ['#ff4b4b', '#ffffff', '#4b7bff', '#ff4b4b', '#ffffff']); }
        else if (name === 'birthday') { html = fallers(css, 50, 'confetti', [8, 12], [11, 7], 0.95, [20, 50], drift, 720, CONFETTI, 3, 1.6); }
        $('fxStyle').textContent = css.join('\n');
        $('fx').className = name === 'newyear' || name === 'july4' ? 'top' : '';   // fireworks show above the cards
        $('fx').innerHTML = html;
        return $('fx').querySelectorAll('.fxp, .flash, .fogband').length;
    }

    // Called whenever something that affects the effects changes; cheap when nothing does.
    function updateFx() {
        var plan = fxPlanNow(), visible = !document.hidden && mode !== 'camera' && mode !== 'video' && mode !== 'media' && page !== P_CAM;
        fx.plan = plan;
        var sig = plan.name ? plan.name + '|' + plan.wind.level + '|' + plan.wind.dir : '';
        if (sig !== fx.sig) {
            fx.sig = sig;
            fx.name = plan.name;
            fx.why = plan.why;
            fx.count = plan.name ? fxBuild(plan.name, plan.wind) : 0;
            if (!plan.name) { $('fx').innerHTML = ''; $('fxStyle').textContent = ''; }
            if (plan.name === 'birthday') { birthdayToast(); }
        }
        var show = !!plan.name && visible;
        if (show !== fx.on) {
            fx.on = show;
            $('fx').style.display = show ? 'block' : 'none';   // display:none stops the animations and frees the layers
        }
        $('fxTint').className = plan.tint && visible ? 'on' : '';
        var meter = plan.meter && visible;
        if (meter && !fx.fps) { startFps(); }
        else if (!meter && fx.fps) { stopFps(); }
        checkCountdown(false);
    }

    function birthdayToast() {
        var msg = fx.plan && fx.plan.why === 'preview' ? 'Happy birthday!' : birthdayEvent(), today = new Date().toDateString();
        if (!msg || fx.bdayToast === today + msg) { return; }
        fx.bdayToast = today + msg;
        toast(msg.length > 60 ? msg.slice(0, 58) + '...' : msg, 6000);
    }

    // ---------------------------------------------------- New Year countdown (last minute of the year)

    var countdown = { timer: null, end: 0 };

    function checkCountdown(demo) {
        var d = new Date();
        var live = cfg.season !== 'off' && cfg.season !== 'weather' &&
            d.getMonth() === 11 && d.getDate() === 31 && d.getHours() === 23 && d.getMinutes() === 59;
        if (countdown.timer || !(live || demo)) { return; }
        countdown.end = demo ? Date.now() + 10000 : new Date(d.getFullYear() + 1, 0, 1).getTime();
        tickCountdown();
        countdown.timer = setInterval(tickCountdown, 250);
    }

    function tickCountdown() {
        var el = $('countdown'), left = Math.ceil((countdown.end - Date.now()) / 1000);
        var hidden = document.hidden || mode === 'camera' || mode === 'video';
        if (left > 0) {
            el.textContent = String(left);
            el.className = hidden ? '' : 'on' + (left <= 10 ? ' big' : '');
        } else if (left > -8) {
            el.textContent = 'Happy New Year!';
            el.className = hidden ? '' : 'on cheer';
        } else {
            el.className = '';
            clearInterval(countdown.timer);
            countdown.timer = null;
        }
    }

    // ---------------------------------------------------- frame-rate counter (testing on the screen)

    function startFps() {
        var el = $('fps'), f = { n: 0, t0: 0, hist: [] };
        fx.fps = f;
        el.textContent = 'Measuring...';
        el.style.display = 'block';
        function frame(t) {
            if (fx.fps !== f) { return; }
            if (!f.t0) { f.t0 = t; }
            f.n++;
            if (t - f.t0 >= 1000) {
                var v = Math.round(f.n * 1000 / (t - f.t0));
                f.hist.push(v);
                if (f.hist.length > 10) { f.hist.shift(); }
                el.textContent = (fx.on ? FX_LABEL[fx.name] : fx.plan && fx.plan.tint ? 'Golden hour' : 'No effect now') +
                    ' · ' + v + ' fps · lowest ' + Math.min.apply(null, f.hist) + ' (10 s)';
                f.n = 0;
                f.t0 = t;
            }
            window.requestAnimationFrame(frame);
        }
        window.requestAnimationFrame(frame);
    }

    function stopFps() {
        fx.fps = null;
        $('fps').style.display = 'none';
    }

    function fxStatus() {
        var p = fx.plan;
        if (cfg.season === 'off') { return 'off'; }
        if (fx.on) { return FX_LABEL[fx.name] + ' (' + fx.why + ') · ' + fx.count + ' particles' + (p && p.tint ? ' · golden hour' : ''); }
        if (p && p.name) { return FX_LABEL[p.name] + ', paused here'; }
        return p && p.tint ? 'golden hour' : 'nothing right now';
    }

    // ------------------------------------------------------------------ wallpapers

    var builtinWalls = [];
    each(window.HAVEN_WALLS || [], function (w) { builtinWalls.push({ src: w.src, caption: w.caption, builtin: true }); });
    var haWalls = [];
    var brokenUntil = {};          // src -> time; images that failed to load are skipped for a while
    var wallPos = Math.floor(Math.random() * 1000);
    var wallFront = 0, wallTimer = null, haListAt = 0;

    // Built-in and Home Assistant pictures. With online photos they are the fallback, both kinds.
    function playlist() {
        var list = [], now = Date.now(), usable = [];
        if (cfg.source !== 'ha') { list = list.concat(builtinWalls); }
        if (cfg.source !== 'builtin') { list = list.concat(haWalls); }
        each(list, function (w) { if (!(brokenUntil[w.src] > now)) { usable.push(w); } });
        return usable.length ? usable : builtinWalls;
    }

    function prettify(file) {
        return file.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ').replace(/^\s+|\s+$/g, '');
    }

    function refreshHaWalls() {
        var b = H.base();
        if (cfg.source === 'builtin' || !b) { return; }
        haListAt = Date.now();
        H.fetchText(b + 'wallpapers/list.json?t=' + haListAt, 4000, function (text) {
            var data, list = [];
            try { data = JSON.parse(text); } catch (e) { return; }
            each(data || [], function (item) {
                var file = typeof item === 'string' ? item : item.file;
                if (!file) { return; }
                list.push({
                    src: b + 'wallpapers/' + encodeURIComponent(file),
                    caption: (item && item.caption) || prettify(file)
                });
            });
            var wasEmpty = !haWalls.length;
            haWalls = list;
            if (wasEmpty && list.length && cfg.source === 'ha') { nextWall(); }
            if (wasEmpty && list.length && onlineOn() && !online.shown) { nextLocalWall(); }
        }, function () { /* keep the last list; broken images fall back to built-in */ });
    }

    var wallOnline = [false, false];   // per layer: does it hold an online photo?
    var wallShown = null;              // the picture on screen, for its caption
    var wallSeq = 0;

    // The picture is downloaded first and only crossfades in once it has fully arrived. An online
    // photo that fades out is then dropped from its layer, so only the one on screen is kept.
    function showWall(w, attemptsLeft) {
        var layers = [$('wallA'), $('wallB')];
        var img = new Image(), seq = ++wallSeq;
        img.onload = function () {
            if (seq !== wallSeq) { return; }            // a newer picture was asked for meanwhile
            var n = 1 - wallFront, next = layers[n], prev = layers[wallFront], p = wallFront;
            next.style.backgroundImage = 'url("' + w.src + '")';
            next.className = 'wall';
            void next.offsetWidth; // restart the drift animation
            next.className = 'wall on' + (cfg.motion ? ' drift' : '');
            prev.className = 'wall' + (cfg.motion ? ' drift' : '');
            wallOnline[n] = !!w.online;
            wallFront = n;
            if (wallOnline[p]) {
                setTimeout(function () {
                    if (wallFront !== p) { prev.style.backgroundImage = 'none'; wallOnline[p] = false; }
                }, 2000);                               // after the 1.6 s crossfade
            }
            wallShown = w;
            $('caption').textContent = $('saverCap').textContent = cfg.captions ? w.caption : '';   // names, and the credits of online photos
            if (w.online) { online.shown++; online.lastShown = w.credit; }
            img.onload = img.onerror = null;
        };
        img.onerror = function () {
            if (seq !== wallSeq) { return; }
            img.onload = img.onerror = null;
            if (w.online) { onlineNext(attemptsLeft > 0 ? attemptsLeft - 1 : -1); return; }
            brokenUntil[w.src] = Date.now() + 10 * 60000;
            if (attemptsLeft > 0) { nextLocalWall(attemptsLeft - 1); }
        };
        img.src = w.src;
    }

    // ------------------------------------------------------------------ screen saver
    //
    // After the chosen idle time on a screen (no overlay, film or camera open) everything fades
    // out but the wallpapers, the effects, the wallpaper caption and the clock. Any key brings the
    // screen back and does nothing else, so OK can't launch an app by accident. Only while the
    // wallpapers change: a still picture with a clock is not much of a saver.

    var saver = { on: false, timer: null };

    function saverArm() {
        clearTimeout(saver.timer);
        saver.timer = null;
        if (!cfg.saver || !cfg.interval || document.hidden) { return; }
        saver.timer = setTimeout(saverTry, cfg.saver * 60000);
    }

    function saverTry() {
        saver.timer = null;
        if (mode === 'dock' && !document.hidden && cfg.saver && cfg.interval) { saverShow(true); }
        else { saverArm(); }                    // busy (Settings, a film, a camera): wait another round
    }

    // On demand (Blue on the remote): straight away, also with the setting Off or still wallpapers.
    function saverNow() {
        clearTimeout(saver.timer);
        saver.timer = null;
        saverShow(true);
    }

    function saverShow(on) {
        saver.on = on;
        var root = document.documentElement;
        if (on) { root.classList.add('saver'); } else { root.classList.remove('saver'); }
        musMini();
    }

    // ------------------------------------------------------------------ online photos
    //
    // Pexels when a key is set (Settings > Online photos), Wikimedia Commons featured pictures
    // without one. The screen asks for a list of photos (links and credits only, kept in memory), then
    // downloads one photo per wallpaper change at screen size. Nothing is stored: the list lives in
    // memory and the photo that fades out is dropped. With "seasons and effects" the photos follow
    // whatever Seasonal effects would show now (or a preview of one), else the time of year.

    var ONLINE_TOPICS = {
        snow: ['snowy landscape', 'snow forest', 'snowy mountains'],
        christmas: ['snowy village', 'christmas lights snow', 'winter cabin snow'],
        sleet: ['winter rain', 'icy landscape'],
        rain: ['rainy landscape', 'rain forest mist'],
        pouring: ['heavy rain', 'rain storm'],
        storm: ['thunderstorm', 'lightning storm', 'storm clouds'],
        fog: ['foggy forest', 'misty mountains', 'fog lake'],
        stars: ['starry night sky', 'milky way', 'night sky mountains'],
        golden: ['sunset landscape', 'golden hour landscape'],
        autumn: ['autumn forest', 'autumn leaves', 'fall landscape'],
        thanksgiving: ['autumn harvest', 'autumn countryside'],
        halloween: ['misty autumn forest', 'pumpkins', 'foggy woods night'],
        valentine: ['red roses', 'pink flowers'],
        stpatrick: ['green hills', 'ireland landscape'],
        spring: ['cherry blossom', 'spring flowers meadow', 'blooming trees'],
        newyear: ['fireworks', 'city lights night'],
        july4: ['fireworks'],
        birthday: ['colorful balloons', 'confetti'],
        winter: ['winter landscape', 'frozen lake', 'snowy mountains'],
        summer: ['summer landscape', 'beach', 'mountain lake summer'],
        night: ['night sky landscape', 'city at night', 'moonlight'],
        nature: ['landscape', 'mountains', 'forest', 'lake', 'coast', 'waterfall', 'valley', 'desert']
    };
    // Photos that are mostly about a person: skipped, this is scenery
    var ONLINE_PEOPLE = /\b(man|men|woman|women|person|people|girl|boy|child|children|kid|kids|couple|selfie|portrait|face|model|bride|groom|family)\b/i;
    var online = { queue: [], topic: '', query: '', provider: '', loading: false, pausedUntil: 0, emptyPause: false, keyUsed: '',
        lastError: '', pages: {}, seen: {}, seenCount: 0, shown: 0, lastShown: '', requests: 0 };

    function onlineOn() { return cfg.source.indexOf('online') === 0; }

    // The Pexels key: typed on the screen, or kept in Home Assistant as a Text helper (Settings >
    // Helpers, entity input_text.haven_pexels_key) so nobody has to type it with the remote. The
    // one from Home Assistant is read over the widgets' connection and only held in memory.
    var HA_PEXELS = 'input_text.haven_pexels_key';
    function haPexelsKey() {
        var st = ha.states[HA_PEXELS], v = st && String(st.state || '').replace(/\s+/g, '');
        return v && v !== 'unknown' && v !== 'unavailable' ? v : '';
    }
    function pexelsFrom() {
        if (H.get('pexelsKey', '')) { return 'tv'; }
        if (haPexelsKey()) { return 'ha'; }
        return (window.HAVEN_SHELL_CONFIG || {}).pexelsKey ? 'shell' : '';
    }
    function pexelsKey() { return H.get('pexelsKey', '') || haPexelsKey() || (window.HAVEN_SHELL_CONFIG || {}).pexelsKey || ''; }

    // Home Assistant's key arrived or changed: the next photo already comes from the right place.
    function onlineKeyCheck() {
        if (!onlineOn() || !online.requests || pexelsKey() === online.keyUsed) { return; }
        onlineReset();
        nextWall();
    }

    function onlineReset() {
        online.queue = [];
        online.topic = '';
        online.pausedUntil = 0;
        online.lastError = '';
    }

    function seasonOfYear(d) {
        var m = d.getMonth() + 1;
        return m === 12 || m <= 2 ? 'winter' : m <= 5 ? 'spring' : m <= 8 ? 'summer' : 'autumn';
    }

    function isNightNow() {
        var sun = ha.states['sun.sun'];
        if (sun && sun.state) { return sun.state === 'below_horizon'; }
        var h = new Date().getHours();
        return h >= 21 || h < 6;
    }

    // What the photos should show right now: an effect name, a season, night, or nature.
    function onlineTopic() {
        if (cfg.source === 'online-nature') { return 'nature'; }
        if (cfg.source === 'online-curated') { return 'curated'; }
        var plan = fxPlanNow();
        if (plan.name && ONLINE_TOPICS[plan.name]) { return plan.name; }
        if (plan.tint) { return 'golden'; }
        return isNightNow() ? 'night' : seasonOfYear(new Date());
    }

    function onlineGet(url, headers, ok, bad) {
        var x = new XMLHttpRequest(), done = false;
        function end(fn, arg) { if (!done) { done = true; fn(arg); } }
        try {
            x.open('GET', url, true);
            x.timeout = 10000;
            for (var h in headers) { if (headers.hasOwnProperty(h)) { x.setRequestHeader(h, headers[h]); } }
            x.onreadystatechange = function () {
                if (x.readyState !== 4) { return; }
                var data = null;
                if (x.status >= 200 && x.status < 300) {
                    try { data = JSON.parse(x.responseText); } catch (e) { end(bad, 'unreadable answer'); return; }
                    end(ok, data);
                } else { end(bad, x.status ? 'HTTP ' + x.status : 'no connection'); }
            };
            x.ontimeout = function () { end(bad, 'timed out'); };
            x.send();
        } catch (e) { end(bad, e.message); }
    }

    // Credits from Wikimedia arrive as HTML: reduced to text with string work only (nothing is
    // parsed into the page, so no markup in them can ever run)
    var ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
    function stripTags(html) {
        return String(html || '').replace(/<[^>]*>/g, ' ')
            .replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, function (m, e) {
                if (e.charAt(0) === '#') {
                    var n = e.charAt(1).toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
                    return n > 31 && n < 65536 ? String.fromCharCode(n) : ' ';
                }
                return ENTITIES[e.toLowerCase()] || m;
            })
            .replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
    }

    function shorten(t, n) { return t.length > n ? t.slice(0, n - 1) + '\u2026' : t; }

    function onlineRemember(id) {
        if (online.seenCount > 600) { online.seen = {}; online.seenCount = 0; }   // a long session starts over
        online.seen[id] = 1;
        online.seenCount++;
    }

    function fromPexels(data) {
        var out = [];
        each((data && data.photos) || [], function (p) {
            var id = 'px' + p.id, src = p.src && p.src.original;
            if (!src || online.seen[id] || ONLINE_PEOPLE.test(p.alt || '')) { return; }
            if (p.width && p.height && p.width / p.height < 1.3) { return; }
            var credit = 'Photo: ' + shorten(String(p.photographer || 'unknown'), 40) + ' / Pexels';
            out.push({ id: id, online: true, credit: credit, caption: credit,
                src: src + (src.indexOf('?') < 0 ? '?' : '&') + 'auto=compress&cs=tinysrgb&fit=crop&w=1920&h=1080' });
        });
        return out;
    }

    function fromCommons(data) {
        var out = [], pages = (data && data.query && data.query.pages) || {};
        for (var k in pages) {
            if (!pages.hasOwnProperty(k)) { continue; }
            var pg = pages[k], ii = pg.imageinfo && pg.imageinfo[0], id = 'wc' + k;
            if (!ii || !ii.thumburl || online.seen[id]) { continue; }
            var ratio = ii.width / ii.height;
            if (!(ratio >= 1.3 && ratio <= 2.4) || ii.width < 1920) { continue; }
            if (ONLINE_PEOPLE.test(pg.title || '')) { continue; }
            var meta = ii.extmetadata || {};
            var artist = shorten(stripTags(meta.Artist && meta.Artist.value) || 'unknown', 40);
            var lic = stripTags(meta.LicenseShortName && meta.LicenseShortName.value);
            var credit = 'Photo: ' + artist + (lic ? ', ' + lic : '') + ' / Wikimedia Commons';
            out.push({ id: id, online: true, credit: credit, caption: credit, src: ii.thumburl });
        }
        return out;
    }

    function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
    function randInt(n) { return 1 + Math.floor(Math.random() * n); }     // 1 .. n

    function shuffle(list) {
        for (var i = list.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1)), t = list[i];
            list[i] = list[j];
            list[j] = t;
        }
        return list;
    }

    // One request fills the list for a while (up to 40 photos), so the screen asks rarely. Pexels
    // answers a search in a fixed order, so Haven starts on a random page (1 to 10 until it knows
    // how many pages there are, then any of the first 50) and shuffles what comes back: a restart
    // doesn't replay the same photos. A random page past the end comes back empty but says how many
    // pages exist, and is asked again once, on a page that does.
    var PEXELS_PAGES = 50;

    function onlineFetch(done, retry) {
        var key = pexelsKey(), topic = online.topic, url, headers = {};
        var query = retry ? retry.query : topic === 'curated' ? '' : pick(ONLINE_TOPICS[topic] || ONLINE_TOPICS.nature);
        var pageKey = (key ? 'p|' : 'w|') + (query || 'curated'), known = online.pages[pageKey] || 0;
        var page = retry ? retry.page : known ? randInt(Math.min(known, PEXELS_PAGES)) : randInt(10);
        online.provider = key ? 'Pexels' : 'Wikimedia Commons';
        online.keyUsed = key;
        online.query = query || 'editors\' picks';
        if (key) {
            headers.Authorization = key;
            url = 'https://api.pexels.com/v1/' + (query ? 'search?orientation=landscape&size=large&query=' + encodeURIComponent(query) + '&' : 'curated?') +
                'per_page=40&page=' + page;
        } else {
            url = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6' +
                '&gsrsearch=' + encodeURIComponent((query ? query + ' ' : '') + 'incategory:Featured_pictures_on_Wikimedia_Commons filetype:bitmap') +
                '&gsrlimit=40&gsrsort=random&prop=imageinfo&iiprop=url%7Csize%7Cextmetadata&iiurlwidth=1920' +
                '&iiextmetadatafilter=Artist%7CLicenseShortName';
        }
        online.loading = true;
        online.requests++;
        onlineGet(url, headers, function (data) {
            online.loading = false;
            if (topic !== online.topic) { done(); return; }      // the topic moved on while asking
            if (key && data && data.total_results !== undefined) { online.pages[pageKey] = Math.max(1, Math.ceil(data.total_results / 40)); }
            if (key && !retry && page > 1 && data && !(data.photos && data.photos.length) && data.total_results > 0) {
                onlineFetch(done, { query: query, page: randInt(Math.min(online.pages[pageKey], PEXELS_PAGES)) });
                return;
            }
            var list = shuffle(key ? fromPexels(data) : fromCommons(data));
            online.lastError = list.length ? '' : 'no usable photos for "' + online.query + '"';
            online.queue = list;
            online.emptyPause = !list.length;
            if (!list.length) { online.pausedUntil = Date.now() + 2 * 60000; }
            done();
        }, function (why) {
            online.loading = false;
            online.lastError = online.provider + ': ' + why;
            online.emptyPause = false;
            // a refused key or a used-up hour: wait longer before asking again
            online.pausedUntil = Date.now() + (/HTTP (401|403|429)/.test(why) ? 30 : 5) * 60000;
            done();
        });
    }

    // The next online photo; while none can be had, the built-in and Home Assistant pictures.
    function onlineNext(attemptsLeft) {
        if (attemptsLeft === undefined) { attemptsLeft = 3; }
        if (attemptsLeft < 0) { offlineNext(); return; }          // several photos in a row would not load
        var topic = onlineTopic();
        if (topic !== online.topic) {
            online.topic = topic;
            online.queue = [];
            if (online.emptyPause) { online.pausedUntil = 0; }     // nothing new for the old topic says nothing about this one
        }
        if (online.queue.length) {
            var w = online.queue.shift();
            onlineRemember(w.id);
            showWall(w, attemptsLeft);
            return;
        }
        if (online.loading || Date.now() < online.pausedUntil) { offlineNext(); return; }
        onlineFetch(function () {
            if (online.queue.length) { onlineNext(attemptsLeft); } else { offlineNext(); }
        });
    }

    // Keep what is on screen when it is already one of ours; start one if the screen is still empty.
    function offlineNext() {
        if (!online.shown || !wallOnline[wallFront]) { nextLocalWall(5); }
    }

    function onlineStatus() {
        if (!onlineOn()) { return 'not in use'; }
        return online.provider + ' · ' + online.topic + ' ("' + online.query + '") · ' + online.queue.length + ' waiting · ' +
            online.shown + ' shown, ' + online.requests + ' requests' + (online.lastError ? ' · ' + online.lastError : '');
    }

    function nextWall(attemptsLeft) {
        if (onlineOn()) { onlineNext(attemptsLeft); return; }
        nextLocalWall(attemptsLeft);
    }

    function nextLocalWall(attemptsLeft) {
        var list = playlist();
        if (!list.length) { return; }
        wallPos = (wallPos + 1) % list.length;
        showWall(list[wallPos], attemptsLeft === undefined ? 5 : attemptsLeft);
    }

    function scheduleWalls() {
        clearInterval(wallTimer);
        wallTimer = null;
        if (cfg.interval > 0 && !document.hidden) {
            wallTimer = setInterval(function () {
                if (Date.now() - haListAt > 30 * 60000) { refreshHaWalls(); }
                nextWall();
            }, cfg.interval * 1000);
        }
    }

    // ================================================================== Home Assistant widgets
    //
    // One WebSocket to Home Assistant. Discovery (states, areas, energy prefs) runs once per
    // launch; after that HA pushes changes only for the entities on screen
    // (subscribe_entities with entity_ids), so the screen does almost no work.

    var BUTTON_DOMAINS = { light: 1, 'switch': 1, input_boolean: 1, fan: 1, scene: 1, script: 1, button: 1, input_button: 1 };

    // Press-to-run entities on Controls: OK always runs them (never "off"), they're never shown as
    // on (a script while it runs aside, which is its real state), and their state line says when
    // they last ran. Scenes and buttons keep that time as their state; scripts in last_triggered.
    var RUN_DOMAINS = {
        scene: { service: 'turn_on', glyph: 'palette', label: 'Scene', did: 'Activated', verb: 'activate' },
        script: { service: 'turn_on', glyph: 'script', label: 'Script', did: 'Last run', verb: 'run' },
        button: { service: 'press', glyph: 'press', label: 'Button', did: 'Pressed', verb: 'press' },
        input_button: { service: 'press', glyph: 'press', label: 'Button', did: 'Pressed', verb: 'press' }
    };
    function runOf(eid) { return RUN_DOMAINS[domainOf(eid)] || null; }
    var SENSOR_DOMAINS = { sensor: 1, binary_sensor: 1, weather: 1, climate: 1 };
    // Camera names often end in the stream they are: drop that on the tile.
    var CAMERA_SUFFIX = /[\s\-:_]*(live ?view|live|stream|fluent|clear|sub ?stream|main ?stream|sd|hd|low|high)$/i;
    var CAMERA_SUBSTREAM = /fluent|sub|\bsd\b|_sd|low|live ?view|minor/i;   // light streams suit the screen best
    var CAMERA_MAINSTREAM = /clear|main|\bhd\b|_hd|high|major/i;
    var NOT_ROOM_TEMP = /cpu|processor|battery|chip|soc|core|disk|nvme|ssd|gpu|board|system|device temp|internal/i;
    var SOLAR = /solar|\bpv\b|pv_|inverter|photovolt|zonne|yield/i;

    var ha = {
        ws: null, connected: false, authFailed: false, status: '', nextId: 1, pending: {}, subId: null,
        retryMs: 2000, retryTimer: null,
        discovered: false, all: [], states: {}, areaName: {}, entityArea: {}, entityDevice: {}, hidden: { 'sensor.haven_notification': true },   // carries the notifications, not a widget
        solarEnergy: [], solarPower: [], suggested: [],
        // For widgets whose entity left Home Assistant: the entity ids in the last get_states, the
        // entity registry ('on' or 'disabled' per id, null when this user can't read it) and whether
        // HA has finished starting. Only all three together say an entity is really gone.
        live: null, registry: null, running: false,
        energyPrefs: null       // the Energy dashboard's settings (energy/get_prefs), for the Energy page
    };

    // Last known values so widgets can show (dimmed) while Home Assistant is unreachable.
    (function () {
        var cache = H.get('haCache', null);
        if (cache) { ha.states = cache.states || {}; ha.areaName = cache.areaName || {}; ha.entityArea = cache.entityArea || {}; }
    }());

    var cacheTimer = null;
    function saveCacheSoon() {
        if (cacheTimer) { return; }
        cacheTimer = setTimeout(function () {
            cacheTimer = null;
            var states = {}, areas = {}, entityArea = {};
            each(selected(), function (eid) {
                var st = ha.states[eid];
                if (!st || widgetGone(eid)) { return; }
                var a = st.attributes || {}, keep = {};
                each(['friendly_name', 'unit_of_measurement', 'device_class', 'temperature', 'current_temperature', 'hvac_action', 'entity_picture',
                    'brightness', 'supported_color_modes', 'last_triggered'],
                    function (k) { if (a[k] !== undefined) { keep[k] = a[k]; } });
                states[eid] = { state: st.state, attributes: keep };
                if (ha.entityArea[eid]) { entityArea[eid] = ha.entityArea[eid]; areas[ha.entityArea[eid]] = ha.areaName[ha.entityArea[eid]]; }
            });
            H.set('haCache', { states: states, areaName: areas, entityArea: entityArea });
        }, 30000);
    }

    function domainOf(eid) { return eid.split('.')[0]; }
    function kindOf(eid) {
        var d = domainOf(eid);
        if (d === 'camera') { return 'camera'; }
        return BUTTON_DOMAINS[d] ? 'button' : (SENSOR_DOMAINS[d] ? 'sensor' : null);
    }
    function selected() { return cfg.widgets || []; }
    function selectedOf(kind) {
        var out = [];
        each(selected(), function (eid) { if (kindOf(eid) === kind && !widgetGone(eid)) { out.push(eid); } });
        return out;
    }

    // 'removed' or 'disabled' for a saved widget whose entity Home Assistant no longer has, '' otherwise.
    // Such widgets are hidden and listed in the picker to remove; nothing is deleted on its own, so a
    // widget comes back if its entity does. It only counts as gone once HA has finished starting, its
    // entity registry could be read and the entity is in neither the states nor (enabled) the registry.
    function widgetGone(eid) {
        if (!ha.live || !ha.registry || !ha.running || ha.live[eid]) { return ''; }
        var r = ha.registry[eid];
        return !r ? 'removed' : r === 'disabled' ? 'disabled' : '';
    }

    function goneWidgets() {
        var out = [];
        each(selected(), function (eid) { if (kindOf(eid) && widgetGone(eid)) { out.push(eid); } });
        return out;
    }

    // ---------------------------------------------------- connection

    function haSend(type, payload, cb) {
        if (!ha.ws || !ha.connected) { if (cb) { cb(false, null, { message: 'not connected' }); } return null; }
        payload = payload || {};
        payload.id = ha.nextId++;
        payload.type = type;
        if (cb) { ha.pending[payload.id] = cb; }
        try { ha.ws.send(JSON.stringify(payload)); } catch (e) { if (cb) { delete ha.pending[payload.id]; cb(false, null, { message: e.message }); } }
        return payload.id;
    }

    function haScheduleRetry() {
        clearTimeout(ha.retryTimer);
        ha.retryTimer = setTimeout(haConnect, ha.retryMs);
        ha.retryMs = Math.min(ha.retryMs * 2, 60000);
    }

    function haConnect() {
        clearTimeout(ha.retryTimer);
        var info = H.ha();
        if (!info.token) { ha.status = 'not signed in'; renderWidgets(); return; }
        if (!info.url) { ha.status = 'no Home Assistant address'; renderWidgets(); return; }
        if (ha.ws || ha.authFailed || ha.tokenWait) { return; }
        if (H.freshToken && !ha.tokenReady) {
            // a signed-in fridge renews its 30-minute access token first
            ha.tokenWait = true;
            H.freshToken(function (tok, why) {
                ha.tokenWait = false;
                if (!tok) { ha.status = why || 'not signed in'; renderWidgets(); return; }
                ha.tokenReady = true;
                haConnect();
            });
            return;
        }
        ha.tokenReady = false;
        var ws;
        try {
            ws = new WebSocket(info.url.replace(/^http/i, 'ws') + '/api/websocket');
        } catch (e) {
            ha.status = 'cannot connect (' + e.message + ')';
            haScheduleRetry();
            return;
        }
        ha.ws = ws;
        ha.status = 'connecting';

        ws.onmessage = function (ev) {
            var msg;
            try { msg = JSON.parse(ev.data); } catch (e) { return; }
            if (msg instanceof Array) { each(msg, haOnMessage); } else { haOnMessage(msg); }
        };
        ws.onclose = function () {
            if (ha.ws !== ws) { return; }
            var was = ha.connected;
            ha.ws = null;
            ha.connected = false;
            ha.subId = null;
            wx.subDaily = wx.subHourly = null;        // forecast subscriptions end with the connection
            var pend = ha.pending;
            ha.pending = {};
            each(keys(pend), function (id) { pend[id](false, null, { message: 'connection closed' }); });
            if (!ha.authFailed) {
                ha.status = was ? 'connection lost, retrying' : 'unreachable, retrying';
                haScheduleRetry();
            }
            renderWidgets();
        };
        ws.onerror = function () { /* onclose follows */ };
    }

    function haReconnect() {
        ha.authFailed = false;
        ha.retryMs = 2000;
        if (ha.ws) {
            var ws = ha.ws;
            ha.ws = null;
            ha.connected = false;
            try { ws.close(); } catch (e) { /* already closed */ }
        }
        ha.discovered = false;
        haConnect();
    }

    function haOnMessage(msg) {
        if (msg.type === 'auth_required') {
            ha.ws.send(JSON.stringify({ type: 'auth', access_token: H.ha().token }));
        } else if (msg.type === 'auth_ok') {
            ha.refreshTried = false;
            ha.connected = true;
            ha.retryMs = 2000;
            ha.status = 'connected';
            if (ha.discovered) { haSubscribe(); } else { haDiscover(); }
            musOnConnect();
            managedLoad();
            if (page === P_CAL) { calLoad(true); }
            if (pos(P_MED) >= 0 && (page === P_MED || !med.loadedAt)) { medLoad(true); }
        } else if (msg.type === 'auth_invalid') {
            if (H.ha().signedIn && !ha.refreshTried) {
                // an access token can end early (Home Assistant restarted): renew it once
                ha.refreshTried = true;
                var old = ha.ws;
                ha.ws = null;
                try { old.close(); } catch (e) { /* closing anyway */ }
                H.freshToken(function () { haConnect(); }, true);
                return;
            }
            ha.authFailed = true;
            ha.status = H.ha().signedIn ? 'sign-in rejected, sign in again in Settings' : 'token rejected';
            try { ha.ws.close(); } catch (e) { /* closing anyway */ }
            renderWidgets();
            renderTabs();                          // the gear comes back, to sign in again
        } else if (msg.type === 'event' && msg.id === ha.subId) {
            haApplyEvent(msg.event || {});
        } else if (msg.type === 'event' && msg.id && (msg.id === wx.subDaily || msg.id === wx.subHourly)) {
            wxEvent(msg);
        } else if (msg.type === 'result' && ha.pending[msg.id]) {
            var cb = ha.pending[msg.id];
            delete ha.pending[msg.id];
            cb(msg.success, msg.result, msg.error);
        }
    }

    // ---------------------------------------------------- discovery

    function haDiscover(done) {
        var left = 6, devArea = {}, reg = [], regOk = false;
        function step() {
            if (--left > 0) { return; }
            each(reg, function (e) {
                ha.entityArea[e.entity_id] = e.area_id || devArea[e.device_id] || null;
                if (e.device_id) { ha.entityDevice[e.entity_id] = e.device_id; }
                if (e.hidden_by || e.disabled_by || e.entity_category) { ha.hidden[e.entity_id] = true; }
            });
            if (regOk) {
                ha.registry = {};
                each(reg, function (e) { ha.registry[e.entity_id] = e.disabled_by ? 'disabled' : 'on'; });
            } else {
                ha.registry = null;
            }
            if (!ha.all.length) { if (done) { done(); } return; }   // connection dropped mid-way; retry later
            ha.discovered = true;
            buildSuggestions();
            if (cfg.widgets === null) {
                cfg.widgets = defaultPicks();
                save('widgets');
            }
            haSubscribe();
            renderWidgets();
            pagesUpdate();                        // Calendar shows once Home Assistant has a calendar
            if (mode === 'picker') { renderPicker(); }
            if (done) { done(); }
        }
        haSend('get_states', {}, function (ok, result) {
            if (ok && result) {
                ha.all = result;
                ha.live = {};
                each(result, function (s) { ha.states[s.entity_id] = { state: s.state, attributes: s.attributes || {} }; ha.live[s.entity_id] = true; });
                onlineKeyCheck();
            }
            step();
        });
        haSend('config/area_registry/list', {}, function (ok, result) {
            if (ok && result) { each(result, function (a) { ha.areaName[a.area_id] = a.name; }); }
            step();
        });
        haSend('config/device_registry/list', {}, function (ok, result) {
            if (ok && result) { each(result, function (d) { if (d.area_id) { devArea[d.id] = d.area_id; } }); }
            step();
        });
        haSend('config/entity_registry/list', {}, function (ok, result) {
            if (ok && result) { reg = result; regOk = true; }
            step();
        });
        // RUNNING once every integration has had its go at starting; before that, missing entities may just be late
        haSend('get_config', {}, function (ok, result) {
            ha.running = !!(ok && result && (result.state === undefined || result.state === 'RUNNING'));
            step();
        });
        // The Energy dashboard knows exactly which sensors are your solar panels.
        haSend('energy/get_prefs', {}, function (ok, result) {
            ha.solarEnergy = [];
            ha.solarPower = [];
            ha.energyPrefs = ok && result ? result : (ok ? { energy_sources: [] } : ha.energyPrefs);
            setTimeout(enPrefsChanged, 0);
            if (ok && result && result.energy_sources) {
                each(result.energy_sources, function (src) {
                    if (src.type !== 'solar') { return; }
                    if (src.stat_rate) { ha.solarPower.push(src.stat_rate); }
                    if (src.stat_energy_from) { ha.solarEnergy.push(src.stat_energy_from); }
                });
            }
            step();
        });
    }

    function areaOf(eid) { var a = ha.entityArea[eid]; return a ? ha.areaName[a] || '' : ''; }

    function buildSuggestions() {
        var weather = [], temps = [], humid = [], lights = [], switches = [];
        var solarPower = ha.solarPower.slice(0), solarEnergy = ha.solarEnergy.slice(0);
        each(ha.all, function (s) {
            var eid = s.entity_id, d = domainOf(eid), a = s.attributes || {};
            var text = (a.friendly_name || '') + ' ' + eid;
            if (ha.hidden[eid] || !kindOf(eid)) { return; }
            if (d === 'weather') { weather.push(eid); }
            else if (d === 'sensor' && a.device_class === 'temperature' && !NOT_ROOM_TEMP.test(text)) { temps.push(eid); }
            else if (d === 'sensor' && a.device_class === 'humidity' && !NOT_ROOM_TEMP.test(text)) { humid.push(eid); }
            else if (d === 'sensor' && a.device_class === 'power' && SOLAR.test(text) && solarPower.indexOf(eid) < 0) { solarPower.push(eid); }
            else if (d === 'sensor' && a.device_class === 'energy' && SOLAR.test(text) && solarEnergy.indexOf(eid) < 0) { solarEnergy.push(eid); }
            else if (d === 'light') { lights.push(eid); }
            else if (d === 'switch' || d === 'input_boolean') { switches.push(eid); }
        });
        function withAreaFirst(list) {
            return list.sort(function (x, y) {
                var ax = areaOf(x) ? 0 : 1, ay = areaOf(y) ? 0 : 1;
                return ax - ay || (areaOf(x) + x < areaOf(y) + y ? -1 : 1);
            });
        }
        withAreaFirst(temps); withAreaFirst(humid); withAreaFirst(lights); withAreaFirst(switches);

        // Cameras: one per physical camera, preferring its light sub-stream; skip snapshot-only entities.
        var bestPerDevice = {}, cameras = [];
        each(ha.all, function (s) {
            var eid = s.entity_id, a = s.attributes || {};
            if (domainOf(eid) !== 'camera' || ha.hidden[eid]) { return; }
            var text = (a.friendly_name || '') + ' ' + eid;
            if (/snapshot/i.test(text)) { return; }
            var score = CAMERA_SUBSTREAM.test(text) ? 0 : (CAMERA_MAINSTREAM.test(text) ? 2 : 1);
            var dev = ha.entityDevice[eid] || eid;
            if (!bestPerDevice[dev] || score < bestPerDevice[dev].score) { bestPerDevice[dev] = { eid: eid, score: score }; }
        });
        each(keys(bestPerDevice), function (dev) { cameras.push(bestPerDevice[dev].eid); });
        withAreaFirst(cameras);

        ha.groups = { weather: weather, temps: temps, humid: humid, solarPower: solarPower,
            solarEnergy: solarEnergy, lights: lights, switches: switches, cameras: cameras };
        ha.suggested = [].concat(weather.slice(0, 1), temps.slice(0, 4), solarPower.slice(0, 2),
            solarEnergy.slice(0, 1), humid.slice(0, 2), cameras.slice(0, 4), lights.slice(0, 8), switches.slice(0, 6));
    }

    function defaultPicks() {
        // A first set for each page: sensors on Home, lights on Controls, every camera.
        var g = ha.groups, sensors = [];
        sensors = sensors.concat(g.weather.slice(0, 1), g.temps.slice(0, 4),
            g.solarPower.slice(0, 1), g.solarEnergy.slice(0, 1), g.humid.slice(0, 2));
        return sensors.slice(0, MAX_SENSORS).concat(g.lights.slice(0, 12), g.cameras.slice(0, MAX_CAMERAS));
    }

    function haSubscribe() {
        if (!ha.connected) { return; }
        var ids = selected().slice(0);
        if (cfg.theme === 'auto' && ids.indexOf('sun.sun') < 0) { ids.push('sun.sun'); }
        // the Weather page and the effects follow the weather entity and the sun; effects also read calendars
        each([weatherEid(), 'sun.sun'].concat(cfg.season !== 'off' ? calendarEids() : []).concat(screenOn(P_EN) ? enSocEids() : []), function (e) { if (e && ids.indexOf(e) < 0) { ids.push(e); } });
        if (onlineOn() && ha.states[HA_PEXELS]) { ids.push(HA_PEXELS); }      // a key changed in Home Assistant applies at once
        if (cfg.notify !== 'off') { ids.push(HA_NOTE); }
        wxSubscribe();
        if (ha.subId) {
            haSend('unsubscribe_events', { subscription: ha.subId });
            ha.subId = null;
        }
        if (!ids.length) { return; }
        var id = haSend('subscribe_entities', { entity_ids: ids }, function (ok, r, err) {
            if (!ok) { ha.status = 'subscribe failed: ' + (err && err.message); renderWidgets(); }
        });
        ha.subId = id;
    }

    // subscribe_entities sends compressed states: a = added, c = changed (+ / -), r = removed
    function haApplyEvent(ev) {
        var eid, k;
        if (ev.a) {
            for (eid in ev.a) {
                if (ev.a.hasOwnProperty(eid)) { ha.states[eid] = { state: ev.a[eid].s, attributes: ev.a[eid].a || {} }; }
            }
        }
        if (ev.c) {
            for (eid in ev.c) {
                if (!ev.c.hasOwnProperty(eid) || !ha.states[eid]) { continue; }
                var cur = ha.states[eid], diff = ev.c[eid];
                if (diff['+']) {
                    if (diff['+'].s !== undefined) { cur.state = diff['+'].s; }
                    if (diff['+'].a) { for (k in diff['+'].a) { if (diff['+'].a.hasOwnProperty(k)) { cur.attributes[k] = diff['+'].a[k]; } } }
                }
                if (diff['-'] && diff['-'].a) { each(diff['-'].a, function (name) { delete cur.attributes[name]; }); }
            }
        }
        if (ev.r) { each(ev.r, function (gone) { delete ha.states[gone]; if (ha.live) { delete ha.live[gone]; } }); }
        if (ev.a && ev.a[HA_NOTE]) { ntArrived(true); } else if (ev.c && ev.c[HA_NOTE]) { ntArrived(false); }
        renderWidgets();
        if (ev.a && selectedOf('camera').length) { refreshCamStills(); }
        if (cfg.season !== 'off') { updateFx(); }
        if (cfg.theme === 'auto') { applyTheme(); }
        if (en.data && page === P_EN) { renderEnergy(); }     // the battery's charge
        onlineKeyCheck();
        saveCacheSoon();
    }

    // ---------------------------------------------------- formatting

    var WEATHER = {
        'clear-night': 'Clear', cloudy: 'Cloudy', exceptional: 'Alert', fog: 'Fog', hail: 'Hail',
        lightning: 'Storm', 'lightning-rainy': 'Storm', partlycloudy: 'Partly cloudy', pouring: 'Heavy rain',
        rainy: 'Rain', snowy: 'Snow', 'snowy-rainy': 'Sleet', sunny: 'Sunny', windy: 'Windy', 'windy-variant': 'Windy'
    };

    function num(n, unit) {
        var a = Math.abs(n), d;
        if (unit === '°C' || unit === '°F' || unit === '°') { d = 1; }
        else if (/^(%|W|Wh|lx|ppm|dB|dBm)$/.test(unit)) { d = 0; }
        else { d = a >= 100 ? 0 : (a >= 1 ? 1 : 2); }
        var s = n.toFixed(d);
        if (d > 0 && unit !== '°C' && unit !== '°F' && unit !== '°') { s = s.replace(/\.?0+$/, ''); }
        return s;
    }

    // -> {value, unit, note, dim}
    function formatState(eid) {
        var st = ha.states[eid];
        if (!st) { return { value: '–', unit: '', note: '', dim: true }; }
        var s = st.state, a = st.attributes || {}, d = domainOf(eid), u, n;
        if (s === 'unavailable' || s === 'unknown') { return { value: '–', unit: '', note: '', dim: true }; }
        if (d === 'weather') {
            return { value: a.temperature !== undefined ? num(+a.temperature, '°') : '', unit: '°',
                note: WEATHER[s] || cap(s.replace(/-/g, ' ')) };
        }
        if (d === 'climate') {
            return { value: a.current_temperature !== undefined ? num(+a.current_temperature, '°') : '–', unit: '°',
                note: a.hvac_action ? cap(String(a.hvac_action).replace(/_/g, ' ')) : '' };
        }
        if (d === 'binary_sensor') {
            var on = s === 'on', dc = a.device_class;
            var pair = /door|window|opening|garage/.test(dc || '') ? ['Open', 'Closed']
                : /motion|occupancy|presence/.test(dc || '') ? ['Detected', 'Clear']
                : dc === 'moisture' ? ['Wet', 'Dry'] : ['On', 'Off'];
            return { value: on ? pair[0] : pair[1], unit: '', note: '', text: true };
        }
        n = parseFloat(s);
        u = a.unit_of_measurement || '';
        if (isNaN(n) || !/^-?[\d.]+(e[-+]?\d+)?$/i.test(s)) { return { value: cap(s), unit: '', note: '', text: true }; }
        if (u === 'W' && Math.abs(n) >= 1000) { n = n / 1000; u = 'kW'; }
        if (u === 'Wh' && Math.abs(n) >= 1000) { n = n / 1000; u = 'kWh'; }
        if (u === '°C' || u === '°F') { return { value: num(n, u), unit: '°', note: '' }; }
        return { value: num(n, u), unit: u, note: '' };
    }

    var GENERIC = /^(temperature|temp|sensor|thermometer|climate|thermostat|lights?|switch|plug|socket)$/i;   // "humidity" stays, so it isn't mistaken for the temperature

    function displayName(eid) {
        var st = ha.states[eid];
        var name = (st && st.attributes && st.attributes.friendly_name) || cap(eid.split('.')[1].replace(/_/g, ' '));
        var area = areaOf(eid);
        // the default name of HA's weather integrations says nothing on a screen
        if (domainOf(eid) === 'weather' && /^(forecast\b.*|home|weather)$/i.test(name)) { return 'Outside'; }
        if (domainOf(eid) === 'camera') { return name.replace(CAMERA_SUFFIX, '') || area || name; }
        if (area && name.toLowerCase().indexOf(area.toLowerCase()) === 0) {
            var rest = name.slice(area.length).replace(/^[\s\-:]+/, '');
            if (!rest || GENERIC.test(rest)) { return area; }
            if (kindOf(eid) === 'button') { return rest; }
        }
        if (area && GENERIC.test(name)) { return area; }
        return name;
    }

    function isOn(eid) {
        var st = ha.states[eid];
        return !!st && st.state === 'on';
    }

    // A light can be dimmed unless Home Assistant says it only does on/off.
    function isDimmable(eid) {
        if (domainOf(eid) !== 'light') { return false; }
        var st = ha.states[eid], a = (st && st.attributes) || {};
        var modes = a.supported_color_modes;
        if (modes && modes.length) { return !(modes.length === 1 && modes[0] === 'onoff'); }
        return a.brightness !== undefined && a.brightness !== null;
    }

    // 0 to 100; 0 when off.
    function brightnessPct(eid) {
        var st = ha.states[eid];
        if (!st || st.state !== 'on') { return 0; }
        var b = st.attributes && st.attributes.brightness;
        return (b === undefined || b === null) ? 100 : Math.max(1, Math.round(b / 2.55));
    }

    // ================================================================== pages
    //
    // Three pages side by side that slide: Home (clock and sensor cards), Controls (lights
    // and switches as tiles, grouped by room) and Cameras (stills in a grid that adapts to
    // how many there are). Right on the last item, Left on the first, or OK on the round
    // arrows at the screen edges, slides to the next page.

    // A page's number is its identity (and its place in #pages); ORDER is what's shown, left to right
    // (Settings > Screens). Home is always there and always first.
    var PAGE_NAMES = ['Home', 'Controls', 'Weather', 'Cameras', 'Music', 'Energy', 'Media', 'Calendar'];
    var PAGE_KEYS = ['home', 'controls', 'weather', 'cameras', 'music', 'energy', 'media', 'calendar'];
    var P_HOME = 0, P_CTL = 1, P_WX = 2, P_CAM = 3;
    var ORDER = [0, 1, 2, 3];
    var tabFocus = null;      // the toolbar at the top has the focus: 0 = the gear, 1.. = ORDER[n - 1]
    var tabsSig = '';
    var page = 0;
    var sel = ['none', null, null, null, null, null, null, null];   // focus per page: 'none', 'edge:l', 'edge:r', 'eid:<id>', 'cam:<id>', 'day:<n>', 'mus', 'med'
    var selBeforeEdge = [null, null, null, null, null, null, null, null];
    var pageTimer = null;

    function pos(p) { return ORDER.indexOf(p); }
    function hasSide(p, side) { var i = pos(p); return side === 'l' ? i > 0 : i >= 0 && i < ORDER.length - 1; }
    function neighbor(p, dir) { return ORDER[pos(p) + dir]; }

    // Every screen in the chosen order (shown or not). Home is first unless you moved it; an order
    // saved before Home could move doesn't list it, so it goes in front.
    function screensList() {
        var out = [], seen = {}, i;
        each(cfg.screens || [], function (k) { i = PAGE_KEYS.indexOf(k); if (i >= 0 && !seen[i]) { seen[i] = true; out.push(i); } });
        if (!seen[P_HOME]) { seen[P_HOME] = true; out.unshift(P_HOME); }
        for (i = 1; i < PAGE_KEYS.length; i++) { if (!seen[i]) { out.push(i); } }
        return out;
    }

    function screenOn(p) { return (cfg.screensOff || []).indexOf(PAGE_KEYS[p]) < 0; }

    // A screen that's ticked and can show now (Energy needs an Energy dashboard).
    function screenShows(p, off) {
        return (off || cfg.screensOff || []).indexOf(PAGE_KEYS[p]) < 0 && (p !== P_EN || en.known) && (p !== P_CAL || calEids().length > 0);
    }

    function computeOrder() {
        var o = [];
        each(screensList(), function (p) { if (screenShows(p)) { o.push(p); } });
        return o.length ? o : [P_HOME];       // never nothing: Home, if every screen that's ticked can't show
    }

    var PAGE_W = 1080;      // the stage's width: one page

    // The first screen: where Haven opens and where Back leads.
    function startPage() { return ORDER[0]; }

    // Puts every shown page at its slot in the strip; the others are taken out.
    function pagesUpdate() {
        ORDER = computeOrder();
        each(document.querySelectorAll('#pages .page'), function (el, i) {
            var at = pos(i);
            el.style.display = at < 0 ? 'none' : '';
            if (at >= 0) { el.style.left = (at * PAGE_W) + 'px'; }
            el.style.visibility = i === page ? 'visible' : 'hidden';
        });
        if (pos(page) < 0) {
            page = -1;
            if (tabFocus !== null) { tabFocus = 1; }
            showPage(startPage());
        } else {
            $('pages').style.transform = 'translate3d(' + (-PAGE_W * pos(page)) + 'px,0,0)';
            if (tabFocus !== null) { tabFocus = Math.min(tabFocus, ORDER.length); }
        }
        renderChrome();
        applyFocus();
    }

    function showPage(p) {
        if (pos(p) < 0 || p === page) { return; }
        var dir = pos(p) > pos(page) ? 1 : -1;
        page = p;
        var s = sel[p];
        if (!s || s.indexOf('edge:') === 0 || (p > 0 && !itemByKey(p, s))) {
            var items = itemsOf(p);
            sel[p] = p === 0 ? 'none'
                : (items.length ? items[0].key : 'edge:' + (hasSide(p, dir > 0 ? 'r' : 'l') ? (dir > 0 ? 'r' : 'l') : (dir > 0 ? 'l' : 'r')));
        }
        each(document.querySelectorAll('#pages .page'), function (el) { el.style.visibility = 'visible'; });
        $('pages').style.transform = 'translate3d(' + (-PAGE_W * pos(p)) + 'px,0,0)';
        clearTimeout(pageTimer);
        pageTimer = setTimeout(function () {       // only the visible page stays drawn
            each(document.querySelectorAll('#pages .page'), function (el, i) { el.style.visibility = i === page ? 'visible' : 'hidden'; });
        }, 450);
        renderChrome();
        renderWidgets();
        refreshCamStills();
        updateFx();
        if (p === P_MUS) { musLoad(false); }
        if (p === P_MED) { medLoad(false); }
        if (p === P_EN) { enLoad(false); }
        if (p === P_CAL) { calLoad(false); }
        enAnimate();
    }

    // Toolbar (gear and tabs), dots, edge arrows and the darker veil behind the other pages.
    // The toolbar is rebuilt only when the screens change; focus and the current page are classes.
    function renderChrome() {
        var sig = ORDER.join(',');
        if (sig !== tabsSig) {
            tabsSig = sig;
            var t = '<div class="tab gear">' + GLYPHS.gear + '</div>', d = '';
            each(ORDER, function (p) { t += '<div class="tab">' + PAGE_NAMES[p] + '</div>'; d += '<i></i>'; });
            $('tabs').innerHTML = t;
            $('dots').innerHTML = d;
        }
        renderTabs();
        $('veil').className = page ? 'on' : '';
        $('edgeL').innerHTML = '<span class="chev">&lsaquo;</span><span class="lbl">' + (PAGE_NAMES[neighbor(page, -1)] || '') + '</span>';
        $('edgeR').innerHTML = '<span class="lbl">' + (PAGE_NAMES[neighbor(page, 1)] || '') + '</span><span class="chev">&rsaquo;</span>';
        musMini();
    }

    function renderTabs() {
        var tabs = $('tabs').children, dots = $('dots').children, i, c;
        for (i = 0; i < tabs.length; i++) {
            c = 'tab' + (i === 0 ? ' gear' + (gearHidden() ? ' off' : '') : '') + (i > 0 && ORDER[i - 1] === page ? ' on' : '') + (tabFocus === i ? ' focused' : '');
            if (tabs[i].className !== c) { tabs[i].className = c; }
        }
        for (i = 0; i < dots.length; i++) { c = ORDER[i] === page ? 'on' : ''; if (dots[i].className !== c) { dots[i].className = c; } }
        c = tabFocus !== null ? 'nav' : '';
        if ($('tabs').className !== c) { $('tabs').className = c; }
    }

    // Up from the top of any page: the toolbar, on the current page's tab.
    function toTabs() {
        tabFocus = pos(page) + 1;
        applyFocus();
    }

    // Can Down / OK from the toolbar land on something on this page?
    function pageCanFocus(p) {
        if (p === P_HOME) { return sensorsFocusable(); }
        if (p === P_MUS) { return musHasFocus(); }
        if (p === P_MED) { return medHasFocus(); }
        return itemsOf(p).length > 0;
    }

    function leaveTabs() {
        var p = page;
        if (!pageCanFocus(p)) { return; }
        tabFocus = null;
        if (p === P_HOME) {
            if (String(sel[0]).indexOf('sen:') !== 0 || !itemByKey(0, sel[0])) { senEnter(); return; }
        } else if (p === P_MUS) {
            sel[p] = 'mus';
        } else if (p === P_MED) {
            sel[p] = 'med';
        } else if (!sel[p] || sel[p].indexOf('edge:') === 0 || !itemByKey(p, sel[p])) {
            var back = selBeforeEdge[p] && itemByKey(p, selBeforeEdge[p]) ? selBeforeEdge[p] : itemsOf(p)[0].key;
            sel[p] = back;
        }
        applyFocus();
    }

    // The focus was put on the toolbar only because the page had nothing yet: it goes into the page
    // once it has something, unless you've used the toolbar since.
    var tabParked = false;
    function unpark() {
        if (tabParked && tabFocus !== null && mode === 'dock') { tabFocus = null; }
        tabParked = false;
    }

    function onTabsKey(k) {
        var n = ORDER.length + 1;
        tabParked = false;
        if (k === KEY.LEFT || k === KEY.RIGHT) {
            var to = tabFocus + (k === KEY.LEFT ? -1 : 1);
            if (to < (gearHidden() ? 1 : 0) || to >= n) { return true; }
            tabFocus = to;
            if (to > 0 && ORDER[to - 1] !== page) { showPage(ORDER[to - 1]); } else { applyFocus(); }
        } else if (k === KEY.ENTER) {
            if (tabFocus === 0) { openSettings(); } else { leaveTabs(); }
        } else if (k === KEY.DOWN) {
            leaveTabs();
        } else if (isBack(k)) {
            if (page !== startPage()) { tabFocus = 1; showPage(startPage()); } else { leaveTabs(); }
        } else if (k !== KEY.UP) {
            return false;
        }
        return true;
    }

    // Focusable items of a page, in the page's own coordinates (unaffected by scrolling).
    function itemsOf(p) {
        var out = [];
        if (p === P_MUS) { return musHasFocus() ? [{ key: 'mus', el: $('musArea'), x: 0, y: 0, w: 1, h: 1 }] : []; }
        if (p === P_MED) { return medHasFocus() ? [{ key: 'med', el: $('medArea'), x: 0, y: 0, w: 1, h: 1 }] : []; }
        var nodes = p === P_CTL ? document.querySelectorAll('#ctlTrack .ctl') : p === P_CAM ? document.querySelectorAll('#camArea .camtile')
            : p === P_WX ? document.querySelectorAll('#wxArea .wday') : p === P_HOME && sensorsFocusable() ? document.querySelectorAll('#sensors .scard') : [];
        each(nodes, function (el) {
            out.push({ key: el.getAttribute('data-key'), el: el, x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight });
        });
        return out;
    }

    function itemByKey(p, key) {
        var items = itemsOf(p);
        for (var i = 0; i < items.length; i++) { if (items[i].key === key) { return items[i]; } }
        return null;
    }

    function applyFocus() {
        if (tabFocus === null && page === P_HOME && mode === 'dock' && !homeHasFocus()) { tabFocus = pos(P_HOME) + 1; }
        // an arrow toward a side that has no screen (the only screen shown, with nothing on it yet): the toolbar
        var es = String(sel[page] || '');
        if (tabFocus === null && page !== P_HOME && mode === 'dock' && es.indexOf('edge:') === 0 && !hasSide(page, es.slice(5))) {
            tabFocus = pos(page) + 1;
            tabParked = true;
        }
        var s = tabFocus === null ? sel[page] : null;   // on the toolbar, nothing on the page shows focus
        renderTabs();
        $('edgeL').className = 'edge l' + (hasSide(page, 'l') ? '' : ' off') + (s === 'edge:l' ? ' focused' : '');
        $('edgeR').className = 'edge r' + (hasSide(page, 'r') ? '' : ' off') + (s === 'edge:r' ? ' focused' : '');
        each(document.querySelectorAll('#ctlTrack .ctl'), function (el) { setFocused(el, page === P_CTL && el.getAttribute('data-key') === s); });
        each(document.querySelectorAll('#camArea .camtile'), function (el) { setFocused(el, page === P_CAM && el.getAttribute('data-key') === s); });
        each(document.querySelectorAll('#wxArea .wday'), function (el) { setFocused(el, page === P_WX && el.getAttribute('data-key') === s); });
        each(document.querySelectorAll('#sensors .scard'), function (el) { setFocused(el, page === P_HOME && el.getAttribute('data-key') === s); });
        if (page === P_HOME) { scrollSensors(); }
        if (page === 1) { scrollControls(); }
        if (page === P_WX) { wxFollowFocus(); }
        musApplyFocus();
        medApplyFocus();
    }

    function toEdge(side) {
        if (!hasSide(page, side)) { return; }
        if (sel[page] && sel[page].indexOf('edge:') !== 0) { selBeforeEdge[page] = sel[page]; }
        sel[page] = 'edge:' + side;
        applyFocus();
    }

    // Arrow keys on Controls and Cameras: the nearest item in that direction. Left / Right
    // stay in the same row; past the end of a row they go to the round arrow at the edge.
    function moveSpatial(dx, dy) {
        var items = itemsOf(page), cur = null, best = null, bestScore = 1e9;
        each(items, function (it) { if (it.key === sel[page]) { cur = it; } });
        if (!cur) {
            if (items.length) { sel[page] = items[0].key; applyFocus(); }
            else if (dx) { toEdge(dx > 0 ? 'r' : 'l'); }
            return;
        }
        var cx = cur.x + cur.w / 2, cy = cur.y + cur.h / 2;
        each(items, function (it) {
            if (it === cur) { return; }
            var ix = it.x + it.w / 2, iy = it.y + it.h / 2, score;
            if (dx) {
                if ((ix - cx) * dx <= 4) { return; }
                if (!(it.y < cur.y + cur.h - 4 && it.y + it.h > cur.y + 4)) { return; }   // same row only
                score = Math.abs(ix - cx);
            } else {
                if ((iy - cy) * dy <= 4) { return; }
                var sameColumn = it.x < cur.x + cur.w - 4 && it.x + it.w > cur.x + 4;
                score = Math.abs(iy - cy) + (sameColumn ? 0 : 1000) + Math.abs(ix - cx) * 0.5;
            }
            if (score < bestScore) { bestScore = score; best = it; }
        });
        if (best) { sel[page] = best.key; applyFocus(); }
        else if (dx) { toEdge(dx > 0 ? 'r' : 'l'); }
        else if (dy < 0) { toTabs(); }                                  // top row: up to the toolbar
    }

    // Keys while the pages are showing (no panel open). Returns false if not used.
    function onPageKey(k) {
        if (tabFocus !== null) { return onTabsKey(k); }
        var s = sel[page] || '';
        if (s.indexOf('edge:') === 0) {
            var right = s === 'edge:r';
            if (k === KEY.ENTER || (right && k === KEY.RIGHT) || (!right && k === KEY.LEFT)) { showPage(neighbor(page, right ? 1 : -1)); }
            else if ((right && k === KEY.LEFT) || (!right && k === KEY.RIGHT)) {
                sel[page] = selBeforeEdge[page] && (page === 0 || itemByKey(page, selBeforeEdge[page])) ? selBeforeEdge[page]
                    : (page === 0 ? 'none' : (itemsOf(page)[0] || {}).key || s);
                applyFocus();
            } else if (isBack(k) && page !== startPage()) { showPage(startPage()); }
            else if (k === KEY.UP) { toTabs(); }
            else if (k !== KEY.DOWN) { return false; }
            return true;
        }
        if (page === P_MUS) { return onMusKey(k); }
        if (page === P_MED) { return onMedKey(k); }
        if (page === 0 && s.indexOf('sen:') === 0) {
            if (k === KEY.LEFT) { moveSpatial(-1, 0); }
            else if (k === KEY.RIGHT) { moveSpatial(1, 0); }
            else if (k === KEY.UP) { moveSpatial(0, -1); }
            else if (k === KEY.DOWN) { moveSpatial(0, 1); }
            else if (k === KEY.ENTER) { /* sensor cards only show values */ }
            else if (isBack(k)) { sel[0] = 'none'; applyFocus(); }
            else { return false; }
            return true;
        }
        if (page === 0) {
            if (k === KEY.LEFT) { toEdge('l'); }
            else if (k === KEY.RIGHT) { toEdge('r'); }
            else if (k === KEY.UP || k === KEY.DOWN) { if (sensorsFocusable()) { senEnter(); } else { toTabs(); } }
            else if (isBack(k)) { showPage(startPage()); }
            else { return false; }
            return true;
        }
        if (k === KEY.LEFT) { moveSpatial(-1, 0); }
        else if (k === KEY.RIGHT) { moveSpatial(1, 0); }
        else if (k === KEY.UP) { moveSpatial(0, -1); }
        else if (k === KEY.DOWN) { moveSpatial(0, 1); }
        else if (isBack(k)) { showPage(startPage()); }
        else if (page === 1 && k === KEY.ENTER) { if (s.indexOf('eid:') === 0) { toggleEid(s.slice(4)); } }
        else if (page === 1 && k === KEY.PAGE_UP) { nudgeBrightness(1); }
        else if (page === 1 && k === KEY.PAGE_DOWN) { nudgeBrightness(-1); }
        else if (page === P_CAM && k === KEY.ENTER) { if (s.indexOf('cam:') === 0) { openCamera(s.slice(4)); } }
        else { return false; }
        return true;
    }

    function emptyHtml(what, where) {
        var why = !H.ha().token ? esc(signInHint('use it here'))
            : 'Choose ' + what + ' in Settings &gt; Home Assistant widgets. They appear on this page' + where + '.';
        return '<div class="empty">' + why + '</div>';
    }

    // ---------------------------------------------------- rendering

    function renderWidgets() {
        var stale = !ha.connected;
        $('haStatus').textContent = stale && H.ha().token ? (ha.authFailed ? 'Home Assistant token rejected' : 'Home Assistant offline') : '';
        $('haStatus').className = $('haStatus').textContent ? 'show' : '';
        renderHome(stale);
        renderControls(stale);
        renderCameras(stale);
        renderWeather(stale);
        // arrived (at start-up, say) while the page had nothing to focus, so the focus went to the
        // arrow at the side: its first item, now that it has one
        if (page !== P_HOME && page !== P_MUS && page !== P_MED && String(sel[page] || '').indexOf('edge:') === 0 && !selBeforeEdge[page]) {
            var first = itemsOf(page)[0];
            if (first) { sel[page] = first.key; unpark(); }
        }
        applyFocus();
    }

    // Home: up to 30 sensor cards, three to a row, as many rows as the page is tall.
    function signInHint(what) { return 'Sign in to Home Assistant in Settings > Home Assistant sign-in to ' + what + '.'; }

    var SEN_COLS = 3, SEN_ROW_H = 168, homeHtml = '', senTop = 0;

    // Sensors are on Home unless Settings > Sensors location puts them on Controls.
    function homeSensors() { return cfg.senLoc === 'controls' ? [] : selectedOf('sensor').slice(0, MAX_SENSORS); }
    function ctlSensors() { return cfg.senLoc === 'controls' ? selectedOf('sensor').slice(0, MAX_SENSORS) : []; }
    function sensorRows() { return Math.ceil(homeSensors().length / SEN_COLS); }
    // Box sizes that change only with the window: measured once, forgotten when it's resized
    // (layoutChanged), so render loops and swipes don't force a layout each time.
    var lay = {};
    function boxH(id, dflt) {
        if (!lay[id]) { var el = $(id); lay[id] = el ? el.clientHeight : 0; }
        return lay[id] || dflt;
    }
    function layoutChanged() {
        lay = {};
        if ($('musTrack')) { musScroll(); }        // the drawn lists hold as many rows as now fit
        if ($('medTrack')) { medRenderGrid(); }
    }

    function sensorRowsVisible() { return Math.max(1, Math.floor((boxH('senBox', 600) - 20) / SEN_ROW_H)); }
    function sensorsFocusable() { return !$('senBox').hidden && sensorRows() > sensorRowsVisible(); }

    function homeHasFocus() {
        var s = sel[0] || '';
        if (s.indexOf('sen:') === 0) { return sensorsFocusable() && !!itemByKey(0, s); }
        return s.indexOf('edge:') === 0;
    }

    // Into the sensor cards: the first card of the top row that's showing.
    function senEnter() {
        var items = itemsOf(0), best = null;
        if (!items.length) { toTabs(); return; }
        each(items, function (it) { if (!best && Math.round(it.y / SEN_ROW_H) === senTop) { best = it; } });
        sel[0] = (best || items[0]).key;
        applyFocus();
    }

    // The cards scroll under the finger; a keyboard's focus is scrolled into view.
    function scrollSensors() {
        var box = $('senBox'), s = sel[0] || '', it = s.indexOf('sen:') === 0 && tabFocus === null ? itemByKey(0, s) : null;
        var c = 'nodock' + (/stale/.test(box.className) ? ' stale' : '');
        if (box.className !== c) { box.className = c; }
        senTop = Math.round(box.scrollTop / SEN_ROW_H);
        if (!it || !lastKeyWasKey) { return; }
        keepInView(box, it.y, it.y + it.h + 40);
    }

    function renderHome(stale) {
        var sensors = homeSensors(), html = '', anyKnown = false;
        var focusKey = tabFocus === null && page === P_HOME ? sel[0] : null;
        each(sensors, function (eid) {
            var f = formatState(eid);
            if (ha.states[eid]) { anyKnown = true; }
            html += '<div class="scard' + (f.dim ? ' dim' : '') + (f.text ? ' text' : '') + ('sen:' + eid === focusKey ? ' focused' : '') +
                '" data-key="sen:' + esc(eid) + '">' +
                '<div class="val">' + esc(f.value) + (f.unit === '°' ? '°' : (f.unit ? '<span class="unit">' + esc(f.unit) + '</span>' : '')) + '</div>' +
                '<div class="name">' + esc(displayName(eid)) + (f.note ? ' <span class="note">' + esc(f.note) + '</span>' : '') + '</div></div>';
        });
        if (html !== homeHtml) { homeHtml = html; $('sensors').innerHTML = html; }   // unchanged values: nothing redrawn
        var box = $('senBox');
        box.hidden = !sensors.length || !anyKnown;
        box.className = box.className.replace(/\s*stale/g, '') + (stale ? ' stale' : '');
        if (String(sel[0]).indexOf('sen:') === 0 && !sensorsFocusable()) { sel[0] = 'none'; }
        scrollSensors();
    }

    // ---------------------------------------------------- Controls page

    function ctlIcon(eid) {
        var d = domainOf(eid);
        if (RUN_DOMAINS[d]) { return RUN_DOMAINS[d].glyph; }
        return d === 'light' ? 'bulb' : d === 'fan' ? 'fan' : 'power';
    }

    // When a scene, script or button last ran: "20:15" today, "27 Oct" before; '' if never or unreadable.
    function runWhen(iso) {
        if (!iso || iso === 'unknown') { return ''; }
        var t = Date.parse(String(iso).replace(/(\.\d{3})\d+/, '$1'));     // HA sends microseconds
        if (isNaN(t)) { return ''; }
        var d = new Date(t), now = new Date();
        return d.toDateString() === now.toDateString() ? hhmm(d) : d.getDate() + ' ' + MONTHS[d.getMonth()].slice(0, 3);
    }

    function runState(eid) {
        var st = ha.states[eid], r = runOf(eid);
        if (st.state === 'unavailable') { return 'Unavailable'; }
        if (domainOf(eid) === 'script' && st.state === 'on') { return 'Running'; }
        var when = runWhen(domainOf(eid) === 'script' ? (st.attributes || {}).last_triggered : st.state);
        return when ? r.did + ' ' + when : 'Not used yet';
    }

    function ctlState(eid) {
        var st = ha.states[eid];
        if (!st) { return '–'; }
        if (runOf(eid)) { return runState(eid); }
        if (st.state === 'unavailable' || st.state === 'unknown') { return 'Unavailable'; }
        if (st.state === 'on') { return isDimmable(eid) ? 'On · ' + brightnessPct(eid) + '%' : 'On'; }
        if (st.state === 'off') { return 'Off'; }
        return cap(st.state);
    }

    // Rooms A to Z (no room last, as "Other"), buttons in the order you picked them.
    function roomsOf(eids) {
        var byArea = {}, names = [];
        each(eids, function (eid) {
            var a = areaOf(eid) || '';
            if (!byArea[a]) { byArea[a] = []; names.push(a); }
            byArea[a].push(eid);
        });
        names.sort(function (x, y) {
            if (!x) { return 1; }
            if (!y) { return -1; }
            return x.toLowerCase() < y.toLowerCase() ? -1 : 1;
        });
        var out = [];
        each(names, function (a) { out.push({ name: a || 'Other', eids: byArea[a] }); });
        return out;
    }

    // A sensor's name on Controls, where its room is the heading: "Living Room Temperature" is
    // "Temperature" there (on Home it's "Living Room").
    function ctlSensorName(eid) {
        var st = ha.states[eid], a = (st && st.attributes) || {}, area = areaOf(eid);
        var name = a.friendly_name || cap(eid.split('.')[1].replace(/_/g, ' '));
        if (domainOf(eid) === 'weather' && /^(forecast\b.*|home|weather)$/i.test(name)) { return 'Outside'; }
        if (area && name.toLowerCase().indexOf(area.toLowerCase()) === 0) {
            var rest = name.slice(area.length).replace(/^[\s\-:]+/, '');
            if (rest) { return cap(rest); }
            if (a.device_class) { return cap(String(a.device_class).replace(/_/g, ' ')); }
            return domainOf(eid) === 'climate' ? 'Thermostat' : name;
        }
        return name;
    }

    // A sensor as a Controls tile: the value large, the name and any note below. OK and CH do nothing on it.
    function ctlSensorTile(eid, focused) {
        var f = formatState(eid);
        return '<div class="ctl sen' + (f.dim ? ' unav' : '') + (f.text ? ' text' : '') + (focused ? ' focused' : '') +
            '" data-key="sen:' + esc(eid) + '"><div class="sv">' + esc(f.value) +
            (f.unit === '°' ? '°' : (f.unit ? '<span class="unit">' + esc(f.unit) + '</span>' : '')) + '</div>' +
            '<div class="txt"><div class="nm">' + esc(ctlSensorName(eid)) + '</div><div class="st">' + esc(f.note || '') + '</div></div></div>';
    }

    // Redrawn only when something on it changed, with the focused tile already marked: a fresh
    // tile without the mark would shrink and grow again (a second bounce) on every HA update.
    var ctlHtml = '';

    function renderControls(stale) {
        var buttons = selectedOf('button').slice(0, MAX_BUTTONS), sensors = ctlSensors(), html = '';
        var focusKey = tabFocus === null && page === P_CTL ? sel[1] : null, isSensor = {};
        each(sensors, function (eid) { isSensor[eid] = true; });
        if (!buttons.length && !sensors.length) {
            html = emptyHtml(cfg.senLoc === 'controls' ? 'sensors, lights and switches' : 'lights and switches', '');
        } else {
            each(roomsOf(buttons.concat(sensors)), function (room) {     // in each room: lights and switches, then sensors
                html += '<div class="room"><h3>' + esc(room.name) + '</h3><div class="ts">';
                each(room.eids, function (eid) {
                    if (isSensor[eid]) { html += ctlSensorTile(eid, 'sen:' + eid === focusKey); return; }
                    var st = ha.states[eid];
                    var unav = !st || st.state === 'unavailable';
                    var on = isOn(eid), dimmable = !unav && isDimmable(eid);
                    html += '<div class="ctl' + (on ? ' on' : '') + (unav ? ' unav' : '') + (dimmable ? ' dimmable' : '') +
                        (ranUntil[eid] > Date.now() ? ' ran' : '') +
                        ('eid:' + eid === focusKey ? ' focused' : '') +
                        '" data-key="eid:' + esc(eid) + '"><div class="ic">' + GLYPHS[ctlIcon(eid)] + '</div>' +
                        '<div class="txt"><div class="nm">' + esc(displayName(eid)) + '</div><div class="st">' + esc(ctlState(eid)) + '</div></div>' +
                        (dimmable && on ? '<div class="bar"><b style="width:' + brightnessPct(eid) + '%"></b></div>' : '') + '</div>';
                });
                html += '</div></div>';
            });
        }
        if (html !== ctlHtml) { ctlHtml = html; $('ctlTrack').innerHTML = html; }
        $('ctlArea').className = $('ctlArea').className.replace(/\s*stale/g, '') + (stale ? ' stale' : '');
        var s = sel[1];
        if (s && (s.indexOf('eid:') === 0 || s.indexOf('sen:') === 0) && !itemByKey(1, s)) { sel[1] = null; }
        if (!sel[1] && page === 1) {
            var items = itemsOf(1);
            sel[1] = items.length ? items[0].key : 'edge:r';
        }
    }

    // Keeps the focused tile (and its room title) in view; fades the edge where more rows continue.
    // The area scrolls under the finger; a keyboard's focus is scrolled into view (with its room title).
    function scrollControls() {
        var box = $('ctlArea');
        var it = tabFocus === null && sel[1] && (sel[1].indexOf('eid:') === 0 || sel[1].indexOf('sen:') === 0) ? itemByKey(1, sel[1]) : null;
        if (!it || !lastKeyWasKey) { return; }
        var room = it.el.parentNode.parentNode;
        keepInView(box, (it.y - room.offsetTop < 80 ? room.offsetTop : it.y) + 16, it.y + it.h + 40);
    }

    // One-time tip the first time a dimmable light is focused on Controls.
    // Dimming has no touch control yet (Page Up / Page Down on a keyboard), so no hint for now.

    // ---------------------------------------------------- weather page
    //
    // The 4th page: the weather entity's forecast from Home Assistant (weather/subscribe_forecast:
    // daily, plus hourly for style B). Settings > Weather style:
    //   A  a large card for now or the focused day, and seven day columns
    //   B  now or the focused day on top, the next 24 hours as a chart, and the week as a strip
    // Left / Right move along the days and the large card follows. Units come from Home Assistant.

    var wx = { eid: null, daily: null, hourly: null, subDaily: null, subHourly: null, hourlyFailed: false, dailyError: '', html: '', heroDay: -1 };

    function wxSubscribe() {
        var eid = weatherEid();
        if (eid !== wx.eid) {
            wxUnsubscribe();
            wx.eid = eid;
            wx.daily = wx.hourly = null;
            wx.hourlyFailed = false;
            wx.dailyError = '';
            renderWeather(!ha.connected);
        }
        if (!eid || !ha.connected) { return; }
        if (!wx.subDaily && !wx.dailyError) { wx.subDaily = wxSub(eid, 'daily'); }
        if (cfg.wxStyle === 'b' && !wx.subHourly && !wx.hourlyFailed) { wx.subHourly = wxSub(eid, 'hourly'); }
        if (cfg.wxStyle !== 'b' && wx.subHourly) {
            haSend('unsubscribe_events', { subscription: wx.subHourly });
            wx.subHourly = null;
            wx.hourly = null;
        }
    }

    function wxSub(eid, type) {
        return haSend('weather/subscribe_forecast', { entity_id: eid, forecast_type: type }, function (ok, r, err) {
            if (ok || !ha.connected) { return; }                    // a dropped connection is not "no forecast"
            if (type === 'hourly') { wx.hourlyFailed = true; wx.subHourly = null; }
            else { wx.dailyError = (err && err.message) || 'no forecast'; wx.subDaily = null; }
            renderWeather(false);
        });
    }

    function wxUnsubscribe() {
        each([wx.subDaily, wx.subHourly], function (id) { if (id && ha.connected) { haSend('unsubscribe_events', { subscription: id }); } });
        wx.subDaily = wx.subHourly = null;
    }

    function wxEvent(msg) {
        var list = (msg.event && msg.event.forecast) || [];
        if (msg.id === wx.subDaily) { wx.daily = list; } else { wx.hourly = list; }
        renderWeather(!ha.connected);
    }

    // ---------------------------------------------------- icons (classes carry the colours, per theme)

    function wxSunSvg(cx, cy, r) {
        var s = '<circle class="wi-sun" cx="' + cx + '" cy="' + cy + '" r="' + r + '"/>';
        for (var i = 0; i < 8; i++) {
            var a = i * Math.PI / 4, c = Math.cos(a), si = Math.sin(a);
            s += '<line class="wi-ray" x1="' + n1(cx + c * (r + 6)) + '" y1="' + n1(cy + si * (r + 6)) + '" x2="' + n1(cx + c * (r + 13)) +
                '" y2="' + n1(cy + si * (r + 13)) + '"/>';
        }
        return s;
    }

    function wxCloudSvg(x, y, s, cls) {
        return '<path class="' + (cls || 'wi-cloud') + '" transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M14 40h44a14 14 0 0 0 1-28 20 20 0 0 0-38-4A16 16 0 0 0 14 40z"/>';
    }

    function wxLinesSvg(n, x0, y0, len, slant) {
        var s = '';
        for (var i = 0; i < n; i++) {
            var x = x0 + i * (n > 3 ? 11 : 15);
            s += '<line class="wi-rain" x1="' + x + '" y1="' + y0 + '" x2="' + (x - slant) + '" y2="' + (y0 + len) + '"/>';
        }
        return s;
    }

    function wxIcon(cond) {
        var b;
        if (cond === 'sunny') { b = wxSunSvg(50, 50, 20); }
        else if (cond === 'clear-night') { b = '<path class="wi-sun" d="M62 18a30 30 0 1 0 22 46A26 26 0 0 1 62 18z"/>'; }
        else if (cond === 'partlycloudy') { b = wxSunSvg(36, 36, 15) + wxCloudSvg(18, 38, 0.95); }
        else if (cond === 'rainy') { b = wxCloudSvg(12, 14, 1) + wxLinesSvg(3, 34, 64, 16, 5); }
        else if (cond === 'pouring') { b = wxCloudSvg(12, 14, 1) + wxLinesSvg(5, 28, 62, 22, 6); }
        else if (cond === 'lightning' || cond === 'lightning-rainy') {
            b = wxCloudSvg(12, 14, 1) + '<path class="wi-sun" d="M50 56h12l-8 14h10L46 92l6-16h-9z"/>' + (cond === 'lightning-rainy' ? wxLinesSvg(2, 30, 64, 14, 4) : '');
        } else if (cond === 'snowy' || cond === 'snowy-rainy' || cond === 'hail') {
            b = wxCloudSvg(12, 14, 1) + '<circle class="wi-snow" cx="34" cy="72" r="4"/><circle class="wi-snow" cx="50" cy="80" r="4"/><circle class="wi-snow" cx="66" cy="72" r="4"/>' +
                (cond === 'snowy-rainy' ? wxLinesSvg(1, 58, 76, 12, 3) : '');
        } else if (cond === 'fog') {
            b = '<line class="wi-fog" x1="18" y1="40" x2="82" y2="40"/><line class="wi-fog" x1="26" y1="56" x2="90" y2="56"/><line class="wi-fog" x1="12" y1="72" x2="70" y2="72"/>';
        } else if (cond === 'windy' || cond === 'windy-variant') {
            b = '<path class="wi-fog" d="M14 40h48a10 10 0 1 0-10-10M14 58h62a10 10 0 1 1-10 10M20 76h30"/>';
        } else { b = wxCloudSvg(30, 20, 0.8, 'wi-cloud2') + wxCloudSvg(10, 36, 1); }   // cloudy, exceptional, unknown
        return '<svg class="wi" viewBox="0 0 100 100">' + b + '</svg>';
    }

    var DROP_SVG = '<svg class="drp" viewBox="0 0 18 22"><path d="M9 1C6 6 2 10 2 14a7 7 0 0 0 14 0c0-4-4-8-7-13z"/></svg>';

    // ---------------------------------------------------- formatting

    function compass(b) { return ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round((((+b) % 360) + 360) % 360 / 45) % 8]; }
    function rnum(v) { return v === undefined || v === null || isNaN(+v) ? null : Math.round(+v); }
    function hhmm(d) {
        var h = d.getHours();
        return cfg.clock24 ? pad(h) + ':' + pad(d.getMinutes()) : ((h + 11) % 12 + 1) + (d.getMinutes() ? ':' + pad(d.getMinutes()) : '') + (h < 12 ? ' AM' : ' PM');
    }

    function wxDayLabel(f, i) {
        var d = new Date(f.datetime), today = new Date();
        var isToday = d.toDateString() === today.toDateString();
        return { name: isToday ? 'Today' : DAYS[d.getDay()].slice(0, 3), date: d.getDate() + ' ' + MONTHS[d.getMonth()].slice(0, 3),
            long: isToday ? 'Today' : DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()].slice(0, 3), today: isToday, idx: i };
    }

    function wxAttrs() { var st = wx.eid && ha.states[wx.eid]; return (st && st.attributes) || {}; }

    function wxUnits() {
        var a = wxAttrs();
        return { wind: a.wind_speed_unit || 'km/h', rain: a.precipitation_unit || 'mm' };
    }

    // Details for the large card: index 0 that is today shows the current conditions.
    function wxDetail(i) {
        var days = (wx.daily || []).slice(0, 7), f = days[i] || {}, a = wxAttrs(), u = wxUnits(), lab = days[i] ? wxDayLabel(f, i) : { today: true, long: 'Now' };
        var now = i === 0 && lab.today, st = ha.states[wx.eid] || {}, rows = [];
        var hi = rnum(f.temperature), lo = rnum(f.templow);
        var cond = now ? st.state : f.condition;
        if (hi !== null) { rows.push(['High / low', hi + '°' + (lo !== null ? ' / ' + lo + '°' : '')]); }
        var pp = rnum(f.precipitation_probability);
        if (pp !== null || f.precipitation) {
            rows.push(['Rain', (pp !== null ? pp + '%' : '') + (f.precipitation ? (pp !== null ? ' · ' : '') + f.precipitation + ' ' + u.rain : '')]);
        }
        var ws = rnum(now ? a.wind_speed : f.wind_speed), wb = now ? a.wind_bearing : f.wind_bearing;
        if (ws !== null) { rows.push(['Wind', ws + ' ' + u.wind + (wb !== undefined && wb !== null ? ' ' + compass(wb) : '')]); }
        var hum = rnum(now ? a.humidity : f.humidity);
        if (hum !== null) { rows.push(['Humidity', hum + '%']); }
        var sun = ha.states['sun.sun'], sa = (sun && sun.attributes) || {};
        if (now && sa.next_rising && sa.next_setting) { rows.push(['Sunrise / sunset', hhmm(new Date(sa.next_rising)) + ' / ' + hhmm(new Date(sa.next_setting))]); }
        if (now && rnum(a.uv_index) !== null) { rows.push(['UV index', rnum(a.uv_index)]); }
        var feels = rnum(a.apparent_temperature);
        return {
            title: now ? 'Now' : lab.long, cond: cond, label: WEATHER[cond] || cap(cond || ''),
            temp: now ? rnum(a.temperature) : hi,
            sub: now ? (feels !== null ? 'Feels like ' + feels + '°' : (hi !== null ? 'High ' + hi + '° · Low ' + lo + '°' : ''))
                : (hi !== null ? 'High ' + hi + '°' + (lo !== null ? ' · Low ' + lo + '°' : '') : ''),
            rows: rows
        };
    }

    function wxFocusedDay() {
        var s = sel[P_WX] || '';
        return s.indexOf('day:') === 0 ? +s.slice(4) : 0;
    }

    // ---------------------------------------------------- rendering

    function wxHeroHtml(i, style) {
        var d = wxDetail(i), rows = '';
        each(d.rows, function (r) { rows += '<div class="wrow"><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>'; });
        if (style === 'b') {
            return '<div class="wnowIc">' + wxIcon(d.cond) + '</div><div class="wnowT">' + (d.temp !== null ? d.temp + '°' : '–') + '</div>' +
                '<div class="wnowC"><div class="wwhen">' + esc(d.title) + '</div><div class="wcond">' + esc(d.label) + '</div><div class="wsub">' + esc(d.sub) + '</div></div>' +
                '<div class="wnowRows">' + rows + '</div>';
        }
        return '<div class="wwhen">' + esc(d.title) + '</div><div class="wbig">' + wxIcon(d.cond) + '<div class="wtemp">' + (d.temp !== null ? d.temp + '°' : '–') + '</div></div>' +
            '<div class="wcond">' + esc(d.label) + '</div><div class="wsub">' + esc(d.sub) + '</div><div class="wrows">' + rows + '</div>';
    }

    function wxWeekA(days) {
        var lo = 1e9, hi = -1e9, html = '';
        each(days, function (f) { lo = Math.min(lo, rnum(f.templow) !== null ? +f.templow : +f.temperature); hi = Math.max(hi, +f.temperature); });
        var span = Math.max(1, hi - lo), u = wxUnits();
        each(days, function (f, i) {
            var lab = wxDayLabel(f, i), t = rnum(f.temperature), l = rnum(f.templow), pp = rnum(f.precipitation_probability), ws = rnum(f.wind_speed);
            var top = (hi - f.temperature) / span * 100, bot = ((l !== null ? f.templow : f.temperature) - lo) / span * 100;
            html += '<div class="wday wcol" data-key="day:' + i + '"><div class="dn">' + lab.name + '</div><div class="dd">' + lab.date + '</div>' +
                wxIcon(f.condition) + '<div class="hi">' + (t !== null ? t + '°' : '–') + '</div>' +
                '<div class="range"><b style="top:' + n1(top) + '%;bottom:' + n1(bot) + '%"></b></div>' +
                '<div class="lo">' + (l !== null ? l + '°' : '') + '</div>' +
                '<div class="pp">' + (pp !== null ? DROP_SVG + pp + '%' : '') + '</div><div class="wind">' + (ws !== null ? ws + ' ' + u.wind : '') + '</div></div>';
        });
        return html;
    }

    function wxStripB(days) {
        var html = '';
        each(days, function (f, i) {
            var lab = wxDayLabel(f, i), t = rnum(f.temperature), l = rnum(f.templow), pp = rnum(f.precipitation_probability);
            html += '<div class="wday wcard" data-key="day:' + i + '"><div class="dn">' + lab.name + '</div>' + wxIcon(f.condition) +
                '<div class="t">' + (t !== null ? t + '°' : '–') + (l !== null ? ' <span>' + l + '°</span>' : '') + '</div>' +
                '<div class="pp">' + (pp !== null ? pp + '% rain' : '') + '</div></div>';
        });
        return html;
    }

    // Next 24 hours: temperature line with labels and icons every 3 hours, rain chance as bars.
    function wxHoursSvg() {
        var now = Date.now() - 3600000, list = [];
        each(wx.hourly || [], function (f) { if (list.length < 24 && new Date(f.datetime).getTime() >= now) { list.push(f); } });
        if (list.length < 4) { return '<div class="wnote">' + (wx.hourlyFailed ? 'This weather service has no hourly forecast.' : 'Loading the hourly forecast...') + '</div>'; }
        var W = 900, x0 = 30, step = (W - 60) / (list.length - 1), lo = 1e9, hi = -1e9;
        each(list, function (f) { lo = Math.min(lo, +f.temperature); hi = Math.max(hi, +f.temperature); });
        var span = Math.max(4, hi - lo);
        function y(t) { return 178 - (t - lo) / span * 84; }
        var path = '', svg = '<svg class="whours" width="' + W + '" height="250" viewBox="0 0 ' + W + ' 250">';
        each(list, function (f, i) { path += (i ? 'L' : 'M') + n1(x0 + i * step) + ' ' + n1(y(+f.temperature)); });
        svg += '<path class="wfill" d="' + path + 'L' + n1(x0 + (list.length - 1) * step) + ' 190 L' + x0 + ' 190 Z"/><path class="wline" d="' + path + '"/>';
        each(list, function (f, i) {
            var pp = rnum(f.precipitation_probability);
            if (pp !== null) { var h = Math.max(4, pp * 0.36); svg += '<rect class="wbar" x="' + n1(x0 + i * step - 9) + '" y="' + n1(250 - h) + '" width="18" height="' + n1(h) + '" rx="4"/>'; }
        });
        each(list, function (f, i) {
            if (i % 3) { return; }
            var x = x0 + i * step, yy = y(+f.temperature);
            svg += '<text class="wtt" x="' + n1(x) + '" y="' + n1(yy - 16) + '">' + rnum(f.temperature) + '°</text>' +
                '<text class="wht" x="' + n1(x) + '" y="214">' + (i === 0 ? 'Now' : hhmm(new Date(f.datetime))) + '</text>' +
                '<g transform="translate(' + n1(x + 22) + ' ' + n1(yy - 52) + ') scale(.4)">' + wxIcon(f.condition).replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</g>';
        });
        return svg + '</svg>';
    }

    function renderWeather(stale) {
        var area = $('wxArea'), html, style = cfg.wxStyle === 'b' ? 'b' : 'a';
        var days = (wx.daily || []).slice(0, 7);
        if (!H.ha().token) { html = emptyHtml('', ''); }
        else if (!wx.eid) {
            html = '<div class="empty">' + (ha.connected ? 'No weather entity in Home Assistant. Add a weather integration (Met.no works well) to see the forecast here.'
                : 'Waiting for Home Assistant...') + '</div>';
        } else if (wx.dailyError) { html = '<div class="empty">' + esc(wx.eid) + ' has no daily forecast (' + esc(wx.dailyError) + ').</div>'; }
        else if (!days.length) { html = '<div class="empty">Loading the forecast...</div>'; }
        else {
            var i = Math.min(wxFocusedDay(), days.length - 1);
            wx.heroDay = i;
            html = style === 'a'
                ? '<div class="wxA"><div class="wcard2 whero" id="wxHero">' + wxHeroHtml(i, 'a') + '</div><div class="wweek">' + wxWeekA(days) + '</div></div>'
                : '<div class="wxB"><div class="wcard2 wnow" id="wxHero">' + wxHeroHtml(i, 'b') + '</div>' +
                  '<div class="wcard2 whrs"><h4>Next 24 hours</h4>' + wxHoursSvg() + '</div><div class="wstrip">' + wxStripB(days) + '</div></div>';
        }
        html += '<div class="wsrc">' + esc(wx.eid || '') + '</div>';
        area.className = stale ? 'stale' : '';
        if (html !== wx.html) {
            wx.html = html;
            area.innerHTML = html;
            var s = sel[P_WX];
            if (s && s.indexOf('day:') === 0 && !itemByKey(P_WX, s)) { sel[P_WX] = null; }
            if (!sel[P_WX] && page === P_WX) { var items = itemsOf(P_WX); sel[P_WX] = items.length ? items[0].key : 'edge:l'; }
            if (page === P_WX) { applyFocus(); }
        }
    }

    // The large card follows the focused day.
    function wxFollowFocus() {
        var hero = $('wxHero'), i = wxFocusedDay();
        if (!hero || i === wx.heroDay) { return; }
        wx.heroDay = i;
        hero.innerHTML = wxHeroHtml(i, cfg.wxStyle === 'b' ? 'b' : 'a');
    }

    function wxStatus() {
        if (!wx.eid) { return 'no weather entity'; }
        return wx.eid + ' · ' + (wx.daily ? wx.daily.length + ' days' : wx.dailyError ? 'no forecast' : 'waiting for the forecast') +
            (cfg.wxStyle === 'b' ? (wx.hourly ? ' · ' + wx.hourly.length + ' hours' : wx.hourlyFailed ? ' · no hourly forecast' : '') : '');
    }

    // ------------------------------------------------------------------ video player
    //
    // Plays a video from Home Assistant's media folder (the Media page) full screen, in the
    // browser's video element: as it is, no formats to agree, no tracks to pick. done(ended, failed)
    // runs after it closes. o.under: the music keeps playing and the video is muted.

    var vp = { plain: null, item: null, engine: null, tok: 0, started: false, paused: false, buffering: false,
               osd: false, pos: 0, dur: 0, seek: null, seeking: false, seekTimer: null, seekN: 0, seekAt: 0,
               osdTimer: null, tick: null, awake: null, lastSec: -1, note: '', tip: '' };


    var VP_VIDEO = {
        name: 'video element',
        open: function (url, o, cb) {
            var v = $('vidVideo'), started = false;
            v.hidden = false;
            v.onwaiting = function () { cb.buffering(true); };
            v.onplaying = function () { cb.buffering(false); if (!started) { started = true; cb.ready(); } };
            v.onended = function () { cb.ended(); };
            v.onerror = function () { cb.error('this screen can\'t play it (video error ' + (v.error ? v.error.code : '?') + ')'); };
            v.muted = !!o.muted;
            v.src = url;
            var p = v.play();
            if (p && p.then) { p.then(null, function (e) { if (!e || e.name !== 'AbortError') { cb.error((e && (e.message || e.name)) || 'play refused'); } }); }
        },
        play: function () { var p = $('vidVideo').play(); if (p && p.then) { p.then(null, function () {}); } },
        pause: function () { $('vidVideo').pause(); },
        seek: function (sec, done) { try { $('vidVideo').currentTime = sec; } catch (e) { /* not seekable */ } done(); },
        time: function () { return $('vidVideo').currentTime || 0; },
        duration: function () { var d = $('vidVideo').duration; return isFinite(d) ? d : 0; },
        stop: function () {
            var v = $('vidVideo');
            v.onwaiting = v.onplaying = v.onended = v.onerror = null;
            v.muted = false;
            try { v.pause(); } catch (e) { /* not playing */ }
            v.removeAttribute('src');
            try { v.load(); } catch (e) { /* nothing loaded */ }
            v.hidden = true;
        }
    };

    function vpOpenPlain(name, url, o, done) {
        if (!o.under) { musHold('video'); }
        vpStopEngine();
        vp.item = { Name: name };
        vp.plain = { done: done, under: !!o.under, url: url, file: o.file || '' };
        vp.started = vp.paused = false;
        vp.seek = null; vp.seeking = false;
        vp.pos = vp.dur = 0;
        vp.note = ''; vp.tip = '';
        setMode('video');
        clearInterval(wallTimer);
        wallTimer = null;
        updateFx();
        $('vidSub').innerHTML = '';
        $('vid').hidden = false;
        vpRenderStatic();
        vpMsg('Starting ' + name + '...');
        vpShowOsd(0);
        vpKeepAwake(true);
        vpOpenEngine();
    }

    // Under the music: is the song still moving? A screen that can't play both lets one of them
    // stall; then the music pauses for videos from here on (until Haven restarts) and this video gets its sound.
    function vpWatchMusic() {
        var a = $('musAudio'), was = a.currentTime || 0, tok = vp.tok;
        setTimeout(function () {
            if (!vp.plain || !vp.plain.under || tok !== vp.tok) { return; }
            if (mus.playing && !mus.held && !a.paused && (a.currentTime || 0) > was + 0.5) { return; }
            if (!mus.playing && !mus.held) { return; }                // the song ended or was paused meanwhile
            med.musicClash = true;
            toast('This screen can\'t play music and a video together: the music pauses for videos', 7000);
            vp.plain.under = false;
            musHold('video');
            $('vidVideo').muted = false;
        }, 3000);
    }

    function vpOpenEngine() {
        var tok = ++vp.tok;
        vp.engine = VP_VIDEO;
        vp.started = false;
        vp.buffering = true;
        vpRenderStatic();
        vpClass();
        VP_VIDEO.open(vp.plain.url, { muted: vp.plain.under }, {
            ready: function () { if (tok === vp.tok) { vpReady(); } },
            buffering: function (b) { if (tok === vp.tok) { vp.buffering = b; vpClass(); } },
            ended: function () { if (tok === vp.tok) { vpClose({ ended: true }); } },
            error: function (m) { if (tok === vp.tok) { vpFail(m); } }
        });
    }

    function vpReady() {
        vp.started = true;
        vp.paused = false;
        vp.buffering = false;
        var d = vp.engine.duration();
        if (d > 1) { vp.dur = d; }
        vpMsg('');
        vpRemember('');
        if (vp.plain && vp.plain.under) {
            vpWatchMusic();
            if (!med.toldMuted) { med.toldMuted = true; toast('Video muted: the music plays on', 3500); }
        }
        if (!vp.tick) { vp.tick = setInterval(vpTick, 250); }
        vpRenderStatic();
        vpShowOsd(5000);
        if (vp.note) { toast(vp.note, 6000); vp.note = ''; }
    }

    function vpFail(msg) {
        vpRemember(msg);
        vpStopEngine();
        if (vp.plain && vp.plain.under && !vp.started) {  // muted under the music didn't work: sound on, music paused
            vp.plain.under = false;
            musHold('video');
            vp.note = 'This video needs its sound, so the music pauses for it.';
            vpOpenEngine();
            return;
        }
        var started = vp.started;
        vpClose({ failed: true });
        toast((started ? 'Playback stopped: ' : 'This screen can\'t play this video: ') + msg, 7000);
    }

    function vpStopEngine() {
        if (vp.engine) { vp.engine.stop(); vp.engine = null; }
    }

    // opts: { ended } it played to the end; { failed } it couldn't play
    function vpClose(opts) {
        opts = opts || {};
        var plain = vp.plain;
        vp.plain = null;
        vp.tok++;
        clearInterval(vp.tick);
        vp.tick = null;
        clearTimeout(vp.seekTimer);
        clearTimeout(vp.osdTimer);
        vp.seek = null;
        vp.seeking = false;
        vpStopEngine();
        vpKeepAwake(false);
        vp.started = false;
        $('vid').hidden = true;
        $('vid').className = '';
        $('vidSub').innerHTML = '';
        setMode('dock');
        scheduleWalls();
        updateFx();
        applyFocus();
        musUnhold('video', true);
        if (plain) {
            // a song that stopped underneath a muted video (before Haven noticed) starts again
            if (plain.under && mus.active && mus.playing && !mus.held && $('musAudio').paused) { musStart(mus.pos); }
            if (plain.done) { plain.done(!!opts.ended, !!opts.failed); }
        }
    }

    function vpTick() {
        if (!vp.engine || !vp.started) { return; }
        if (vp.seek === null && !vp.seeking) {
            var t = vp.engine.time();
            if (t > 0 || vp.pos < 2) { vp.pos = t; }
        }
        var sec = Math.floor(vp.seek !== null ? vp.seek : vp.pos);
        if (vp.osd && sec !== vp.lastSec) { vp.lastSec = sec; vpRenderBar(); }
    }

    function vpTogglePause(want) {
        if (!vp.started || !vp.engine) { return; }
        var pause = want === undefined ? !vp.paused : want;
        if (pause === vp.paused) { vpShowOsd(pause ? 0 : 4000); return; }
        try { if (pause) { vp.engine.pause(); } else { vp.engine.play(); } } catch (e) { return; }
        vp.paused = pause;
        vpShowOsd(pause ? 0 : 4000);
    }

    // 10 s a step; steps in quick succession speed up to 30 s, then 60 s.
    function vpSeekBy(sec) {
        if (!vp.started) { return; }
        var now = Date.now();
        vp.seekN = now - vp.seekAt < 900 ? vp.seekN + 1 : 0;
        vp.seekAt = now;
        var step = Math.abs(sec) >= 30 ? sec : sec * (vp.seekN >= 12 ? 6 : vp.seekN >= 5 ? 3 : 1);
        vpSeekTo((vp.seek !== null ? vp.seek : vp.pos) + step, 700, '');
    }

    function vpSeekTo(to, delay, tip) {
        vp.seek = Math.max(0, Math.min(to, Math.max(0, vp.dur - 3)));
        vp.tip = tip || '';
        vpShowOsd(0);
        clearTimeout(vp.seekTimer);
        vp.seekTimer = setTimeout(vpSeekCommit, delay);
    }

    function vpSeekCommit() {
        if (vp.seek === null || !vp.engine) { return; }
        var to = vp.seek, tok = vp.tok, done = false;
        vp.seeking = true;
        function finish() {
            if (done || tok !== vp.tok) { return; }
            done = true;
            vp.seeking = false;
            vp.pos = to;
            vp.seek = null;
            vp.tip = '';
            vpShowOsd(vp.paused ? 0 : 3000);
        }
        vp.engine.seek(to, finish);
        setTimeout(finish, 8000);                 // a seek that never answers still ends
    }

    // ---------------------------------------------------- on screen

    function vpClock(s) {
        s = Math.max(0, Math.floor(s || 0));
        var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
        return h ? h + ':' + pad(m) + ':' + pad(x) : m + ':' + pad(x);
    }

    function vpClass() {
        var el = $('vid');
        if (el.hidden) { return; }
        el.className = (vp.osd || vp.paused ? 'osd' : '') + (vp.paused ? ' paused' : '') +
            (vp.buffering || !vp.started ? ' busy' : '') + (vp.seek !== null ? ' seeking' : '');
    }

    function vpMsg(t) { $('vidMsg').textContent = t || ''; }

    function vpRenderStatic() {
        var it = vp.item;
        if (!it) { return; }
        $('vidTitle').textContent = it.Name || '';
        $('vidMeta').innerHTML = '<span><i id="vidEnds"></i></span><span><b class="vbadge ok">' +
            (vp.plain && vp.plain.under ? 'Muted, music playing' : 'Home Assistant') + '</b></span>';
        $('vidMarks').innerHTML = '';
        $('vidTracks').textContent = '';
        vpRenderBar();
    }

    function vpRenderBar() {
        var t = vp.seek !== null ? vp.seek : vp.pos, d = vp.dur || 0, p = d ? Math.max(0, Math.min(1, t / d)) : 0;
        $('vidFill').style.transform = 'scaleX(' + p.toFixed(4) + ')';
        $('vidThumb').style.left = (p * 100).toFixed(2) + '%';
        $('vidTip').textContent = vp.seek !== null ? vpClock(vp.seek) + (vp.tip ? '  ' + vp.tip : '') : '';
        $('vidPos').textContent = vpClock(t);
        $('vidDur').textContent = d ? vpClock(d) : '';
        var ends = $('vidEnds');
        if (ends) { ends.textContent = d ? 'Ends at ' + hhmm(new Date(Date.now() + Math.max(0, d - t) * 1000)) : ''; }
        $('vidClock').textContent = hhmm(new Date());
        vpClass();
    }

    // ms: hide again after this long (0 = stay while paused or seeking)
    function vpShowOsd(ms) {
        vp.osd = true;
        clearTimeout(vp.osdTimer);
        vpRenderBar();
        if (ms) {
            vp.osdTimer = setTimeout(function () {
                if (vp.paused || vp.seek !== null || !vp.started) { return; }
                vp.osd = false;
                vpClass();
            }, ms);
        }
    }

    // The shell applies a downloaded design update after 20 s without a touch or key. A video has
    // long stretches without one, so while it plays Haven tells the shell it's still in use
    // (an empty keydown; onKey ignores it). The update waits until playback ends.
    function vpKeepAwake(on) {
        clearInterval(vp.awake);
        vp.awake = null;
        if (!on) { return; }
        vp.awake = setInterval(function () {
            try {
                var ev = document.createEvent('Event');
                ev.initEvent('keydown', true, true);
                document.dispatchEvent(ev);
            } catch (e) { /* nothing to do */ }
        }, 10000);
    }

    function vpRemember(err) {
        H.set('lastPlay', { at: Date.now(), title: vp.item ? vp.item.Name : '', error: err || '' });
    }

    function vpStatus() {
        var l = H.get('lastPlay', null);
        if (!l) { return 'not used yet'; }
        return l.title + ': ' + (l.error ? 'failed (' + l.error + ')' : 'played') + ', ' + hhmm(new Date(l.at));
    }

    function onVideoKey(k) {
        if (isBack(k)) { vpClose(); return true; }
        if (!vp.started) { return true; }
        if (k === KEY.ENTER || k === KEY.SPACE) { vpTogglePause(); }
        else if (k === KEY.LEFT) { vpSeekBy(-10); }
        else if (k === KEY.RIGHT) { vpSeekBy(10); }
        else if (k === KEY.PAGE_UP) { vpSeekBy(300); }
        else if (k === KEY.PAGE_DOWN) { vpSeekBy(-300); }
        else { vpShowOsd(4000); }
        return true;
    }

    // ------------------------------------------------------------------ Energy page
    //
    // Today's energy distribution, drawn like Home Assistant's own card: solar, grid, battery, gas
    // and water around the home, with dots running along each flow. It reads what the Energy
    // dashboard is set up with (energy/get_prefs) and today's hourly statistics from the recorder,
    // and splits every hour into flows the same way Home Assistant does (solar charges the battery
    // first, then goes to the grid, and so on), so the numbers match the card in Home Assistant.
    // Those statistics are made once an hour, so like the card it can be up to an hour behind.
    // The page is there only when Home Assistant has an Energy dashboard, and it fetches again
    // every 5 minutes while you look at it. The dots are SVG animations, paused off the page.

    var P_EN = 5;
    var EN_REFRESH = 300000;
    var EN_R = 96;
    var EN_POS = { solar: [650, 140], gas: [1100, 140], grid: [200, 415], home: [1100, 415], battery: [650, 690], water: [1100, 690] };
    // the flow box between the circles; the lines tuck 12px under the circles they join
    var EN_X0 = EN_POS.grid[0] + EN_R - 12, EN_X1 = EN_POS.home[0] - EN_R + 12, EN_Y0 = EN_POS.solar[1] + EN_R - 12, EN_Y1 = EN_POS.battery[1] - EN_R + 12;
    var EN_ICON = {
        solar: '<path d="M-20 -6 h40 l6 22 h-52 Z M-8 -6 l-3 22 M8 -6 l3 22 M-23 5 h46" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round"/>' +
            '<circle cx="12" cy="-20" r="6" fill="currentColor"/>',
        grid: '<path d="M0 -24 L-12 22 M0 -24 L12 22 M-14 -12 H14 M-18 0 H18 M-8 8 L8 22 M8 8 L-8 22" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>',
        home: '<path d="M-22 -2 L0 -22 L22 -2 M-15 -8 V20 H15 V-8 M-5 20 V6 H5 V20" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>',
        gas: '<path fill-rule="evenodd" d="M2 -26 C4 -16 16 -10 16 4 C16 16 8 23 0 23 C-8 23 -16 16 -16 5 C-16 -4 -10 -9 -8 -16 C-6 -10 -4 -7 -1 -6 C2 -12 3 -19 2 -26 Z M0 20 C-4 20 -7 17 -7 12 C-7 7 -3 4 -1 -1 C2 4 7 7 7 12 C7 17 4 20 0 20 Z" fill="currentColor"/>',
        water: '<path d="M0 -24 C8 -12 16 -2 16 8 C16 17 9 23 0 23 C-9 23 -16 17 -16 8 C-16 -2 -8 -12 0 -24 Z" fill="currentColor"/>'
    };

    var en = { known: !!H.get('enKnown', false), data: null, at: 0, loading: false, error: '', gen: 0, html: '', units: null, unitsFor: '' };

    // Which statistics each part of the diagram adds up, from the Energy dashboard's settings.
    // Grids are written two ways: the current one (stat_energy_from / _to on the source) and the
    // older flow_from / flow_to lists. Batteries are either totals (into / out of) or directions.
    function enSources(prefs) {
        var s = { solar: [], from_grid: [], to_grid: [], to_battery: [], from_battery: [], home: [], gas: [], water: [],
                  grid: 0, gridReturn: false, battery: 0, directions: false, totalsTo: [], totalsFrom: [], soc: [],
                  measured: { grid_to_battery: [], solar_to_battery: [], battery_to_home: [], battery_to_grid: [] } };
        each((prefs && prefs.energy_sources) || [], function (src) {
            if (src.type === 'solar' && src.stat_energy_from) { s.solar.push(src.stat_energy_from); }
            else if (src.type === 'home' && src.stat_energy_to) { s.home = [src.stat_energy_to]; }
            else if (src.type === 'gas' && src.stat_energy_from) { s.gas.push(src.stat_energy_from); }
            else if (src.type === 'water' && src.stat_energy_from) { s.water.push(src.stat_energy_from); }
            else if (src.type === 'grid') {
                s.grid++;
                if (src.stat_energy_from) { s.from_grid.push(src.stat_energy_from); }
                if (src.stat_energy_to) { s.to_grid.push(src.stat_energy_to); s.gridReturn = true; }
                each(src.flow_from || [], function (f) { if (f.stat_energy_from) { s.from_grid.push(f.stat_energy_from); } });
                each(src.flow_to || [], function (f) { if (f.stat_energy_to) { s.to_grid.push(f.stat_energy_to); s.gridReturn = true; } });
            } else if (src.type === 'battery') {
                s.battery++;
                if (src.stat_soc) { s.soc.push({ eid: src.stat_soc, cap: src.capacity, capEid: src.entity_capacity }); }
                if (src.stat_energy_from || src.stat_energy_to) {
                    if (src.stat_energy_to) { s.to_battery.push(src.stat_energy_to); s.totalsTo.push(src.stat_energy_to); }
                    if (src.stat_energy_from) { s.from_battery.push(src.stat_energy_from); s.totalsFrom.push(src.stat_energy_from); }
                } else {
                    s.directions = true;
                    var m = s.measured;
                    if (src.stat_energy_from_grid) { s.to_battery.push(src.stat_energy_from_grid); m.grid_to_battery.push(src.stat_energy_from_grid); }
                    if (src.stat_energy_from_solar) { s.to_battery.push(src.stat_energy_from_solar); m.solar_to_battery.push(src.stat_energy_from_solar); }
                    if (src.stat_energy_to_home) { s.from_battery.push(src.stat_energy_to_home); m.battery_to_home.push(src.stat_energy_to_home); }
                    if (src.stat_energy_to_grid) { s.from_battery.push(src.stat_energy_to_grid); m.battery_to_grid.push(src.stat_energy_to_grid); }
                }
            }
        });
        return s;
    }

    function enHas(s) { return !!(s && (s.grid || s.solar.length || s.battery || s.gas.length || s.water.length)); }

    function enStatIds(s) {
        var ids = [], add = function (list) { each(list, function (id) { if (ids.indexOf(id) < 0) { ids.push(id); } }); };
        add(s.solar); add(s.from_grid); add(s.to_grid); add(s.to_battery); add(s.from_battery); add(s.home);
        return ids;
    }

    // Called when the Energy dashboard's settings arrive: the page appears or goes, and loads.
    function enPrefsChanged() {
        var has = enHas(enSources(ha.energyPrefs));
        if (has !== en.known) {
            en.known = has;
            H.set('enKnown', has);
            pagesUpdate();
        }
        en.at = 0;
        if (has && (page === P_EN || !en.data)) { enLoad(true); }
    }

    // Home Assistant's split of one hour (or one period) into flows, in its order of priority:
    // excess grid into the battery, solar into the battery, solar to the grid, battery to the grid,
    // grid into the battery, then solar, battery and grid to the home.
    function enInfer(d, usedTotal) {
        var toGrid = Math.max(d.to_grid || 0, 0), toBat = Math.max(d.to_battery || 0, 0), solar = Math.max(d.solar || 0, 0),
            fromGrid = Math.max(d.from_grid || 0, 0), fromBat = Math.max(d.from_battery || 0, 0);
        var used = usedTotal !== undefined ? usedTotal : fromGrid + solar + fromBat - toGrid - toBat;
        var left = Math.max(used, 0);
        var g2b = Math.max(0, Math.min(toBat, fromGrid - left));
        toBat -= g2b; fromGrid -= g2b;
        var s2b = Math.min(solar, toBat); toBat -= s2b; solar -= s2b;
        var s2g = Math.min(solar, toGrid); toGrid -= s2g; solar -= s2g;
        var b2g = Math.min(fromBat, toGrid); fromBat -= b2g;
        var g2b2 = Math.min(fromGrid, toBat); g2b += g2b2; fromGrid -= g2b2;
        var uSolar = Math.min(left, solar); left -= uSolar;
        var uBat = Math.min(fromBat, left); left -= uBat;
        var uGrid = Math.min(left, fromGrid);
        return { used_solar: uSolar, used_grid: uGrid, used_battery: uBat, used_total: used,
                 grid_to_battery: g2b, battery_to_grid: b2g, solar_to_battery: s2b, solar_to_grid: s2g };
    }

    // With batteries that measure their directions, those flows are taken as they are and only
    // the rest is split as above.
    function enSplit(d, m) {
        if (!m) { return enInfer(d); }
        var c = function (v) { return Math.max(v || 0, 0); };
        var metered = function (meter, flow) { return meter === undefined ? 0 : flow; };
        var g2b = c(m.grid_to_battery), s2b = c(m.solar_to_battery), b2h = c(m.battery_to_home), b2g = c(m.battery_to_grid);
        var fromGrid = c(d.from_grid), toGrid = c(d.to_grid), solar = c(d.solar);
        var toBat = c(d.to_battery) + metered(d.from_grid, g2b) + metered(d.solar, s2b);
        var fromBat = c(d.from_battery) + b2h + metered(d.to_grid, b2g);
        var used = fromGrid + solar + fromBat - toGrid - toBat;
        var r = enInfer({ from_grid: Math.max(fromGrid - g2b, 0), to_grid: Math.max(toGrid - b2g, 0), solar: Math.max(solar - s2b, 0),
                          to_battery: d.to_battery, from_battery: d.from_battery }, Math.max(used - b2h, 0));
        r.grid_to_battery += g2b; r.solar_to_battery += s2b; r.battery_to_grid += b2g; r.used_battery += b2h; r.used_total = used;
        return r;
    }

    // Today's numbers from the recorder's hourly changes (stats: { id: [{ start, change }] }).
    function enCompute(s, stats) {
        var times = {}, list = [], t;
        function series(ids) {
            if (!ids.length) { return null; }
            var out = {};
            each(ids, function (id) {
                each(stats[id] || [], function (p) {
                    if (p.change === null || p.change === undefined) { return; }
                    out[p.start] = (out[p.start] || 0) + p.change;
                    if (!times[p.start]) { times[p.start] = true; list.push(p.start); }
                });
            });
            return out;
        }
        var S = { solar: series(s.solar), from_grid: series(s.from_grid), to_grid: series(s.to_grid), home: series(s.home) };
        var measured = s.directions;
        S.to_battery = series(measured ? s.totalsTo : s.to_battery);
        S.from_battery = series(measured ? s.totalsFrom : s.from_battery);
        var allTo = series(s.to_battery), allFrom = series(s.from_battery);
        var M = measured ? { grid_to_battery: series(s.measured.grid_to_battery), solar_to_battery: series(s.measured.solar_to_battery),
                             battery_to_home: series(s.measured.battery_to_home), battery_to_grid: series(s.measured.battery_to_grid) } : null;
        list.sort(function (a, b) { return new Date(a).getTime() - new Date(b).getTime(); });
        var tot = { used_total: 0, used_solar: 0, used_grid: 0, used_battery: 0, grid_to_battery: 0, battery_to_grid: 0, solar_to_battery: 0, solar_to_grid: 0 };
        var at = function (ser) { return ser ? ser[t] || 0 : undefined; };
        var mv = function (ser) { return ser ? ser[t] || 0 : 0; };
        var sum = function (ser) { var v = 0, k; for (k in (ser || {})) { if (ser.hasOwnProperty(k)) { v += ser[k]; } } return v; };
        for (var i = 0; i < list.length; i++) {
            t = list[i];
            var r = enSplit({ from_grid: at(S.from_grid), to_grid: at(S.to_grid), solar: at(S.solar), to_battery: at(S.to_battery), from_battery: at(S.from_battery) },
                M ? { grid_to_battery: mv(M.grid_to_battery), solar_to_battery: mv(M.solar_to_battery), battery_to_home: mv(M.battery_to_home), battery_to_grid: mv(M.battery_to_grid) } : null);
            var home = S.home ? S.home[t] : undefined;
            r.used_total = home !== undefined && home !== null ? Math.max(home, 0) : r.used_total;
            for (var k in tot) { if (tot.hasOwnProperty(k)) { tot[k] += r[k]; } }
        }
        var fromGrid = sum(S.from_grid), toGrid = sum(S.to_grid);
        var d = {
            solar: s.solar.length ? sum(S.solar) : null,
            fromGrid: s.grid ? fromGrid : null,
            toGrid: s.gridReturn ? toGrid : null,
            batteryIn: s.battery ? sum(allTo) : null,
            batteryOut: s.battery ? sum(allFrom) : null,
            solarToHome: s.solar.length ? tot.used_solar : 0,
            solarToGrid: s.solar.length && s.grid ? tot.solar_to_grid : 0,
            solarToBattery: s.solar.length && s.battery ? tot.solar_to_battery : 0,
            batteryToHome: s.battery ? Math.max(tot.used_battery, 0) : 0,
            batteryToGrid: s.battery && s.grid ? tot.battery_to_grid : 0,
            gridToBattery: s.battery && s.grid ? tot.grid_to_battery : 0,
            gridToHome: s.grid ? Math.max(tot.used_grid, 0) : 0,
            home: Math.max(0, tot.used_total)
        };
        d.homeToGrid = Math.max((d.toGrid || 0) - d.solarToGrid - d.batteryToGrid, 0);
        return d;
    }

    // Gas and water keep their own units (m³, L, kWh ...), read once from the statistics' metadata.
    function enUnits(s, done) {
        var ids = s.gas.concat(s.water), key = ids.join(',');
        if (!ids.length) { done({}); return; }
        if (en.units && en.unitsFor === key) { done(en.units); return; }
        haSend('recorder/get_statistics_metadata', { statistic_ids: ids }, function (ok, res) {
            var u = {};
            each((ok && res) || [], function (m) { u[m.statistic_id] = m.statistics_unit_of_measurement || m.display_unit_of_measurement || ''; });
            en.units = u; en.unitsFor = key;
            done(u);
        });
    }

    function enLoad(force) {
        var s = enSources(ha.energyPrefs);
        if (!ha.connected || !enHas(s) || en.loading) { return; }
        if (!force && en.at && Date.now() - en.at < EN_REFRESH) { return; }
        var gen = ++en.gen, start = new Date();
        start.setHours(0, 0, 0, 0);
        en.loading = true;
        enUnits(s, function (units) {
            var ids = enStatIds(s), vids = s.gas.concat(s.water), got = {}, left = (ids.length ? 1 : 0) + (vids.length ? 1 : 0), failed = '';
            function finish() {
                if (--left > 0 || gen !== en.gen) { return; }
                en.loading = false;
                if (failed) { en.error = failed; renderEnergy(); return; }
                en.error = '';
                en.at = Date.now();
                en.data = enCompute(s, got);
                var vsum = function (list) {
                    if (!list.length) { return null; }
                    var v = 0;
                    each(list, function (id) { each(got[id] || [], function (p) { if (p.change) { v += p.change; } }); });
                    return v;
                };
                en.data.gas = vsum(s.gas);
                en.data.water = vsum(s.water);
                en.data.gasUnit = s.gas.length ? units[s.gas[0]] || '' : '';
                en.data.waterUnit = s.water.length ? units[s.water[0]] || '' : '';
                renderEnergy();
            }
            function ask(list, unitsArg) {
                var args = { start_time: start.toISOString(), end_time: new Date().toISOString(), statistic_ids: list, period: 'hour', types: ['change'] };
                if (unitsArg) { args.units = unitsArg; }
                haSend('recorder/statistics_during_period', args, function (ok, res, err) {
                    if (ok && res) { for (var id in res) { if (res.hasOwnProperty(id)) { got[id] = res[id]; } } }
                    else { failed = 'Could not read today\'s energy from Home Assistant (' + ((err && err.message) || 'no answer') + ')'; }
                    finish();
                });
            }
            if (!left) { en.loading = false; return; }
            if (ids.length) { ask(ids, { energy: 'kWh' }); }
            if (vids.length) { ask(vids, null); }
        });
    }

    // Combined state of charge, weighted by capacity like Home Assistant (equal weights without one).
    function enSoc(s) {
        var bats = [], known = [];
        each(s.soc, function (b) {
            var st = ha.states[b.eid], v = st ? parseFloat(st.state) : NaN;
            if (!isFinite(v)) { return; }
            var cap = b.cap;
            if (!(cap > 0) && b.capEid && ha.states[b.capEid]) { cap = parseFloat(ha.states[b.capEid].state); }
            bats.push({ v: v, cap: cap > 0 ? cap : null });
            if (cap > 0) { known.push(cap); }
        });
        if (!bats.length) { return null; }
        var mean = known.length ? known.reduce(function (a, b) { return a + b; }, 0) / known.length : 1, w = 0, sum = 0;
        each(bats, function (b) { var c = b.cap || mean; w += c; sum += b.v * c; });
        return sum / w;
    }

    function enSocEids() {
        var out = [];
        each(enSources(ha.energyPrefs).soc, function (b) { out.push(b.eid); if (b.capEid) { out.push(b.capEid); } });
        return out;
    }

    // Energy in one unit for the whole diagram (the one the largest value reads best in), with
    // two decimals below 10, one below 100 and none above, as Home Assistant shows them.
    function enScale(max) {
        var units = ['Wh', 'kWh', 'MWh', 'GWh'], i = 1, v = max || 0;
        while (Math.abs(v) < 1 && i > 0 && v !== 0) { v *= 1000; i--; }
        while (Math.abs(v) >= 1000 && i < units.length - 1) { v /= 1000; i++; }
        return { unit: units[i], f: Math.pow(1000, 1 - i) };
    }

    function enNum(v, unit) {
        var a = Math.abs(v || 0), dp = a < 10 ? 2 : a < 100 ? 1 : 0;
        var s = (v || 0).toFixed(dp);
        if (dp) { s = s.replace(/0+$/, '').replace(/\.$/, ''); }
        return s + (unit ? ' ' + unit : '');
    }

    function enHasFlow(v) { return Math.round((v || 0) * 1000) / 1000 > 0; }

    function enX(x) { return EN_X0 + (EN_X1 - EN_X0) * x / 100; }
    function enY(y) { return EN_Y0 + (EN_Y1 - EN_Y0) * y / 100; }
    function enPath(pts) {
        // pts: ['M', x, y, 'L', x, y, 'C', x1, y1, x2, y2, x, y] in the box's 0..100 units
        var out = '', i = 0, c, n;
        while (i < pts.length) {
            c = pts[i++];
            n = c === 'C' ? 3 : 1;
            out += c;
            for (var j = 0; j < n; j++) { out += (j ? ' ' : '') + enX(pts[i]).toFixed(1) + ',' + enY(pts[i + 1]).toFixed(1); i += 2; }
            out += ' ';
        }
        return out;
    }

    function enArrow(dir, x, y, color) {
        var p = { l: 'M8 -6 L-2 0 L8 6 M-2 0 H14', r: 'M-8 -6 L2 0 L-8 6 M2 0 H-14', d: 'M-6 -8 L0 2 L6 -8 M0 2 V-14', u: 'M-6 8 L0 -2 L6 8 M0 -2 V14' }[dir];
        return '<path transform="translate(' + x + ',' + y + ')" d="' + p + '" fill="none" stroke="' + color + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
    }

    function enBatteryIcon(soc) {
        var lvl = soc === null ? 0.7 : Math.max(0, Math.min(1, soc / 100)), h = Math.round(34 * lvl);
        return '<rect x="-11" y="-20" width="22" height="40" rx="3" fill="none" stroke="currentColor" stroke-width="3.2"/>' +
            '<rect x="-5" y="-25" width="10" height="5" rx="1.5" fill="currentColor"/>' +
            '<rect x="-7" y="' + (16 - h) + '" width="14" height="' + h + '" rx="1.5" fill="currentColor"/>';
    }

    function enCircle(key, color, label, labelAbove, inner, extra) {
        var c = EN_POS[key], x = c[0], y = c[1];
        return '<g class="ennode en-' + key + '">' +
            (extra || '<circle cx="' + x + '" cy="' + y + '" r="' + EN_R + '" class="encirc" stroke="' + color + '"/>') +
            inner +
            (label ? '<text class="enlabel" x="' + x + '" y="' + (labelAbove ? y - EN_R - 22 : y + EN_R + 46) + '" text-anchor="middle">' + label + '</text>' : '') + '</g>';
    }

    function enIcon(name, x, y, color) {
        return '<g transform="translate(' + x + ',' + y + ')" style="color:' + (color || 'currentColor') + '">' + name + '</g>';
    }

    function enDot(id, cls, color, dur, reverse) {
        return '<circle r="7" class="endot ' + cls + '" fill="' + color + '"><animateMotion dur="' + dur.toFixed(2) + 's" repeatCount="indefinite" calcMode="linear"' +
            (reverse ? ' keyPoints="1;0" keyTimes="0;1"' : '') + '><mpath xlink:href="#' + id + '"/></animateMotion></circle>';
    }

    var EN_COL = { solar: '#ff9800', grid: '#488fc2', ret: '#8353d1', batIn: '#f06292', batOut: '#4db6ac', gas: '#8e021b', water: '#00bcd4', home: '#9aa0a6' };

    function enSvg(s, d) {
        var C = EN_COL, hasSolar = s.solar.length > 0, hasBat = s.battery > 0, hasGrid = s.grid > 0, hasGas = s.gas.length > 0, hasWater = s.water.length > 0;
        var soc = hasBat ? enSoc(s) : null;
        var sc = enScale(Math.max(d.home || 0, d.solar || 0, d.fromGrid || 0, d.toGrid || 0, d.batteryIn || 0, d.batteryOut || 0));
        var E = function (v) { return enNum((v || 0) * sc.f, sc.unit); };
        var lines = '', dots = '', nodes = '', P = EN_POS;
        var flows = [d.solarToGrid, d.solarToHome, d.gridToHome, d.homeToGrid, d.solarToBattery, d.batteryToHome, d.gridToBattery, d.batteryToGrid];
        var total = flows.reduce(function (a, b) { return a + (b || 0); }, 0) || 1;
        // Home Assistant's 6 - share * 5 seconds, a little slower: these lines are much longer on a television
        var dur = function (v) { return (6 - (v / total) * 5) * 1.6; };
        var path = function (id, cls, color, dPath) {
            lines += '<path id="enp-' + id + '" class="enline ' + cls + '" stroke="' + color + '" d="' + dPath + '"/>';
        };
        if (s.gridReturn && hasSolar) {
            path('return', 'return', C.ret, hasBat ? enPath(['M', 45, 0, 'L', 45, 15, 'C', 45, 50, 35, 45, 15, 45, 'L', -5, 45])
                : enPath(['M', 47, 0, 'L', 47, 15, 'C', 47, 55, 37, 50, 17, 50, 'L', -3, 50]));
        }
        if (hasSolar) {
            path('solar', 'solar', C.solar, hasBat ? enPath(['M', 55, 0, 'L', 55, 15, 'C', 55, 50, 65, 45, 85, 45, 'L', 105, 45])
                : enPath(['M', 53, 0, 'L', 53, 15, 'C', 53, 55, 63, 50, 83, 50, 'L', 103, 50]));
        }
        if (hasBat) {
            path('battery-house', 'battery-house', C.batOut, enPath(['M', 55, 100, 'L', 55, 85, 'C', 55, 50, 65, 55, 85, 55, 'L', 105, 55]));
            if (hasGrid) {
                path('battery-grid', 'battery-grid', enHasFlow(d.batteryToGrid) && !enHasFlow(d.gridToBattery) ? C.ret : C.grid,
                    enPath(['M', 45, 100, 'L', 45, 85, 'C', 45, 50, 35, 55, 15, 55, 'L', -5, 55]));
            }
        }
        if (hasBat && hasSolar) { path('battery-solar', 'battery-solar', C.batIn, enPath(['M', 50, 0, 'L', 50, 100])); }
        if (hasGrid) {
            var gy = hasBat ? 50 : hasSolar ? 56 : 53;
            path('grid', 'grid', C.grid, enPath(['M', -5, gy, 'L', 105, gy]));
        }
        if (enHasFlow(d.solarToGrid)) { dots += enDot('enp-return', 'return', C.ret, dur(d.solarToGrid)); }
        if (enHasFlow(d.solarToHome)) { dots += enDot('enp-solar', 'solar', C.solar, dur(d.solarToHome)); }
        if (enHasFlow(d.gridToHome)) { dots += enDot('enp-grid', 'grid', C.grid, dur(d.gridToHome)); }
        if (enHasFlow(d.homeToGrid)) { dots += enDot('enp-grid', 'return', C.ret, dur(d.homeToGrid), true); }
        if (enHasFlow(d.solarToBattery)) { dots += enDot('enp-battery-solar', 'battery-solar', C.batIn, dur(d.solarToBattery)); }
        if (enHasFlow(d.batteryToHome)) { dots += enDot('enp-battery-house', 'battery-house', C.batOut, dur(d.batteryToHome)); }
        if (enHasFlow(d.gridToBattery)) { dots += enDot('enp-battery-grid', 'battery-from-grid', C.grid, dur(d.gridToBattery), true); }
        if (enHasFlow(d.batteryToGrid)) { dots += enDot('enp-battery-grid', 'battery-to-grid', C.ret, dur(d.batteryToGrid)); }
        if (hasGas) {
            lines += '<path id="enp-gas" class="enline gas" stroke="' + C.gas + '" d="M1100,' + (P.gas[1] + EN_R - 12) + ' V' + (P.home[1] - EN_R + 12) + '"/>';
            if (enHasFlow(d.gas)) { dots += enDot('enp-gas', 'gas', C.gas, 2 * 1.6); }
        }
        if (hasWater) {
            lines += '<path id="enp-water" class="enline water" stroke="' + C.water + '" d="M1100,' + (P.home[1] + EN_R - 12) + ' V' + (P.water[1] - EN_R + 12) + '"/>';
            if (enHasFlow(d.water)) { dots += enDot('enp-water', 'water', C.water, 2 * 1.6); }
        }

        if (hasSolar) {
            nodes += enCircle('solar', C.solar, 'Solar', true,
                enIcon(EN_ICON.solar, P.solar[0], P.solar[1] - 30) +
                '<text class="enval" x="' + P.solar[0] + '" y="' + (P.solar[1] + 42) + '" text-anchor="middle">' + E(d.solar) + '</text>');
        }
        if (hasGas) {
            nodes += enCircle('gas', C.gas, 'Gas', true,
                enIcon(EN_ICON.gas, P.gas[0], P.gas[1] - 30) +
                '<text class="enval" x="' + P.gas[0] + '" y="' + (P.gas[1] + 42) + '" text-anchor="middle">' + esc(enNum(d.gas, d.gasUnit)) + '</text>');
        }
        if (hasGrid) {
            var gx = P.grid[0], gyc = P.grid[1], gin = '';
            gin += enIcon(EN_ICON.grid, gx, gyc - 42);
            if (s.gridReturn) {
                gin += enArrow('l', gx - 72, gyc + 2, C.ret) + '<text class="enval small" x="' + (gx - 54) + '" y="' + (gyc + 13) + '" fill="' + C.ret + '">' + E(d.toGrid) + '</text>';
                gin += enArrow('r', gx - 66, gyc + 38, C.grid) + '<text class="enval small" x="' + (gx - 54) + '" y="' + (gyc + 49) + '" fill="' + C.grid + '">' + E(d.fromGrid) + '</text>';
            } else {
                gin += '<text class="enval" x="' + gx + '" y="' + (gyc + 42) + '" text-anchor="middle" fill="' + C.grid + '">' + E(d.fromGrid) + '</text>';
            }
            nodes += enCircle('grid', C.grid, 'Grid', false, gin);
        }
        if (hasBat) {
            var bx = P.battery[0], by = P.battery[1], bin = '';
            bin += enIcon(enBatteryIcon(soc), bx - (soc !== null ? 34 : 0), by - 46);
            if (soc !== null) { bin += '<text class="enval" x="' + (bx - 12) + '" y="' + (by - 34) + '">' + Math.round(soc) + '%</text>'; }
            bin += enArrow('d', bx - 62, by + 6, C.batIn) + '<text class="enval small" x="' + (bx - 46) + '" y="' + (by + 15) + '" fill="' + C.batIn + '">' + E(d.batteryIn) + '</text>';
            bin += enArrow('u', bx - 62, by + 42, C.batOut) + '<text class="enval small" x="' + (bx - 46) + '" y="' + (by + 51) + '" fill="' + C.batOut + '">' + E(d.batteryOut) + '</text>';
            nodes += enCircle('battery', C.batOut, 'Battery', false, bin);
        }
        if (hasWater) {
            nodes += enCircle('water', C.water, 'Water', false,
                enIcon(EN_ICON.water, P.water[0], P.water[1] - 30) +
                '<text class="enval" x="' + P.water[0] + '" y="' + (P.water[1] + 42) + '" text-anchor="middle">' + esc(enNum(d.water, d.waterUnit)) + '</text>');
        }
        // Home: its ring shows where today's energy came from (solar, battery, grid)
        var hx = P.home[0], hy = P.home[1], circ = 2 * Math.PI * EN_R, ring = '';
        var rs = Math.max(d.solarToHome, 0), rb = Math.max(d.batteryToHome, 0), rg = Math.max(d.gridToHome, 0), rt = rs + rb + rg, off = 0;
        if (rt > 0) {
            each([[rs, C.solar], [rb, C.batOut], [rg, C.grid]], function (a) {
                var len = circ * a[0] / rt;
                if (len > 0) {
                    ring += '<circle cx="' + hx + '" cy="' + hy + '" r="' + EN_R + '" class="encirc ring" stroke="' + a[1] + '" stroke-dasharray="' + len.toFixed(2) + ' ' + (circ - len).toFixed(2) +
                        '" stroke-dashoffset="' + (-off).toFixed(2) + '" transform="rotate(-90 ' + hx + ' ' + hy + ')"/>';
                    off += len;
                }
            });
            ring = '<circle cx="' + hx + '" cy="' + hy + '" r="' + EN_R + '" class="encirc" stroke="transparent"/>' + ring;
        }
        nodes += enCircle('home', C.home, '', false,
            enIcon(EN_ICON.home, hx, hy - 30) +
            '<text class="enval" x="' + hx + '" y="' + (hy + 42) + '" text-anchor="middle">' + E(d.home) + '</text>', ring || null);

        return '<svg id="enSvg" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="900" height="582" viewBox="0 0 1300 840">' +
            '<g class="enlines">' + lines + '</g><g class="endots">' + dots + '</g>' + nodes + '</svg>';
    }

    function enTime(ms) {
        var d = new Date(ms), h = d.getHours(), m = ('0' + d.getMinutes()).slice(-2);
        return cfg.clock24 ? h + ':' + m : ((h + 11) % 12 + 1) + ':' + m + (h < 12 ? ' am' : ' pm');
    }

    function renderEnergy() {
        var box = $('enArea');
        if (!box) { return; }
        var s = enSources(ha.energyPrefs), html;
        if (!en.data) {
            html = '<div class="encard"><div class="enempty">' + esc(en.error ||
                (!ha.connected ? 'Waiting for Home Assistant...' : !ha.energyPrefs ? 'Reading the Energy dashboard...' : 'Reading today\'s energy...')) + '</div></div>';
        } else {
            html = '<div class="encard">' + enSvg(s, en.data) +
                '<div class="ennote">' + esc(en.error ? en.error : 'Energy today · from Home Assistant\'s Energy dashboard, which counts it once an hour · read at ' + enTime(en.at)) + '</div></div>';
        }
        if (html !== en.html) {          // a new copy restarts the dots, so only when something changed
            en.html = html;
            box.innerHTML = html;
            // SVG animations put in after the page loaded don't start until their clock is set, and
            // only once the browser has taken them in, so a moment later
            setTimeout(function () {
                var svg = $('enSvg');
                if (svg && svg.setCurrentTime) { svg.setCurrentTime(0); }
            }, 60);
        }
        enAnimate();
    }

    // The dots only run while the page is on screen.
    function enAnimate() {
        var svg = $('enSvg');
        if (!svg || !svg.pauseAnimations) { return; }
        if (page === P_EN) { svg.unpauseAnimations(); } else { svg.pauseAnimations(); }
    }

    function enStatus() {
        var s = enSources(ha.energyPrefs);
        if (!ha.energyPrefs) { return en.known ? 'waiting for Home Assistant' : 'no Energy dashboard found yet'; }
        if (!enHas(s)) { return 'Home Assistant has no Energy dashboard'; }
        var parts = [screenOn(P_EN) ? 'shown' : 'hidden (Settings > Screens)'];
        parts.push([s.grid ? 'grid' : '', s.solar.length ? 'solar' : '', s.battery ? 'battery' + (s.directions ? ' (directions)' : '') : '',
            s.gas.length ? 'gas' : '', s.water.length ? 'water' : ''].filter(function (x) { return x; }).join(', '));
        parts.push(en.error ? en.error : en.at ? 'read at ' + enTime(en.at) : 'not read yet');
        return parts.join(' · ');
    }

    setInterval(function () { if (page === P_EN) { enLoad(false); } }, 60000);

    window.HavenEnergy = {
        sources: function () { return enSources(ha.energyPrefs); },
        data: function () { return en.data; },
        compute: enCompute, split: enSplit, infer: enInfer, status: enStatus,
        load: function () { enLoad(true); }
    };

    // ------------------------------------------------------------------ Music page
    //
    // The optional 6th page, off until you turn it on in Settings > Screens: songs from Home
    // Assistant's media folder (My media, /media on Home Assistant OS), played by the screen itself.
    // Home Assistant lists the folder over the widgets' WebSocket (media_source/browse_media) and
    // hands out a signed link per file (media_source/resolve_media, valid 24 hours), so nothing
    // needs installing on Home Assistant. A plain <audio> element plays it. Cameras and videos
    // pause the music while they're open and resume it after.
    // The music keeps playing while you move between pages: a small player at the top left shows
    // what's on, and the remote's media keys work on every page. Title, artist and cover come from
    // the MP3 tags of the song that's playing and the next one only (never the whole folder), and
    // the names and lengths learnt that way are kept, so the list shows them from then on.

    // ---------------------------------------------------------- settings from Home Assistant
    // The Haven integration (Settings > Devices & services > Haven > Configure) can choose the
    // screens, the widgets and the calendars for every screen that runs Haven. What it sets wins
    // over this screen's own choice and can't be changed here; what it leaves empty stays local.
    // Read over the connection (haven/config) when it opens and every minute after.

    var MANAGED_NOTE = 'Set in Home Assistant: Settings > Devices & services > Haven > Configure';
    var managed = { screens: null, widgets: null, calendars: null, settings: {}, sig: '' };

    // Configure's "Hide settings on the screen": no gear, so nobody changes Haven by mistake. Kept
    // across restarts so the gear doesn't flash at start; back whenever the screen isn't signed in,
    // so it can sign in again.
    function gearHidden() { return !!H.get('hideGear', false) && !!H.ha().token && !ha.authFailed; }

    // A setting from Home Assistant as the type the page uses ("true" -> true, "60" -> 60).
    function settingValue(key, v) {
        var d = DEFAULTS[key];
        if (typeof d === 'boolean') { return v === true || v === 'true'; }
        if (typeof d === 'number') { var n = parseFloat(v); return isNaN(n) ? d : n; }
        return String(v);
    }

    function managedLoad() {
        haSend('haven/config', {}, function (ok, r) {
            if (!ok || !r) { return; }       // an older integration, or Haven isn't installed as one
            var list = function (v) { return v && v.length ? v : null; };
            var m = { screens: list(r.screens), widgets: list(r.widgets), calendars: list(r.calendars), settings: {} }, k;
            for (k in (r.settings || {})) {
                if (r.settings.hasOwnProperty(k) && DEFAULTS.hasOwnProperty(k) && k !== 'widgets' && k !== 'screens' && k !== 'screensOff') {
                    m.settings[k] = settingValue(k, r.settings[k]);
                }
            }
            if (!!r.hide_settings !== !!H.get('hideGear', false)) {
                H.set('hideGear', !!r.hide_settings);
                if (r.hide_settings && mode === 'settings') { closeOverlays(); }
                renderChrome();
            }
            m.sig = JSON.stringify([m.screens, m.widgets, m.calendars, m.settings]);
            if (m.sig === managed.sig) { return; }
            managed = m;
            for (k in m.settings) {
                if (m.settings.hasOwnProperty(k) && cfg[k] !== m.settings[k]) {
                    var before = cfg[k];
                    cfg[k] = m.settings[k];
                    save(k);
                    settingChanged(k, before);
                }
            }
            if (m.screens) {
                cfg.screens = ['home'];
                each(m.screens, function (k) { if (k !== 'home' && PAGE_KEYS.indexOf(k) >= 0) { cfg.screens.push(k); } });
                cfg.screensOff = [];
                each(PAGE_KEYS, function (k) { if (cfg.screens.indexOf(k) < 0) { cfg.screensOff.push(k); } });
                save('screens');
                save('screensOff');
            }
            if (m.widgets) { cfg.widgets = m.widgets.slice(0); save('widgets'); }
            cal.sig = '';
            pagesUpdate();
            renderWidgets();
            if (page === P_CAL) { calLoad(true); }
            if (mode === 'settings') { renderSettings(); }
        });
    }
    setInterval(function () { if (ha.connected) { managedLoad(); } }, 60000);

    // ---------------------------------------------------------- Calendar page
    // The next two weeks of Home Assistant's calendars (calendar.get_events), as an agenda that
    // scrolls under the finger. The calendars: those set in the integration, else all of them.

    var P_CAL = 7;
    var CAL_DAYS = 14, CAL_REFRESH = 300000;
    var CAL_COLORS = ['#4f9dff', '#ff8a4c', '#3ccf8e', '#c77dff', '#ffcc33', '#ff5c7a', '#33d1d1', '#b0b0b0'];
    var cal = { events: null, at: 0, day: '', sig: '', loading: false, error: '', gen: 0, html: '' };

    function calEids() { return managed.calendars || calendarEids(); }

    // An all-day date ("2026-12-30") is that day here; a time carries its own offset.
    function calParse(v) {
        var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v || ''));
        if (m) { return { d: new Date(+m[1], +m[2] - 1, +m[3]), allDay: true }; }
        var d = new Date(v);
        return isNaN(d.getTime()) ? null : { d: d, allDay: false };
    }

    function calLoad(force) {
        var ids = calEids(), today = new Date().toDateString();
        if (!ha.connected || !ids.length || cal.loading) { return; }
        var sig = ids.join(',');
        if (!force && sig === cal.sig && today === cal.day && cal.at && Date.now() - cal.at < CAL_REFRESH) { return; }
        var gen = ++cal.gen, start = new Date(), end;
        start.setHours(0, 0, 0, 0);
        end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + CAL_DAYS);
        cal.loading = true;
        haSend('call_service', { domain: 'calendar', service: 'get_events', target: { entity_id: ids },
            service_data: { start_date_time: start.toISOString(), end_date_time: end.toISOString() }, return_response: true },
            function (ok, res, err) {
                cal.loading = false;
                if (gen !== cal.gen) { return; }
                if (!ok) {
                    cal.error = 'Could not read the calendars (' + ((err && err.message) || 'no answer') + ')';
                    renderCalendar();
                    return;
                }
                var got = (res && res.response) || {}, out = [];
                each(ids, function (eid, ci) {
                    each((got[eid] && got[eid].events) || [], function (ev) {
                        var a = calParse(ev.start), b = calParse(ev.end);
                        if (!a) { return; }
                        out.push({ s: a.d, e: b ? b.d : a.d, allDay: a.allDay, title: ev.summary || '', where: ev.location || '', ci: ci, eid: eid });
                    });
                });
                out.sort(function (x, y) { return (y.allDay - x.allDay) || (x.s - y.s); });
                cal.events = out;
                cal.error = '';
                cal.at = Date.now();
                cal.day = today;
                cal.sig = sig;
                renderCalendar();
            });
    }
    setInterval(function () { if (page === P_CAL) { calLoad(false); } }, 60000);

    function calDayName(d, i) {
        if (i === 0) { return 'Today'; }
        if (i === 1) { return 'Tomorrow'; }
        return DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()];
    }

    function calName(eid) {
        var st = ha.states[eid];
        return (st && st.attributes && st.attributes.friendly_name) || eid.replace(/^calendar\./, '').replace(/_/g, ' ');
    }

    function renderCalendar() {
        var box = $('calArea');
        if (!box) { return; }
        var html;
        if (!cal.events) {
            html = '<div class="calcard"><div class="calempty">' + esc(cal.error ||
                (!ha.connected ? 'Waiting for Home Assistant...' : 'Reading the calendars...')) + '</div></div>';
        } else {
            var t0 = new Date(), days = [], i, many = calEids().length > 1;
            t0.setHours(0, 0, 0, 0);
            for (i = 0; i < CAL_DAYS; i++) { days.push({ d: new Date(t0.getFullYear(), t0.getMonth(), t0.getDate() + i), evs: [] }); }
            // each event once: on its first day in these two weeks
            each(cal.events, function (ev) {
                var end = days[CAL_DAYS - 1].d.getTime() + 86400000, s0 = ev.s.getTime(), e0 = ev.e.getTime(), now0 = t0.getTime();
                if (s0 >= end || e0 < now0 || (e0 === now0 && e0 > s0)) { return; }     // outside these two weeks
                for (i = CAL_DAYS - 1; i > 0 && days[i].d > ev.s; i--) { /* the day it starts, or today */ }
                days[i].evs.push(ev);
            });
            var list = '';
            each(days, function (day, n) {
                if (!day.evs.length && n > 0) { return; }
                var next = new Date(day.d.getFullYear(), day.d.getMonth(), day.d.getDate() + 1), rows = '';
                each(day.evs, function (ev) {
                    var when, last = new Date(ev.e.getTime() - (ev.allDay ? 86400000 : 0));
                    if (ev.allDay) {
                        when = ev.e - ev.s > 86400000 ? 'Until ' + DAYS[last.getDay()].slice(0, 3) + ' ' + last.getDate() : 'All day';
                    } else if (ev.s < day.d) {
                        when = ev.e < next ? 'Until ' + enTime(ev.e) : 'All day';
                    } else {
                        when = enTime(ev.s) + (ev.e > ev.s && ev.e < next ? ' – ' + enTime(ev.e) : '');
                    }
                    var sub = [];
                    if (ev.where) { sub.push(esc(ev.where)); }
                    if (many) { sub.push(esc(calName(ev.eid))); }
                    rows += '<div class="calev"><i style="background:' + CAL_COLORS[ev.ci % CAL_COLORS.length] + '"></i>' +
                        '<span class="when">' + when + '</span><span class="what">' + (esc(ev.title) || '(no title)') +
                        (sub.length ? '<small>' + sub.join(' · ') + '</small>' : '') + '</span></div>';
                });
                list += '<div class="calday"><h3>' + calDayName(day.d, n) + '</h3>' +
                    (rows || '<div class="calnone">Nothing today</div>') + '</div>';
            });
            var any = false;
            each(days, function (day) { if (day.evs.length) { any = true; } });
            if (!any) { list += '<div class="calnone">Nothing in the next two weeks</div>'; }
            if (cal.error) { list += '<div class="calnone">' + esc(cal.error) + '</div>'; }
            html = '<div class="calcard" id="calList">' + list + '</div>';
        }
        if (html !== cal.html) {
            var keep = $('calList') ? $('calList').scrollTop : 0;
            cal.html = html;
            box.innerHTML = html;
            if ($('calList')) { $('calList').scrollTop = keep; }
        }
    }

    var P_MUS = 4;
    var MUS_ROOT = 'media-source://media_source';
    var MUS_ROW_H = 84, MUS_PAGE_ROWS = 7, MUS_KEEP = 400;
    // the list is as tall as the page leaves it (see #musList in style.css)
    function musListH() { return boxH('musList', 470); }
    var MUS_ART = /^(cover|folder|front|album)\.(jpe?g|png)$/i;
    var MUS_FORMATS = [['MP3', 'audio/mpeg'], ['AAC', 'audio/mp4'], ['FLAC', 'audio/flac'], ['OGG', 'audio/ogg'], ['WAV', 'audio/wav']];
    var MUS_ICON = {
        play: '<svg class="glyph" viewBox="0 0 100 100"><path d="M38 26 L76 50 L38 74 Z" fill="currentColor" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/></svg>',
        pause: '<svg class="glyph" viewBox="0 0 100 100" fill="currentColor"><rect x="30" y="26" width="14" height="48" rx="4"/><rect x="56" y="26" width="14" height="48" rx="4"/></svg>',
        prev: '<svg class="glyph" viewBox="0 0 100 100"><path d="M72 28 L40 50 L72 72 Z" fill="currentColor" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/><path d="M30 28 V72" stroke="currentColor" stroke-width="8" stroke-linecap="round"/></svg>',
        next: '<svg class="glyph" viewBox="0 0 100 100"><path d="M28 28 L60 50 L28 72 Z" fill="currentColor" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/><path d="M70 28 V72" stroke="currentColor" stroke-width="8" stroke-linecap="round"/></svg>',
        note: '<svg class="glyph" viewBox="0 0 100 100"><path d="M40 70 V30 L76 22 V62" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/><circle cx="31" cy="70" r="10" fill="currentColor"/><circle cx="67" cy="62" r="10" fill="currentColor"/></svg>',
        folder: '<svg class="glyph" viewBox="0 0 100 100"><path d="M14 30 H40 L48 38 H86 V74 H14 Z" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/></svg>'
    };
    var MUS_HELD = { camera: 'Paused while a camera is open', video: 'Paused while a film plays', hidden: 'Paused' };

    var mus = {
        dirs: null, autoRoot: '', autoTitle: '', path: [], items: [], playable: [], dirArt: {},
        loadedAt: 0, loading: false, error: '', gen: 0, f: null, scrollY: 0, focusShown: false,
        queue: [], order: [], qi: -1, active: false, playing: false, buffering: false, tok: 0, pos: 0, dur: 0, startAt: 0,
        fails: 0, held: null, resumeAfterHold: false, urls: {}, tags: {}, tagOrder: [], art: { id: '', url: '' },
        awake: null, savedAt: 0, lastSec: -1, can: {}, persistTimer: null
    };
    var musNames = H.get('musNames', null) || {};    // { id: { t, a, b } } title, artist, album from the tags
    var musDurs = H.get('musDurs', null) || {};      // { id: seconds }
    var musSaved = H.get('musState', null);          // the last queue and position, for Resume

    // ---------------------------------------------------- Home Assistant's media folder

    function musBrowse(id) {
        return new Promise(function (ok, bad) {
            if (!ha.connected) { bad(new Error('Home Assistant is not connected')); return; }
            haSend('media_source/browse_media', { media_content_id: id }, function (s, res, err) {
                if (s && res) { ok(res); } else { bad(new Error((err && err.message) || 'no answer')); }
            });
        });
    }

    // A signed link Home Assistant serves the file on (the screen's <audio> can't send the token).
    function musResolve(id) {
        var c = mus.urls[id];
        if (c && Date.now() - c.at < 20 * 3600000) { return Promise.resolve(c.url); }
        return new Promise(function (ok, bad) {
            if (!ha.connected) { bad(new Error('Home Assistant is not connected')); return; }
            haSend('media_source/resolve_media', { media_content_id: id }, function (s, res, err) {
                if (!s || !res || !res.url) { bad(new Error((err && err.message) || 'no link for this file')); return; }
                var url = /^https?:/i.test(res.url) ? res.url : H.ha().url + res.url;
                mus.urls[id] = { url: url, at: Date.now() };
                ok(url);
            });
        });
    }

    function musCanPlay(mime) {
        if (!mime) { return false; }
        if (!mus.can.hasOwnProperty(mime)) {
            try { mus.can[mime] = !!$('musAudio').canPlayType(mime); } catch (e) { mus.can[mime] = false; }
        }
        return mus.can[mime];
    }

    function musFormats() {
        var out = [];
        each(MUS_FORMATS, function (f) { out.push(f[0] + (musCanPlay(f[1]) ? ' yes' : ' no')); });
        return out.join(', ');
    }

    // The top folders of My media: Settings > Music folder lists them, and "Automatic" picks Music.
    function musLoadDirs() {
        return musBrowse(MUS_ROOT).then(function (res) {
            var dirs = [], auto = null;
            each(res.children || [], function (c) { if (c.can_expand) { dirs.push([c.media_content_id, c.title]); } });
            each(dirs, function (d) { if (!auto && /^music$/i.test(d[1])) { auto = d; } });
            mus.dirs = dirs;
            mus.autoRoot = auto ? auto[0] : MUS_ROOT;
            mus.autoTitle = auto ? auto[1] : 'My media';
            musDirOptions();
            if (mode === 'settings') { renderSettings(); }
        });
    }

    function musDirOptions() {
        var o = [['', 'Automatic (' + (mus.dirs ? mus.autoTitle : 'a folder named Music') + ')']], have = {};
        if (mus.dirs) {
            o.push([MUS_ROOT, 'All of My media']);
            each(mus.dirs, function (d) { o.push([d[0], d[1]]); have[d[0]] = true; });
        }
        if (cfg.musDir && cfg.musDir !== MUS_ROOT && !have[cfg.musDir]) { o.push([cfg.musDir, cfg.musDirName || 'the saved folder']); }
        if (cfg.musDir === MUS_ROOT && !mus.dirs) { o.push([MUS_ROOT, 'All of My media']); }
        each(SETTINGS_DEF, function (def) { if (def.key === 'musDir') { def.options = o; } });
    }

    function musRootId() { return cfg.musDir || mus.autoRoot || MUS_ROOT; }
    function musRootTitle() {
        var id = musRootId();
        if (id === MUS_ROOT) { return 'My media'; }
        return cfg.musDir ? (cfg.musDirName || 'Music') : (mus.autoTitle || 'Music');
    }

    function musFolderChanged() {
        mus.gen++;
        mus.loading = false;
        mus.path = [];
        mus.items = [];
        mus.playable = [];
        mus.loadedAt = 0;
        mus.error = '';
        mus.f = null;
        mus.scrollY = 0;
        if (pos(P_MUS) >= 0) { musLoad(true); }
    }

    // Natural order, ignoring case: "2 Song" before "10 Song".
    function musSortKey(s) {
        return String(s || '').toLowerCase().replace(/\d+/g, function (n) { return ('0000000000' + n).slice(-10); });
    }

    function musLoad(force) {
        if (mus.loading) { return; }
        if (!force && mus.loadedAt && Date.now() - mus.loadedAt < 120000) { return; }
        if (!H.ha().token || !ha.connected) { musRender(); return; }
        mus.loading = true;
        var gen = ++mus.gen;
        if (!mus.loadedAt) { musRender(); }
        (mus.dirs ? Promise.resolve() : musLoadDirs()).then(function () {
            if (gen !== mus.gen) { return null; }
            if (!mus.path.length) { mus.path = [{ id: musRootId(), title: musRootTitle() }]; }
            return musBrowse(mus.path[mus.path.length - 1].id);
        }).then(function (res) {
            if (gen !== mus.gen || !res) { return; }
            mus.loading = false;
            mus.error = '';
            mus.loadedAt = Date.now();
            musSetItems(res);
            var arrived = page === P_MUS && String(sel[P_MUS] || '').indexOf('edge:') === 0 && !selBeforeEdge[P_MUS];
            if (arrived) { sel[P_MUS] = 'mus'; }
            if (page === P_MUS) { unpark(); }
            musRender();
            if (arrived || page === P_MUS) { applyFocus(); }
        }, function (e) {
            if (gen !== mus.gen) { return; }
            mus.loading = false;
            if (mus.path.length > 1) {          // a folder that went away: back to the music folder
                mus.path = mus.path.slice(0, 1);
                musLoad(true);
                return;
            }
            mus.loadedAt = 0;
            mus.items = [];
            mus.playable = [];
            mus.error = 'Couldn\'t open ' + musRootTitle() + ' on Home Assistant (' + e.message + '). Put your songs in /media/Music, ' +
                'or pick another folder in Settings > Music folder.';
            musRender();
        });
    }

    function musSetItems(res) {
        var dirs = [], tracks = [], art = '', here = res.media_content_id;
        each(res.children || [], function (c) {
            if (c.can_expand) {
                dirs.push({ kind: 'dir', id: c.media_content_id, file: c.title });
            } else if (c.can_play && (c.media_class === 'music' || /^audio\//i.test(c.media_content_type || ''))) {
                tracks.push({ kind: 'track', id: c.media_content_id, file: c.title, mime: c.media_content_type || '', dir: here });
            } else if (!art && c.media_class === 'image' && MUS_ART.test(c.title || '')) {
                art = c.media_content_id;
            }
        });
        function byName(a, b) { var x = musSortKey(a.file), y = musSortKey(b.file); return x < y ? -1 : x > y ? 1 : 0; }
        dirs.sort(byName);
        tracks.sort(byName);
        var playable = [];
        each(tracks, function (t) { t.ok = musCanPlay(t.mime); if (t.ok) { playable.push(t); } });
        if (art) { mus.dirArt[here] = art; } else { delete mus.dirArt[here]; }
        mus.items = dirs.concat(tracks);
        mus.playable = playable;
        if (mus.cameFrom) {
            each(mus.items, function (it, i) { if (it.id === mus.cameFrom) { mus.f = { z: 'item', i: i, c: 0 }; } });
            mus.cameFrom = '';
        }
        musFix();
    }

    // ---------------------------------------------------- names

    // "03 - Artist - Song Title.mp3" -> { title: "Song Title", artist: "Artist" }. A number is a track
    // number only with a separator after it or a leading zero, so "12 Days of Christmas" stays whole.
    function musParseName(file) {
        var s = String(file || '').replace(/\.[a-z0-9]{2,5}$/i, '').replace(/_/g, ' ').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
        var m = /^(?:\d{1,3}\s*[-.)]\s*|0\d\s+)(.+)$/.exec(s);
        if (m) { s = m[1]; }
        var parts = s.split(' - ');
        if (parts.length > 1 && parts[0] && parts.slice(1).join(' - ')) {
            return { title: parts.slice(1).join(' - '), artist: parts[0] };
        }
        return { title: s || String(file || ''), artist: '' };
    }

    function musInfo(t) {
        var g = musNames[t.id], p = musParseName(t.file);
        return { title: (g && g.t) || p.title, artist: (g && g.a) || p.artist, album: (g && g.b) || '' };
    }

    function musClock(s) {
        s = Math.max(0, Math.floor(s || 0));
        var h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
        return (h ? h + ':' + pad(m) : m) + ':' + pad(s % 60);
    }

    // Names and lengths are kept on the screen, at most MUS_KEEP of each.
    function musPersistSoon() {
        if (mus.persistTimer) { return; }
        mus.persistTimer = setTimeout(function () {
            mus.persistTimer = null;
            each([musNames, musDurs], function (o) {
                var k = keys(o);
                for (var i = 0; i < k.length - MUS_KEEP; i++) { delete o[k[i]]; }
            });
            H.set('musNames', musNames);
            H.set('musDurs', musDurs);
        }, 5000);
    }

    // ---------------------------------------------------- MP3 tags (ID3v2.2 to 2.4)
    //
    // Only the start of the file is fetched, with a Range request: 64 KB first, then the whole tag
    // if a large cover picture doesn't fit (up to 3 MB). Anything unexpected means "no tags".

    function musRange(url, from, to) {
        return new Promise(function (ok, bad) {
            var x = new XMLHttpRequest();
            try {
                x.open('GET', url, true);
                x.responseType = 'arraybuffer';
                x.timeout = 10000;
                x.setRequestHeader('Range', 'bytes=' + from + '-' + to);
                x.onload = function () {
                    if ((x.status === 206 || x.status === 200) && x.response) { ok(new Uint8Array(x.response)); }
                    else { bad(new Error('HTTP ' + x.status)); }
                };
                x.onerror = function () { bad(new Error('not reachable')); };
                x.ontimeout = function () { bad(new Error('timed out')); };
                x.send();
            } catch (e) {
                bad(e);
            }
        });
    }

    function musSyncsafe(b, i) { return ((b[i] & 0x7f) << 21) | ((b[i + 1] & 0x7f) << 14) | ((b[i + 2] & 0x7f) << 7) | (b[i + 3] & 0x7f); }
    function musBe32(b, i) { return ((b[i] << 24) >>> 0) + (b[i + 1] << 16) + (b[i + 2] << 8) + b[i + 3]; }

    // Bytes the tag takes at the start of the file, header included; 0 without one.
    function musId3Size(b) {
        if (b.length < 10 || b[0] !== 0x49 || b[1] !== 0x44 || b[2] !== 0x33 || b[3] < 2 || b[3] > 4) { return 0; }
        return 10 + musSyncsafe(b, 6) + (b[5] & 0x10 ? 10 : 0);
    }

    function musUnsync(b) {                 // 0xFF 0x00 was written for every 0xFF
        var out = new Uint8Array(b.length), n = 0, i;
        for (i = 0; i < b.length; i++) { out[n++] = b[i]; if (b[i] === 0xff && b[i + 1] === 0x00) { i++; } }
        return out.subarray(0, n);
    }

    function musLatin1(b) {
        var s = '', i;
        for (i = 0; i < b.length; i++) { s += String.fromCharCode(b[i]); }
        return s;
    }

    // ID3 text: 0 = ISO-8859-1, 1 = UTF-16 with BOM, 2 = UTF-16BE, 3 = UTF-8. The first value only.
    function musDecode(b, enc) {
        var s = '', i, le = false;
        if (enc === 1 || enc === 2) {
            i = 0;
            if (enc === 1 && b.length > 1) {
                if (b[0] === 0xff && b[1] === 0xfe) { le = true; i = 2; } else if (b[0] === 0xfe && b[1] === 0xff) { i = 2; }
            }
            for (; i + 1 < b.length; i += 2) {
                var c = le ? b[i] | (b[i + 1] << 8) : (b[i] << 8) | b[i + 1];
                if (!c) { break; }
                s += String.fromCharCode(c);
            }
        } else {
            var end = 0;
            while (end < b.length && b[end]) { end++; }
            s = musLatin1(b.subarray(0, end));
            if (enc === 3) { try { s = decodeURIComponent(escape(s)); } catch (e) { /* not valid UTF-8: keep the bytes */ } }
        }
        return s.replace(/^\s+|\s+$/g, '');
    }

    function musFrame(id, d, out) {
        var key = { TIT2: 't', TT2: 't', TPE1: 'a', TP1: 'a', TPE2: 'aa', TP2: 'aa', TALB: 'b', TAL: 'b' }[id];
        if (key) {
            if (!out[key] && d.length > 1) { out[key] = musDecode(d.subarray(1), d[0]); }
            return;
        }
        if ((id !== 'APIC' && id !== 'PIC') || d.length < 8) { return; }
        var enc = d[0], p = 1, mime, q;
        if (id === 'PIC') {
            mime = musLatin1(d.subarray(1, 4)).toLowerCase();
            p = 4;
        } else {
            q = 1;
            while (q < d.length && d[q]) { q++; }
            mime = musLatin1(d.subarray(1, q)).toLowerCase();
            p = q + 1;
        }
        if (mime.indexOf('/') < 0) { mime = 'image/' + mime; }
        mime = mime.replace('/jpg', '/jpeg');
        var type = d[p];
        p++;
        q = p;
        if (enc === 1 || enc === 2) { while (q + 1 < d.length && (d[q] || d[q + 1])) { q += 2; } q += 2; }
        else { while (q < d.length && d[q]) { q++; } q++; }
        if (q >= d.length || !/^image\/(jpeg|png|gif|webp|bmp)$/.test(mime)) { return; }
        if (out.pic && (out.pic.type === 3 || type !== 3)) { return; }      // the front cover wins
        out.pic = { mime: mime, type: type, data: d.subarray(q) };
    }

    function musId3(all) {
        var size = musId3Size(all);
        if (!size) { return null; }
        var ver = all[3], flags = all[5], b = all.subarray(10, Math.min(all.length, size)), i = 0, out = {};
        if (ver < 4 && (flags & 0x80)) { b = musUnsync(b); }
        if (ver > 2 && (flags & 0x40) && b.length > 4) { i = ver === 3 ? 4 + musBe32(b, 0) : musSyncsafe(b, 0); }
        var idLen = ver === 2 ? 3 : 4, hdr = ver === 2 ? 6 : 10;
        while (i + hdr <= b.length) {
            var id = musLatin1(b.subarray(i, i + idLen));
            if (!/^[A-Z0-9]+$/.test(id)) { break; }                      // padding
            var len = ver === 2 ? (b[i + 3] << 16) | (b[i + 4] << 8) | b[i + 5] : ver === 4 ? musSyncsafe(b, i + 4) : musBe32(b, i + 4);
            var ff = ver === 2 ? 0 : b[i + 9], start = i + hdr, end = start + len;
            if (end > b.length) { break; }                               // cut off: the rest wasn't fetched
            var d = b.subarray(start, end);
            var skip = ver === 3 ? (ff & 0xc0) : ver === 4 ? (ff & 0x0c) : 0;   // compressed or encrypted
            if (ver === 4 && (ff & 0x40)) { d = d.subarray(1); }               // group byte
            if (ver === 4 && (ff & 0x01)) { d = d.subarray(4); }               // data length
            if (ver === 4 && (ff & 0x02)) { d = musUnsync(d); }
            if (!skip && d.length) { musFrame(id, d, out); }
            i = end;
        }
        if (!out.a && out.aa) { out.a = out.aa; }
        delete out.aa;
        return out;
    }

    // Tags for a song: its names are kept for the list, its cover becomes a blob URL. At most 6
    // covers are held; older ones are let go.
    function musTags(t) {
        if (!t || mus.tags[t.id]) { return; }
        mus.tags[t.id] = { art: '', done: false };
        mus.tagOrder.push(t.id);
        while (mus.tagOrder.length > 6) {
            var old = mus.tagOrder.shift(), cur = musCur();
            if (cur && cur.id === old) { mus.tagOrder.push(old); break; }
            if (mus.tags[old] && mus.tags[old].art) { try { URL.revokeObjectURL(mus.tags[old].art); } catch (e) { /* gone */ } }
            delete mus.tags[old];
        }
        function done(tag) {
            var slot = mus.tags[t.id];
            if (!slot) { return; }
            slot.done = true;
            if (tag && (tag.t || tag.a || tag.b)) {
                musNames[t.id] = { t: tag.t || '', a: tag.a || '', b: tag.b || '' };
                musPersistSoon();
            }
            if (tag && tag.pic) {
                try { slot.art = URL.createObjectURL(new Blob([tag.pic.data], { type: tag.pic.mime })); } catch (e) { slot.art = ''; }
            }
            var c = musCur();
            if (c && c.id === t.id) { musArt(); musRenderNow(); musMini(); }
            musRenderList();
        }
        if (!/mpeg|mp3/i.test(t.mime || '')) { done(null); return; }
        musResolve(t.id).then(function (url) {
            return musRange(url, 0, 65535).then(function (b) {
                var need = musId3Size(b);
                if (!need || need <= b.length || need > 3 * 1048576) { return b; }
                return musRange(url, 0, need - 1).then(null, function () { return b; });
            });
        }).then(function (b) { done(musId3(b)); }, function () { done(null); });
    }

    // The card's picture: the song's own cover, else cover.jpg / folder.jpg in its folder.
    function musArt() {
        var t = musCur(), want = '', tag = t && mus.tags[t.id];
        if (tag && tag.art) { want = tag.art; }
        if (want || !t || !mus.dirArt[t.dir]) { musShowArt(t ? t.id : '', want); return; }
        if (tag && !tag.done) { return; }                          // the song's own cover may still come
        musResolve(mus.dirArt[t.dir]).then(function (url) {
            var c = musCur();
            if (c && c.id === t.id && !(mus.tags[t.id] && mus.tags[t.id].art)) { musShowArt(t.id, url); }
        }, function () { /* no picture */ });
    }

    function musShowArt(id, url) {
        mus.art = { id: id, url: url };
        var el = $('musArt');
        if (!el) { return; }
        el.style.backgroundImage = url ? 'url("' + url + '")' : '';
        el.className = url ? 'pic' : '';
    }

    // ---------------------------------------------------- playing

    function musCur() { return mus.qi >= 0 && mus.qi < mus.order.length ? mus.queue[mus.order[mus.qi]] || null : null; }

    function musShuffled(n, first) {
        var o = [], i, j, x;
        for (i = 0; i < n; i++) { if (i !== first) { o.push(i); } }
        for (i = o.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); x = o[i]; o[i] = o[j]; o[j] = x; }
        if (first >= 0) { o.unshift(first); }
        return o;
    }

    function musLinear(n) { var o = []; for (var i = 0; i < n; i++) { o.push(i); } return o; }

    // start: index in the playable songs of this folder, -1 = any (shuffled) or the first
    function musPlayFolder(start, shuffle) {
        if (!mus.playable.length) { return; }
        if (shuffle !== undefined && cfg.musShuffle !== shuffle) { cfg.musShuffle = shuffle; save('musShuffle'); }
        mus.queue = mus.playable.slice(0);
        var n = mus.queue.length;
        if (cfg.musShuffle) {
            mus.order = musShuffled(n, start >= 0 ? start : Math.floor(Math.random() * n));
            mus.qi = 0;
        } else {
            mus.order = musLinear(n);
            mus.qi = Math.max(0, start);
        }
        mus.fails = 0;
        musStart(0);
    }

    function musStart(at) {
        var t = musCur(), tok = ++mus.tok, a = $('musAudio');
        if (!t) { musStop(); return; }
        mus.active = true;
        mus.held = null;
        mus.playing = true;
        mus.buffering = true;
        mus.pos = at || 0;
        mus.startAt = at || 0;
        mus.dur = musDurs[t.id] || 0;
        mus.lastSec = -1;
        musAwake(true);
        musShowArt(t.id, '');
        musTags(t);
        musArt();
        musRenderNow();
        musRenderList();
        musMini();
        musSave();
        musResolve(t.id).then(function (url) {
            if (tok !== mus.tok) { return; }
            a.src = url;
            musPlayEl();
        }, function (e) {
            if (tok === mus.tok) { musFail(e.message); }
        });
    }

    function musPlayEl() {
        var a = $('musAudio'), tok = mus.tok, p;
        try { p = a.play(); } catch (e) { musFail(e.message || String(e)); return; }
        if (p && p.then) {
            p.then(null, function (e) {
                if (tok !== mus.tok || (e && e.name === 'AbortError')) { return; }
                if (e && e.name === 'NotAllowedError') {               // a desktop browser wants a key press first
                    mus.playing = false;
                    musAwake(false);
                    musRenderNow();
                    musMini();
                    toast('Tap Play on the Music page to start the music', 4000);
                    return;
                }
                musFail((e && (e.message || e.name)) || 'play refused');
            });
        }
    }

    // Lets go of the file, so the screen's decoder is free for a camera or a film.
    function musRelease() {
        var a = $('musAudio');
        try { a.pause(); } catch (e) { /* not playing */ }
        if (a.getAttribute('src')) {
            a.removeAttribute('src');
            try { a.load(); } catch (e) { /* nothing loaded */ }
        }
    }

    function musToggle() {
        if (!mus.active) { musResume(); return; }
        if (mus.held && mus.held !== 'hidden') { return; }
        if (mus.held) { mus.held = null; }
        var a = $('musAudio');
        if (mus.playing) {
            mus.pos = a.currentTime || mus.pos;
            try { a.pause(); } catch (e) { /* already */ }
            mus.playing = false;
            musAwake(false);
            musSave();
        } else if (a.getAttribute('src')) {
            mus.playing = true;
            musAwake(true);
            musPlayEl();
        } else {
            musStart(mus.pos);
            return;
        }
        musRenderNow();
        musRenderList();
        musMini();
    }

    // manual: Next on the remote or the card, which wraps even with Repeat off
    function musNext(manual) {
        if (!mus.active) { return; }
        var n = mus.order.length;
        if (mus.qi < n - 1) {
            mus.qi++;
        } else if (cfg.musRepeat === 'off' && !manual) {
            mus.qi = 0;                              // the end: back to the first song, waiting
            mus.pos = 0;
            mus.tok++;
            musRelease();
            mus.playing = false;
            musAwake(false);
            musSave();
            musRenderNow();
            musRenderList();
            musMini();
            return;
        } else {
            if (cfg.musShuffle && n > 2) {           // a new order for the next round, not starting with the song just heard
                var last = mus.order[mus.qi];
                do { mus.order = musShuffled(n, -1); } while (mus.order[0] === last);
            }
            mus.qi = 0;
        }
        musStart(0);
    }

    function musPrev() {
        if (!mus.active) { return; }
        var a = $('musAudio');
        if ((a.currentTime || mus.pos) > 4 && a.getAttribute('src')) {
            try { a.currentTime = 0; } catch (e) { /* not seekable */ }
            mus.pos = 0;
            if (!mus.playing) { musToggle(); }
            return;
        }
        mus.qi = mus.qi > 0 ? mus.qi - 1 : mus.order.length - 1;
        musStart(0);
    }

    function musEnded() {
        if (cfg.musRepeat === 'one') { musStart(0); } else { musNext(false); }
    }

    // Stop ends the session; Resume (or Play on the remote) picks it up again.
    function musStop() {
        if (mus.active) { mus.pos = $('musAudio').currentTime || mus.pos; musSave(); }
        mus.tok++;
        musRelease();
        mus.active = false;
        mus.playing = false;
        mus.buffering = false;
        mus.held = null;
        musAwake(false);
        musShowArt('', '');
        musFix();
        musRenderNow();
        musRenderList();
        musMini();
        applyFocus();
    }

    function musFail(msg) {
        var t = musCur(), title = t ? musInfo(t).title : 'this song';
        H.set('musLast', { at: Date.now(), title: title, error: msg });
        mus.fails++;
        if (mus.fails >= mus.order.length) {
            musStop();
            toast('The music stopped: ' + title + ' wouldn\'t play (' + msg + ')', 7000);
            return;
        }
        toast('Skipped ' + title + ': ' + msg, 5000);
        musNext(true);
    }

    function musSetShuffle(on) {
        cfg.musShuffle = on;
        save('musShuffle');
        if (mus.active && mus.order.length > 1) {
            var cur = mus.order[mus.qi];
            if (on) { mus.order = musShuffled(mus.order.length, cur); mus.qi = 0; }
            else { mus.order = musLinear(mus.queue.length); mus.qi = cur; }
            musSave();
        }
        musRenderNow();
    }

    function musCycleRepeat() {
        var o = ['all', 'one', 'off'];
        cfg.musRepeat = o[(o.indexOf(cfg.musRepeat) + 1) % o.length];
        save('musRepeat');
        musRenderNow();
    }

    // A camera, a film or leaving Haven: the file is let go and the spot remembered.
    function musHold(reason) {
        if (!mus.active) { return; }
        if (!mus.held) { mus.resumeAfterHold = mus.playing; }
        mus.held = reason;
        var a = $('musAudio');
        if (a.getAttribute('src')) { mus.pos = a.currentTime || mus.pos; }
        mus.tok++;
        musRelease();
        mus.playing = false;
        mus.buffering = false;
        musAwake(false);
        musSave();
        musRenderNow();
        musRenderList();
        musMini();
    }

    // play: carry on if it was playing (after a camera or a film); after leaving Haven it waits for Play.
    function musUnhold(reason, play) {
        if (!mus.active || mus.held !== reason) { return; }
        if (play && mus.resumeAfterHold) { musStart(mus.pos); return; }
        mus.held = null;
        musRenderNow();
        musMini();
    }

    // The shell applies a downloaded design update after 20 s without a key press, which would cut
    // the music off. While it plays, Haven tells the shell it's in use, as during a film.
    function musAwake(on) {
        clearInterval(mus.awake);
        mus.awake = null;
        if (!on) { return; }
        mus.awake = setInterval(function () {
            try {
                var ev = document.createEvent('Event');
                ev.initEvent('keydown', true, true);
                document.dispatchEvent(ev);
            } catch (e) { /* nothing to do */ }
        }, 10000);
    }

    function musSave() {
        var t = musCur();
        if (!t) { return; }
        var q = mus.queue, order = mus.order, qi = mus.qi;
        if (q.length > MUS_KEEP) {                   // a very long queue: the songs from here on
            q = [];
            for (var i = qi; i < order.length && q.length < MUS_KEEP; i++) { q.push(mus.queue[order[i]]); }
            order = musLinear(q.length);
            qi = 0;
        }
        var inf = musInfo(t), list = [];
        each(q, function (s) { list.push({ id: s.id, file: s.file, mime: s.mime, dir: s.dir }); });
        musSaved = { at: Date.now(), queue: list, order: order, qi: qi, pos: Math.floor(mus.pos || 0), title: inf.title, artist: inf.artist };
        mus.savedAt = Date.now();
        H.set('musState', musSaved);
    }

    function musResume() {
        var s = musSaved;
        if (!s || !s.queue || !s.queue.length) { return; }
        mus.queue = [];
        each(s.queue, function (t) { mus.queue.push({ kind: 'track', id: t.id, file: t.file, mime: t.mime, dir: t.dir, ok: musCanPlay(t.mime) }); });
        var n = mus.queue.length;
        mus.order = s.order && s.order.length === n ? s.order.slice(0) : musLinear(n);
        mus.qi = s.qi >= 0 && s.qi < n ? s.qi : 0;
        mus.fails = 0;
        musStart(s.pos || 0);
        applyFocus();
    }

    function musTick() {
        var a = $('musAudio');
        if (mus.held || !a.getAttribute('src')) { return; }
        mus.pos = a.currentTime || 0;
        var sec = Math.floor(mus.pos);
        if (sec === mus.lastSec) { return; }
        mus.lastSec = sec;
        var pct = mus.dur > 0 ? Math.min(100, mus.pos / mus.dur * 100) : 0;
        var fill = $('musFill');
        if (fill) { fill.style.width = pct + '%'; }
        var p = $('musPos');
        if (p) { p.textContent = musClock(mus.pos); }
        $('musMiniFill').style.width = pct + '%';
        if (mus.playing && Date.now() - mus.savedAt > 15000) { musSave(); }
    }

    function musInit() {
        var a = $('musAudio');
        a.preload = 'auto';
        a.addEventListener('loadedmetadata', function () {
            var t = musCur();
            if (mus.startAt > 1) { try { a.currentTime = mus.startAt; } catch (e) { /* from the start */ } }
            mus.startAt = 0;
            if (t && isFinite(a.duration) && a.duration > 0) {
                mus.dur = a.duration;
                if (musDurs[t.id] !== Math.round(a.duration)) { musDurs[t.id] = Math.round(a.duration); musPersistSoon(); }
                var d = $('musDur');
                if (d) { d.textContent = musClock(mus.dur); }
            }
        });
        a.addEventListener('playing', function () {
            if (!a.getAttribute('src')) { return; }
            mus.buffering = false;
            mus.fails = 0;
            musRenderNow();
            var n = mus.qi + 1 < mus.order.length ? mus.queue[mus.order[mus.qi + 1]] : null;
            if (n) { musResolve(n.id).then(function () { musTags(n); }, function () { /* tried again when it's on */ }); }
        });
        a.addEventListener('waiting', function () {
            if (!a.getAttribute('src') || mus.buffering) { return; }
            mus.buffering = true;
            musRenderNow();
        });
        a.addEventListener('timeupdate', musTick);
        a.addEventListener('ended', function () { if (a.getAttribute('src')) { musEnded(); } });
        a.addEventListener('error', function () {
            if (!a.getAttribute('src') || !mus.active || mus.held) { return; }
            var code = a.error ? a.error.code : 0;
            musFail(code === 4 ? 'the file is missing, or this screen can\'t play it' : code === 2 ? 'network error' : code === 3 ? 'the file is damaged' : 'player error ' + code);
        });
        musDirOptions();
        musMini();
    }

    // ---------------------------------------------------- keys

    // Space on every page pauses or plays the music (not in the video or camera player).
    function musMediaKey(k) {
        if (k !== KEY.SPACE) { return false; }
        if (!mus.active) {
            if (musSaved && screenOn(P_MUS)) { musResume(); return true; }
            return false;
        }
        musToggle();
        return true;
    }

    // Focus on the page: the card's buttons ('ctl'), Play all / Shuffle ('act'), or a row of the list ('item').
    function musCtl() {
        if (mus.active) { return ['prev', 'pp', 'next', 'shuffle', 'repeat']; }
        return musSaved && musSaved.queue && musSaved.queue.length ? ['resume'] : [];
    }

    function musZones() {
        var z = [];
        if (musCtl().length) { z.push('ctl'); }
        if (mus.playable.length) { z.push('act'); }
        return z;
    }

    function musHasFocus() { return musZones().length > 0 || mus.items.length > 0; }

    function musFix() {
        var zones = musZones(), f = mus.f;
        if (!f) {      // arriving: Play / Pause, else Resume, else Play all, else the first row
            f = mus.f = { z: zones.length ? zones[0] : 'item', i: 0, c: mus.active ? 1 : 0 };
        }
        if (f.z === 'item' && !mus.items.length) { f.z = zones[zones.length - 1] || 'item'; }
        if (f.z !== 'item' && zones.indexOf(f.z) < 0) { f.z = mus.items.length ? 'item' : zones[0] || 'item'; }
        f.i = Math.max(0, Math.min(f.i, mus.items.length - 1));
        var n = f.z === 'ctl' ? musCtl().length : f.z === 'act' ? 2 : 1;
        f.c = Math.max(0, Math.min(f.c, n - 1));
    }

    function musMoveV(dir) {
        var zones = musZones(), f = mus.f;
        if (f.z === 'item') {
            if (dir > 0) { if (f.i < mus.items.length - 1) { f.i++; } }
            else if (f.i > 0) { f.i--; }
            else if (zones.length) { f.z = zones[zones.length - 1]; f.c = f.z === 'ctl' && mus.active ? 1 : 0; }
            else { toTabs(); return; }
        } else {
            var at = zones.indexOf(f.z) + dir;
            if (at < 0) { toTabs(); return; }
            if (at >= zones.length) {
                if (!mus.items.length) { return; }
                f.z = 'item';
            } else {
                f.z = zones[at];
                f.c = f.z === 'ctl' && mus.active ? 1 : 0;
            }
        }
        musScroll();
        applyFocus();
    }

    function musMoveH(dir) {
        var f = mus.f, n = f.z === 'ctl' ? musCtl().length : f.z === 'act' ? 2 : 0;
        if (f.z === 'item' || (dir < 0 && f.c === 0) || (dir > 0 && f.c >= n - 1)) { toEdge(dir < 0 ? 'l' : 'r'); return; }
        f.c += dir;
        applyFocus();
    }

    function musOk() {
        var f = mus.f;
        if (f.z === 'ctl') {
            var b = musCtl()[f.c];
            if (b === 'prev') { musPrev(); }
            else if (b === 'pp') { musToggle(); }
            else if (b === 'next') { musNext(true); }
            else if (b === 'shuffle') { musSetShuffle(!cfg.musShuffle); }
            else if (b === 'repeat') { musCycleRepeat(); }
            else if (b === 'resume') { musResume(); f.c = 1; }
        } else if (f.z === 'act') {
            musPlayFolder(-1, f.c === 1);            // Play all: in order; Shuffle all: shuffled
            f.z = 'ctl';                             // the card's buttons come next
            f.c = 1;
        } else {
            var it = mus.items[f.i];
            if (!it) { return; }
            if (it.kind === 'dir') { musOpen(it); return; }
            if (!it.ok) { toast('This screen can\'t play ' + (it.mime || 'this kind of file') + ' files.', 4000); return; }
            musPlayFolder(mus.playable.indexOf(it));
        }
        musFix();
        applyFocus();
    }

    function musOpen(dir) {
        mus.path.push({ id: dir.id, title: dir.file });
        mus.f = { z: 'item', i: 0, c: 0 };
        mus.scrollY = 0;
        mus.gen++;
        mus.loading = false;
        mus.items = [];
        mus.playable = [];
        mus.loadedAt = 0;
        musLoad(true);
    }

    // Back in a folder: up one level, with the focus on the folder you were in.
    function musUp() {
        var from = mus.path.pop();
        mus.gen++;
        mus.loading = false;
        mus.loadedAt = 0;
        mus.items = [];
        mus.playable = [];
        mus.f = { z: 'item', i: 0, c: 0 };
        mus.cameFrom = from ? from.id : '';
        mus.scrollY = 0;
        musLoad(true);
    }

    function onMusKey(k) {
        if (!musHasFocus()) {
            if (k === KEY.LEFT) { toEdge('l'); return true; }
            if (k === KEY.RIGHT) { toEdge('r'); return true; }
            if (k === KEY.UP) { toTabs(); return true; }
            if (isBack(k)) { if (mus.path.length > 1) { musUp(); } else { showPage(startPage()); } return true; }
            return k === KEY.DOWN || k === KEY.ENTER;
        }
        musFix();
        var f = mus.f;
        if (k === KEY.UP) { musMoveV(-1); }
        else if (k === KEY.DOWN) { musMoveV(1); }
        else if (k === KEY.LEFT) { musMoveH(-1); }
        else if (k === KEY.RIGHT) { musMoveH(1); }
        else if (k === KEY.ENTER) { musOk(); }
        else if (k === KEY.PAGE_UP || k === KEY.PAGE_DOWN) {
            if (!mus.items.length) { return true; }
            var dir = k === KEY.PAGE_UP ? 1 : -1;
            if (f.z !== 'item') { if (dir > 0) { f.z = 'item'; f.i = 0; } }
            else { f.i = Math.max(0, Math.min(mus.items.length - 1, f.i + dir * MUS_PAGE_ROWS)); }
            musScroll();
            applyFocus();
        } else if (isBack(k)) {
            if (mus.path.length > 1) { musUp(); } else { showPage(startPage()); }
        } else { return false; }
        return true;
    }

    // ---------------------------------------------------- on screen

    function musRender() {
        var area = $('musArea');
        if (!area) { return; }
        var msg = '';
        if (!H.ha().token) { msg = signInHint('play its music'); }
        else if (!ha.connected && !mus.loadedAt) { msg = ha.authFailed ? 'Home Assistant rejected the token.' : 'Connecting to Home Assistant...'; }
        else if (mus.error) { msg = mus.error; }
        else if (!mus.loadedAt) { msg = 'Loading your music...'; }
        else if (!mus.items.length) {
            msg = 'No songs in ' + (mus.path.length ? mus.path[mus.path.length - 1].title : musRootTitle()) + ' yet. Copy MP3s to the media folder on Home Assistant ' +
                '(/media/Music, the "media" folder on the Samba share).';
        }
        area.innerHTML =
            '<div id="musNow"><div id="musArt">' + MUS_ICON.note + '</div><div class="minfo">' +
                '<div class="mkick" id="musKick"></div><div class="mtitle" id="musTitle"></div><div class="msub" id="musSub"></div>' +
                '<div class="mbar" id="musBar"><b id="musFill"></b></div><div class="mtimes" id="musTimes"><span id="musPos"></span><span id="musDur"></span></div>' +
                '<div class="mctl" id="musCtl"></div></div></div>' +
            '<div id="musHead"><h3 id="musPath"></h3><div class="mact" id="musAct"></div></div>' +
            '<div id="musList"><div id="musTrack"></div></div>' +
            (msg ? '<div class="empty">' + esc(msg) + '</div>' : '');
        if (mus.art.url) { musShowArt(mus.art.id, mus.art.url); }
        musRenderNow();
        musRenderHead();
        musScroll();
    }

    function musFocusOn() { return page === P_MUS && sel[P_MUS] === 'mus' && tabFocus === null && mode === 'dock'; }

    function musBtn(b, focused) {
        var cls = 'mbtn', inner;
        if (b === 'prev' || b === 'next') { cls += ' round'; inner = MUS_ICON[b]; }
        else if (b === 'pp') { cls += ' round big'; inner = mus.playing ? MUS_ICON.pause : MUS_ICON.play; }
        else if (b === 'shuffle') { cls += ' chip' + (cfg.musShuffle ? ' on' : ''); inner = 'Shuffle'; }
        else if (b === 'repeat') { cls += ' chip' + (cfg.musRepeat !== 'off' ? ' on' : ''); inner = cfg.musRepeat === 'one' ? 'Repeat one' : cfg.musRepeat === 'all' ? 'Repeat all' : 'Repeat off'; }
        else { cls += ' chip wide'; inner = MUS_ICON.play + '<span>Resume</span>'; }
        return '<span class="' + cls + (focused ? ' focused' : '') + '">' + inner + '</span>';
    }

    function musRenderNow() {
        var kick = $('musKick');
        if (!kick) { return; }
        var t = musCur(), on = musFocusOn() && mus.f && mus.f.z === 'ctl', html = '', title, sub, k;
        if (mus.active && t) {
            var inf = musInfo(t);
            k = mus.held ? MUS_HELD[mus.held] : mus.buffering && mus.playing ? 'Loading...' : mus.playing ? 'Now playing' : 'Paused';
            title = inf.title;
            sub = [inf.artist, inf.album].join(' · ').replace(/^ · | · $/g, '');
            if (mus.order.length > 1) { sub += (sub ? '   ' : '') + (mus.qi + 1) + ' of ' + mus.order.length; }
        } else if (musSaved && musSaved.queue && musSaved.queue.length) {
            k = 'Last played';
            title = musSaved.title || 'Your last song';
            sub = (musSaved.artist ? musSaved.artist + '   ' : '') + 'Resume where you left off, or pick a song below';
        } else {
            k = 'Music';
            title = 'Nothing playing';
            sub = mus.playable.length ? 'Pick a song below, or Play all' : '';
        }
        kick.textContent = k;
        $('musTitle').textContent = title;
        $('musSub').textContent = sub;
        var live = mus.active && !!t;
        $('musBar').style.visibility = live ? 'visible' : 'hidden';
        $('musTimes').style.visibility = live ? 'visible' : 'hidden';
        if (live) {
            $('musFill').style.width = (mus.dur > 0 ? Math.min(100, mus.pos / mus.dur * 100) : 0) + '%';
            $('musPos').textContent = musClock(mus.pos);
            $('musDur').textContent = mus.dur ? musClock(mus.dur) : '';
        }
        each(musCtl(), function (b, i) {
            if (b === 'shuffle') { html += '<span class="sep"></span>'; }
            html += musBtn(b, on && mus.f.c === i);
        });
        $('musCtl').innerHTML = html;
        if (!live && !mus.art.url) { musShowArt('', ''); }
    }

    function musRenderHead() {
        var p = $('musPath');
        if (!p) { return; }
        var names = [];
        each(mus.path.length ? mus.path : [{ title: musRootTitle() }], function (x) { names.push(esc(x.title)); });
        var dirs = mus.items.length - mus.items.filter(function (it) { return it.kind === 'track'; }).length, songs = mus.items.length - dirs;
        var count = [];
        if (songs) { count.push(songs + (songs === 1 ? ' song' : ' songs')); }
        if (dirs) { count.push(dirs + (dirs === 1 ? ' folder' : ' folders')); }
        p.innerHTML = names.join(' <i>&rsaquo;</i> ') + (count.length ? '<span>' + count.join(', ') + '</span>' : '');
        var on = musFocusOn() && mus.f && mus.f.z === 'act', html = '';
        if (mus.playable.length) {
            html = '<span class="mbtn chip wide' + (on && mus.f.c === 0 ? ' focused' : '') + '">' + MUS_ICON.play + '<span>Play all</span></span>' +
                '<span class="mbtn chip wide' + (on && mus.f.c === 1 ? ' focused' : '') + '">Shuffle all</span>';
        }
        $('musAct').innerHTML = html;
    }

    function musRowHtml(it, i, focused) {
        var cls = 'mrow' + (focused ? ' focused' : ''), n, t, a, d = '';
        if (it.kind === 'dir') {
            cls += ' dir';
            n = MUS_ICON.folder;
            t = esc(it.file);
            a = 'Folder';
        } else {
            var cur = musCur(), inf = musInfo(it);
            if (mus.active && cur && cur.id === it.id) {
                cls += ' cur';
                n = '<span class="eq' + (mus.playing && !mus.buffering ? '' : ' still') + '"><i></i><i></i><i></i></span>';
            } else {
                n = String(mus.playable.indexOf(it) + 1 || '');
            }
            if (!it.ok) { cls += ' no'; n = ''; }
            t = esc(inf.title);
            a = it.ok ? esc(inf.artist) : 'This screen can\'t play this file';
            d = musDurs[it.id] ? musClock(musDurs[it.id]) : '';
        }
        return '<div class="' + cls + '" data-i="' + i + '" style="top:' + (i * MUS_ROW_H) + 'px"><span class="n">' + n + '</span><span class="t">' + t +
            '</span><span class="a">' + a + '</span><span class="d">' + d + '</span></div>';
    }

    // Only the rows near the screen are in the page, so a big folder stays light on the screen.
    function musRenderList() {
        var track = $('musTrack');
        if (!track) { return; }
        var on = musFocusOn() && mus.f && mus.f.z === 'item';
        var first = Math.max(0, Math.floor(mus.scrollY / MUS_ROW_H) - 1);
        var last = Math.min(mus.items.length - 1, Math.ceil((mus.scrollY + musListH()) / MUS_ROW_H) + 1), html = '';
        for (var i = first; i <= last; i++) { html += musRowHtml(mus.items[i], i, on && mus.f.i === i); }
        track.innerHTML = html;
        track.style.height = (mus.items.length * MUS_ROW_H) + 'px';
        track.style.transform = 'translate3d(0,' + (-mus.scrollY) + 'px,0)';
        var more = mus.items.length * MUS_ROW_H > mus.scrollY + musListH() + 4;
        $('musList').className = (mus.scrollY > 0 ? 'fade-t' : '') + (more ? ' fade-b' : '');
    }

    function musScroll() {
        var f = mus.f;
        if (f && f.z === 'item') {
            var top = f.i * MUS_ROW_H;
            if (top < mus.scrollY) { mus.scrollY = top; }
            else if (top + MUS_ROW_H > mus.scrollY + musListH()) { mus.scrollY = top + MUS_ROW_H - musListH(); }
        }
        mus.scrollY = Math.max(0, Math.min(mus.scrollY, Math.max(0, mus.items.length * MUS_ROW_H - musListH())));
        musRenderList();
    }

    function musApplyFocus() {
        var on = musFocusOn();
        if (!on && !mus.focusShown) { return; }
        mus.focusShown = on;
        if (mus.f) { musFix(); }
        musRenderNow();
        musRenderHead();
        musRenderList();
    }

    // The small player at the top left, on every page but Music.
    function musMini() {
        var el = $('musMini');
        if (!el) { return; }
        var t = musCur(), show = mus.active && !!t && (page !== P_MUS || saver.on);   // the saver hides the Music page too
        el.hidden = !show;
        // the corner it shares: Home's wallpaper name moves up meanwhile
        if (show) { document.documentElement.classList.add('musmini'); } else { document.documentElement.classList.remove('musmini'); }
        if (!show) { return; }
        var inf = musInfo(t);
        el.className = mus.playing && !mus.buffering ? '' : 'still';
        $('musMiniText').textContent = inf.title + (inf.artist ? ' · ' + inf.artist : '');
        $('musMiniFill').style.width = (mus.dur > 0 ? Math.min(100, mus.pos / mus.dur * 100) : 0) + '%';
    }

    function musOnConnect() {
        if (pos(P_MUS) >= 0 && (page === P_MUS || !mus.loadedAt)) { musLoad(true); }
        else if (!mus.dirs && mode === 'settings') { musLoadDirs().then(null, function () { /* tried again later */ }); }
    }

    function musStatus() {
        var parts = [screenOn(P_MUS) ? 'shown' : 'hidden (Settings > Screens)', musRootTitle()];
        if (mus.loadedAt) { parts.push(mus.playable.length + ' songs here'); }
        if (mus.error) { parts.push('problem: ' + mus.error); }
        var t = musCur();
        if (mus.active && t) { parts.push((mus.playing ? 'playing ' : 'paused at ') + musInfo(t).title); }
        parts.push('plays ' + musFormats());
        var l = H.get('musLast', null);
        if (l && l.error) { parts.push('last problem: ' + l.title + ', ' + l.error + ' (' + hhmm(new Date(l.at)) + ')'); }
        return parts.join(' · ');
    }

    // For checking from a browser console or the tests; signed links stay inside.
    window.HavenMusic = {
        state: function () {
            var t = musCur();
            return { active: mus.active, playing: mus.playing, held: mus.held, buffering: mus.buffering, pos: mus.pos, dur: mus.dur,
                     song: t ? musInfo(t) : null, index: mus.qi, queue: mus.order.length, shuffle: cfg.musShuffle, repeat: cfg.musRepeat,
                     folder: mus.path.length ? mus.path[mus.path.length - 1].title : '', items: mus.items.length, playable: mus.playable.length,
                     error: mus.error, focus: mus.f, art: !!mus.art.url, saved: !!musSaved };
        },
        formats: musFormats, parseName: musParseName, id3: musId3, browse: musBrowse, status: musStatus,
        tags: function (id) { return { names: musNames[id] || null, length: musDurs[id] || 0, cover: !!(mus.tags[id] && mus.tags[id].art) }; }
    };

    // ------------------------------------------------------------------ Media page
    //
    // The optional 8th page, off until you turn it on in Settings > Screens: a gallery of Home
    // Assistant's media folder (My media, /media on Home Assistant OS). Folders, photos and videos
    // come over the widgets' WebSocket like the Music page's songs (media_source/browse_media),
    // each file on a signed link (media_source/resolve_media).
    //
    // Thumbnails: Home Assistant gives none, so the Haven package's haven_media_thumbs.py makes them
    // in /media/.haven (hidden from the media browser): .haven/t/<path>.jpg for the grid and
    // .haven/s/<path>.jpg, at most 1920x1080 and turned the right way up, for full screen. Opening a
    // folder asks Home Assistant to make the ones it's missing (shell_command.haven_media_folder),
    // so only folders you browse are done. Until they're there (or without the package) the screen
    // makes its own, one photo at a time, kept in memory while Haven runs; videos show an icon.
    //
    // OK on a photo opens it full screen: Left / Right go through the folder, OK or Play runs a
    // slideshow. Videos play in the video player's screen (music pauses meanwhile). The
    // slideshow's pace, order and videos are chips in the page's header.

    var P_MED = 6;
    var MED_ROOT = 'media-source://media_source';
    var MED_COLS = 3, MED_TW = 300, MED_TH = 225, MED_STEP_X = 324, MED_ROW_H = 296;
    // whole rows that fit the grid's height (see #medGrid in style.css)
    function medRowsSeen() { return Math.max(1, Math.floor((boxH('medGrid', 830) - 16) / MED_ROW_H)); }
    var MED_THUMB_CAP = 150;           // thumbnails the screen made itself (small canvases), kept in memory
    var MED_SECS = [3, 5, 10, 15, 30];
    var MED_CHIPS = 5;                 // Slideshow, seconds, order, videos, music
    var MED_ICON = {
        folder: '<svg class="glyph" viewBox="0 0 100 100"><path d="M14 30 H40 L48 38 H86 V74 H14 Z" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/></svg>',
        photo: '<svg class="glyph" viewBox="0 0 100 100"><rect x="16" y="24" width="68" height="52" rx="6" fill="none" stroke="currentColor" stroke-width="5"/><path d="M22 70 L42 48 L56 62 L64 54 L80 70" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/><circle cx="66" cy="38" r="6" fill="currentColor"/></svg>',
        play: '<svg class="glyph" viewBox="0 0 100 100"><path d="M38 26 L76 50 L38 74 Z" fill="currentColor" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/></svg>'
    };

    var med = {
        path: [], items: [], view: [], loadedAt: 0, loading: false, error: '', gen: 0, f: null, top: 0, focusShown: false,
        cameFrom: '', thumbs: {}, thumbOrder: [], queue: [], busy: 0, tvBusy: false, script: null, asked: {}, making: {},
        urls: {}, screenOk: {}, v: null, autoTurn: null, musicClash: false, toldMuted: false
    };

    // ---------------------------------------------------- Home Assistant

    function medBrowse(id) { return musBrowse(id); }

    function medResolve(id) {
        var c = med.urls[id];
        if (c && Date.now() - c.at < 20 * 3600000) { return Promise.resolve(c.url); }
        return new Promise(function (ok, bad) {
            if (!ha.connected) { bad(new Error('Home Assistant is not connected')); return; }
            haSend('media_source/resolve_media', { media_content_id: id }, function (s, res, err) {
                if (!s || !res || !res.url) { bad(new Error((err && err.message) || 'no link for this file')); return; }
                var url = /^https?:/i.test(res.url) ? res.url : H.ha().url + res.url;
                med.urls[id] = { url: url, at: Date.now() };
                ok(url);
            });
        });
    }

    // media-source://media_source/local/Photos/a.jpg -> { dir: 'local', rel: 'Photos/a.jpg' }
    function medSplit(id) {
        var m = /^media-source:\/\/media_source\/([^\/]+)\/?(.*)$/.exec(id || '');
        if (!m) { return null; }
        return { dir: m[1], rel: m[2].replace(/^\.\/?$/, '').replace(/^\.\//, '') };
    }

    // The copies haven_media_thumbs.py makes next to the original: 't' thumbnail, 's' full screen.
    function medCopyId(id, kind) {
        var p = medSplit(id);
        return p && p.rel ? MED_ROOT + '/' + p.dir + '/.haven/' + kind + '/' + p.rel + '.jpg' : '';
    }

    // Ask Home Assistant to make this folder's thumbnails (once per folder in 10 minutes). The
    // answer comes when the script has finished; then the tiles still without one try again.
    function medMakeThumbs() {
        var here = med.path[med.path.length - 1], p = here && (here.id === MED_ROOT ? { dir: 'local', rel: '' } : medSplit(here.id));
        if (!p || p.dir !== 'local' || med.script === false) { return; }
        var key = p.rel, missing = med.view.some(function (it) { var t = med.thumbs[it.id]; return !t || t.state !== 'ok' || t.tv; });
        if (!missing || med.making[key] || (med.asked[key] && Date.now() - med.asked[key] < 600000)) { return; }
        med.asked[key] = Date.now();
        med.making[key] = true;
        var gen = med.gen, t0 = Date.now();
        haSend('call_service', { domain: 'shell_command', service: 'haven_media_folder', service_data: { folder: encodeURIComponent(p.rel) } },
            function (s, r, err) {
                delete med.making[key];
                if (!s && err && /not found|unknown|not_found/i.test(err.message || err.code || '')) { med.script = false; return; }
                med.script = true;
                if (gen !== med.gen) { return; }
                // a run that used its whole time (50 s) stopped part-way: the next one right away
                if (Date.now() - t0 > 40000) { med.asked[key] = 0; setTimeout(medMakeThumbs, 0); }
                each(med.view, function (it) {
                    var t = med.thumbs[it.id];
                    if (t && (t.state === 'fail' || t.tv)) { delete med.thumbs[it.id]; }
                    delete med.screenOk[it.id];
                });
                medQueueThumbs();
            });
    }

    // ---------------------------------------------------- the folder

    function medRootTitle() { return 'My media'; }

    function medLoad(force) {
        if (med.loading) { return; }
        if (!force && med.loadedAt && Date.now() - med.loadedAt < 120000) { return; }
        if (!H.ha().token || !ha.connected) { medRender(); return; }
        med.loading = true;
        var gen = ++med.gen;
        if (!med.path.length) { med.path = [{ id: MED_ROOT, title: medRootTitle() }]; }
        if (!med.loadedAt) { medRender(); }
        medBrowse(med.path[med.path.length - 1].id).then(function (res) {
            if (gen !== med.gen) { return; }
            med.loading = false;
            med.error = '';
            med.loadedAt = Date.now();
            medSetItems(res);
            var arrived = page === P_MED && String(sel[P_MED] || '').indexOf('edge:') === 0 && !selBeforeEdge[P_MED];
            if (arrived) { sel[P_MED] = 'med'; }
            if (page === P_MED) { unpark(); }
            medRender();
            if (arrived || page === P_MED) { applyFocus(); }
            medMakeThumbs();
        }, function (e) {
            if (gen !== med.gen) { return; }
            med.loading = false;
            if (med.path.length > 1) { med.path = med.path.slice(0, 1); medLoad(true); return; }
            med.loadedAt = 0;
            med.items = [];
            med.view = [];
            med.error = 'Couldn\'t open My media on Home Assistant (' + e.message + ').';
            medRender();
        });
    }

    function medSetItems(res) {
        var dirs = [], files = [];
        each(res.children || [], function (c) {
            var mime = c.media_content_type || '';
            if (c.can_expand) { dirs.push({ kind: 'dir', id: c.media_content_id, name: c.title }); }
            else if (c.media_class === 'image' || /^image\//i.test(mime)) { files.push({ kind: 'photo', id: c.media_content_id, name: c.title, mime: mime }); }
            else if (c.media_class === 'video' || /^video\//i.test(mime)) { files.push({ kind: 'video', id: c.media_content_id, name: c.title, mime: mime }); }
        });
        function byName(a, b) { var x = musSortKey(a.name), y = musSortKey(b.name); return x < y ? -1 : x > y ? 1 : 0; }
        dirs.sort(byName);
        files.sort(byName);
        med.items = dirs.concat(files);
        med.view = files;
        med.f = { z: med.items.length ? 'grid' : 'act', i: 0, c: 0 };
        if (med.cameFrom) {
            each(med.items, function (it, i) { if (it.id === med.cameFrom) { med.f = { z: 'grid', i: i, c: 0 }; } });
            med.cameFrom = '';
        }
        med.top = 0;
        medFix();
    }

    function medOpenDir(it) {
        med.path.push({ id: it.id, title: it.name });
        med.items = []; med.view = []; med.loadedAt = 0; med.f = null; med.top = 0;
        medLoad(true);
    }

    function medUp() {
        if (med.path.length < 2) { return; }
        med.cameFrom = med.path.pop().id;
        med.items = []; med.view = []; med.loadedAt = 0; med.f = null; med.top = 0;
        medLoad(true);
    }

    // ---------------------------------------------------- thumbnails

    function medThumbsVisible() {
        var from = Math.max(0, (med.top - 1) * MED_COLS), to = Math.min(med.items.length, (med.top + medRowsSeen() + 2) * MED_COLS), out = [];
        for (var i = from; i < to; i++) { if (med.items[i].kind !== 'dir') { out.push(med.items[i]); } }
        return out;
    }

    function medThumbSet(id, state, url, tv, canvas) {
        med.thumbs[id] = { state: state, url: url || '', tv: !!tv, canvas: canvas || null };
        if (tv) {
            med.thumbOrder.push(id);
            while (med.thumbOrder.length > MED_THUMB_CAP) {
                var old = med.thumbOrder.shift();
                if (med.thumbs[old] && med.thumbs[old].tv) { delete med.thumbs[old]; }
            }
        }
        var el = document.querySelector('#medTrack .mtile[data-id="' + medAttr(id) + '"] .mthumb');
        if (el) { medPaintThumb(el, med.thumbs[id], medItem(id)); }
    }

    function medAttr(id) { return String(id).replace(/["\\]/g, '_'); }
    function medItem(id) { for (var i = 0; i < med.items.length; i++) { if (med.items[i].id === id) { return med.items[i]; } } return null; }

    function medPaintThumb(el, t, it) {
        var ok = t && t.state === 'ok';
        if (ok && t.canvas) {                       // made here: the small canvas itself moves into the tile
            el.style.backgroundImage = '';
            el.className = 'mthumb has';
            el.innerHTML = '';
            el.appendChild(t.canvas);
            return;
        }
        el.style.backgroundImage = ok ? 'url("' + t.url + '")' : '';
        el.className = 'mthumb' + (ok ? ' has' : '') + (t && t.state === 'loading' ? ' busy' : '');
        el.innerHTML = ok ? (it && it.kind === 'video' ? '<i class="mplay">' + MED_ICON.play + '</i>' : '')
            : (it && it.kind === 'video' ? '<i class="mplay">' + MED_ICON.play + '</i>' : MED_ICON.photo);
    }

    // Tiles near the screen get theirs: Home Assistant's copy if it's there (4 at a time), else
    // the screen makes one from the photo (1 at a time).
    function medQueueThumbs() {
        each(medThumbsVisible(), function (it) {
            if (!med.thumbs[it.id]) { med.thumbs[it.id] = { state: 'loading' }; med.queue.push(it); }
        });
        medPump();
    }

    function medPump() {
        var near = {};
        each(medThumbsVisible(), function (it) { near[it.id] = true; });
        while (med.busy < 4 && med.queue.length) {
            var it = med.queue.shift();
            if (!near[it.id]) { delete med.thumbs[it.id]; continue; }      // scrolled away: asked again when it's back
            medThumbHa(it);
        }
    }

    function medThumbHa(it) {
        var tid = medCopyId(it.id, 't'), gen = med.gen;
        med.busy++;
        function done() { med.busy--; medPump(); }
        if (!tid) { done(); medThumbFallback(it); return; }
        medResolve(tid).then(function (url) {
            var img = new Image();
            img.onload = function () { img.onload = img.onerror = null; medThumbSet(it.id, 'ok', url); done(); };
            img.onerror = function () { img.onload = img.onerror = null; done(); if (gen === med.gen) { medThumbFallback(it); } };
            img.src = url;
        }, function () { done(); medThumbFallback(it); });
    }

    var medTvQueue = [];
    function medThumbFallback(it) {
        if (it.kind !== 'photo') { medThumbSet(it.id, 'fail'); return; }
        medTvQueue.push(it);
        medTvNext();
    }

    function medTvNext() {
        if (med.tvBusy || !medTvQueue.length) { return; }
        var it = medTvQueue.shift(), near = false;
        each(medThumbsVisible(), function (x) { if (x.id === it.id) { near = true; } });
        var t = med.thumbs[it.id];
        if (!near || (t && t.state === 'ok')) { if (!near && t && t.state === 'loading') { delete med.thumbs[it.id]; } medTvNext(); return; }
        med.tvBusy = true;
        medResolve(it.id).then(function (url) {
            return medOrientation(url, it.mime).then(function (info) { return medDrawThumb(url, info); });
        }).then(function (canvas) {
            medThumbSet(it.id, 'ok', '', true, canvas);
        }, function () {
            medThumbSet(it.id, 'fail');
        }).then(function () { med.tvBusy = false; medTvNext(); });
    }

    // The photo, drawn small and the right way up into a canvas that becomes the tile; the big
    // picture is let go straight away. (Never read back: a picture from another address can be
    // drawn but not read, and Home Assistant's links are another address.)
    function medDrawThumb(url, info) {
        return new Promise(function (ok, bad) {
            var img = new Image();
            img.onload = function () {
                try {
                    var turn = medTurnFor(info, img.width, img.height), side = turn === 90 || turn === -90;
                    var w = side ? img.height : img.width, h = side ? img.width : img.height;
                    var cw = 320, ch = 240, s = Math.max(cw / w, ch / h);
                    var c = document.createElement('canvas');
                    c.width = cw; c.height = ch;
                    c.setAttribute('data-turn', turn);
                    var g = c.getContext('2d');
                    g.translate(cw / 2, ch / 2);
                    g.rotate(turn * Math.PI / 180);
                    g.drawImage(img, -img.width * s / 2, -img.height * s / 2, img.width * s, img.height * s);
                    img.onload = img.onerror = null;
                    img.src = '';
                    ok(c);
                } catch (e) { bad(e); }
            };
            img.onerror = function () { img.onload = img.onerror = null; bad(new Error('not a picture this screen can show')); };
            img.src = url;
        });
    }

    // A JPEG's EXIF orientation (1 = as stored; 3, 6, 8 = turned) and its stored size, from its
    // first 64 KB: { o, w, h }. Home Assistant's copies are already turned.
    function medOrientation(url, mime) {
        var none = { o: 1, w: 0, h: 0 };
        if (!/jpe?g/i.test(mime || '')) { return Promise.resolve(none); }
        return musRange(url, 0, 65535).then(function (b) {
            if (b[0] !== 0xFF || b[1] !== 0xD8) { return none; }
            var out = { o: 1, w: 0, h: 0 }, i = 2;
            while (i + 9 < b.length && b[i] === 0xFF) {
                var mk = b[i + 1], len = (b[i + 2] << 8) | b[i + 3];
                if (mk === 0xE1 && b[i + 4] === 0x45 && b[i + 5] === 0x78 && b[i + 6] === 0x69 && b[i + 7] === 0x66) {
                    var t = i + 10, le = b[t] === 0x49;
                    var u16 = function (p) { return le ? b[p] | (b[p + 1] << 8) : (b[p] << 8) | b[p + 1]; };
                    var u32 = function (p) { return le ? (b[p] | (b[p + 1] << 8) | (b[p + 2] << 16)) + b[p + 3] * 16777216 : (b[p] << 24 >>> 0) + (b[p + 1] << 16) + (b[p + 2] << 8) + b[p + 3]; };
                    var ifd = t + u32(t + 4), n = ifd + 2 < b.length ? u16(ifd) : 0;
                    for (var e = 0; e < n && ifd + 14 + e * 12 < b.length; e++) {
                        var at = ifd + 2 + e * 12;
                        if (u16(at) === 0x0112) { var v = u16(at + 8); out.o = v >= 1 && v <= 8 ? v : 1; }
                    }
                } else if (mk >= 0xC0 && mk <= 0xCF && mk !== 0xC4 && mk !== 0xC8 && mk !== 0xCC) {   // start of frame: the stored size
                    out.h = (b[i + 5] << 8) | b[i + 6];
                    out.w = (b[i + 7] << 8) | b[i + 8];
                    break;
                }
                if (mk === 0xDA) { break; }
                i += 2 + len;
            }
            return out;
        }, function () { return none; });
    }

    function medTurn(o) { return o === 3 || o === 4 ? 180 : o === 5 || o === 6 ? 90 : o === 7 || o === 8 ? -90 : 0; }

    // How far Haven turns a picture the browser drew at w x h. The screen's browser (Chromium 56)
    // ignores the EXIF orientation; browsers since Chrome 81 apply it themselves, which shows as
    // the stored width and height swapped. A turned-on-its-side photo tells which this is.
    function medTurnFor(info, w, h) {
        var t = medTurn(info && info.o);
        if (!t) { return 0; }
        if ((t === 90 || t === -90) && info.w && info.h) {
            med.autoTurn = !(w === info.w && h === info.h);
            return med.autoTurn ? 0 : t;
        }
        var auto = med.autoTurn !== null ? med.autoTurn : 'imageOrientation' in document.documentElement.style;
        return auto ? 0 : t;
    }

    // ---------------------------------------------------- on screen

    function medFocusOn() { return page === P_MED && sel[P_MED] === 'med' && tabFocus === null && mode === 'dock'; }
    function medHasFocus() { return !!med.loadedAt; }

    function medRender() {
        var area = $('medArea');
        if (!area) { return; }
        var msg = '';
        if (!H.ha().token) { msg = signInHint('show its media'); }
        else if (!ha.connected && !med.loadedAt) { msg = ha.authFailed ? 'Home Assistant rejected the token.' : 'Connecting to Home Assistant...'; }
        else if (med.error) { msg = med.error; }
        else if (!med.loadedAt) { msg = 'Opening the folder...'; }
        else if (!med.items.length) { msg = 'No photos, videos or folders here. Copy them to Home Assistant\'s media folder (the "media" folder on the Samba share).'; }
        area.innerHTML = '<div id="medHead"><h3 id="medPath"></h3><div class="mact" id="medAct"></div></div>' +
            '<div id="medGrid"><div id="medTrack"></div></div>' + (msg ? '<div class="empty">' + esc(msg) + '</div>' : '');
        medRenderHead();
        medRenderGrid();
    }

    function medChip(i, focused) {
        var cls = 'mbtn chip' + (focused ? ' focused' : ''), inner;
        if (i === 0) { cls += ' wide'; inner = MUS_ICON.play + '<span>Slideshow</span>'; }
        else if (i === 1) { inner = cfg.medSecs + ' s'; }
        else if (i === 2) { cls += cfg.medShuffle ? ' on' : ''; inner = cfg.medShuffle ? 'Shuffled' : 'In order'; }
        else if (i === 3) { cls += cfg.medVideos ? ' on' : ''; inner = cfg.medVideos ? 'Videos play' : 'Videos skipped'; }
        else { cls += cfg.medMusic ? ' on' : ''; inner = cfg.medMusic ? 'Music plays on' : 'Music pauses'; }
        return '<span class="' + cls + '">' + inner + '</span>';
    }

    function medRenderHead() {
        var p = $('medPath');
        if (!p) { return; }
        var names = [], dirs = 0, photos = 0, videos = 0, count = [];
        each(med.path.length ? med.path : [{ title: medRootTitle() }], function (x) { names.push(esc(x.title)); });
        each(med.items, function (it) { if (it.kind === 'dir') { dirs++; } else if (it.kind === 'photo') { photos++; } else { videos++; } });
        if (photos) { count.push(photos + (photos === 1 ? ' photo' : ' photos')); }
        if (videos) { count.push(videos + (videos === 1 ? ' video' : ' videos')); }
        if (dirs) { count.push(dirs + (dirs === 1 ? ' folder' : ' folders')); }
        p.innerHTML = names.join(' <i>&rsaquo;</i> ') + (count.length ? '<span>' + count.join(', ') + '</span>' : '');
        var on = medFocusOn() && med.f && med.f.z === 'act', html = '';
        if (med.view.length) { for (var i = 0; i < MED_CHIPS; i++) { html += medChip(i, on && med.f.c === i); } }
        $('medAct').innerHTML = html;
    }

    function medTileHtml(it, i, focused) {
        var x = (i % MED_COLS) * MED_STEP_X, y = Math.floor(i / MED_COLS) * MED_ROW_H;
        var thumb = it.kind === 'dir' ? '<div class="mthumb dir">' + MED_ICON.folder + '</div>' : '<div class="mthumb"></div>';
        return '<div class="mtile ' + it.kind + (focused ? ' focused' : '') + '" data-i="' + i + '" data-id="' + medAttr(it.id) + '" style="transform:translate3d(' + x + 'px,' + y + 'px,0)">' +
            thumb + '<div class="mname">' + esc(it.name) + '</div></div>';
    }

    // Only the rows near the screen are in the page, so a folder of thousands stays light.
    function medRenderGrid() {
        var tr = $('medTrack');
        if (!tr) { return; }
        var on = medFocusOn() && med.f && med.f.z === 'grid', html = '';
        var from = Math.max(0, (med.top - 1) * MED_COLS), to = Math.min(med.items.length, (med.top + medRowsSeen() + 2) * MED_COLS);
        for (var i = from; i < to; i++) { html += medTileHtml(med.items[i], i, on && med.f.i === i); }
        tr.innerHTML = html;
        tr.style.transform = 'translate3d(0,' + (-med.top * MED_ROW_H) + 'px,0)';
        each(tr.children, function (el, k) {
            var it = med.items[from + k];
            if (it && it.kind !== 'dir') { medPaintThumb(el.firstChild, med.thumbs[it.id], it); }
        });
        var g = $('medGrid'), rows = Math.ceil(med.items.length / MED_COLS);
        g.className = (med.top > 0 ? 'fade-t' : '') + (med.top + medRowsSeen() < rows ? ' fade-b' : '');
        medQueueThumbs();
    }

    function medScroll() {
        if (!med.f || med.f.z !== 'grid') { return false; }
        var row = Math.floor(med.f.i / MED_COLS), top = med.top;
        if (row < top) { top = row; }
        if (row > top + medRowsSeen() - 1) { top = row - medRowsSeen() + 1; }
        if (top === med.top) { return false; }
        med.top = top;
        return true;
    }

    function medFix() {
        if (!med.f) { med.f = { z: med.items.length ? 'grid' : 'act', i: 0, c: 0 }; }
        if (med.f.z === 'act' && !med.view.length) { med.f.z = 'grid'; }
        if (med.f.z === 'grid') { med.f.i = Math.max(0, Math.min(med.items.length - 1, med.f.i)); }
        med.f.c = Math.max(0, Math.min(MED_CHIPS - 1, med.f.c || 0));
    }

    function medApplyFocus() {
        var on = medFocusOn();
        if (!on && !med.focusShown) { return; }
        med.focusShown = on;
        if (med.f) { medFix(); }
        medScroll();
        medRenderHead();
        medRenderGrid();
    }

    // ---------------------------------------------------- remote, on the page

    function medMoveV(dir) {
        var f = med.f;
        if (f.z === 'act') {
            if (dir < 0) { toTabs(); return; }
            if (med.items.length) { f.z = 'grid'; f.i = Math.min(f.i, med.items.length - 1); }
        } else {
            var to = f.i + dir * MED_COLS;
            if (to < 0) { if (med.view.length) { f.z = 'act'; } else { toTabs(); return; } }
            else if (to < med.items.length) { f.i = to; }
            else if (Math.floor(f.i / MED_COLS) < Math.floor((med.items.length - 1) / MED_COLS)) { f.i = med.items.length - 1; }
        }
        applyFocus();
    }

    function medMoveH(dir) {
        var f = med.f;
        if (f.z === 'act') {
            var c = f.c + dir;
            if (c < 0) { toEdge('l'); return; }
            if (c > MED_CHIPS - 1) { toEdge('r'); return; }
            f.c = c;
        } else {
            var col = f.i % MED_COLS;
            if (dir < 0 && col === 0) { toEdge('l'); return; }
            if (dir > 0 && (col === MED_COLS - 1 || f.i === med.items.length - 1)) { toEdge('r'); return; }
            f.i += dir;
        }
        applyFocus();
    }

    function medOk() {
        var f = med.f;
        if (f.z === 'act') {
            if (f.c === 0) { medOpenView(0, true); }
            else if (f.c === 1) { cfg.medSecs = MED_SECS[(MED_SECS.indexOf(cfg.medSecs) + 1) % MED_SECS.length]; save('medSecs'); medRenderHead(); }
            else if (f.c === 2) { cfg.medShuffle = !cfg.medShuffle; save('medShuffle'); medRenderHead(); }
            else if (f.c === 3) { cfg.medVideos = !cfg.medVideos; save('medVideos'); medRenderHead(); }
            else { cfg.medMusic = !cfg.medMusic; save('medMusic'); medRenderHead(); }
            return;
        }
        var it = med.items[f.i];
        if (!it) { return; }
        if (it.kind === 'dir') { medOpenDir(it); return; }
        medOpenView(med.view.indexOf(it), false);
    }

    function onMedKey(k) {
        if (!medHasFocus()) {
            if (k === KEY.LEFT) { toEdge('l'); return true; }
            if (k === KEY.RIGHT) { toEdge('r'); return true; }
            if (k === KEY.UP) { toTabs(); return true; }
            if (isBack(k)) { if (med.path.length > 1) { medUp(); } else { showPage(startPage()); } return true; }
            return k === KEY.DOWN || k === KEY.ENTER;
        }
        medFix();
        if (k === KEY.UP) { medMoveV(-1); }
        else if (k === KEY.DOWN) { medMoveV(1); }
        else if (k === KEY.LEFT) { medMoveH(-1); }
        else if (k === KEY.RIGHT) { medMoveH(1); }
        else if (k === KEY.ENTER) { medOk(); }
        else if (k === KEY.SPACE) {
            var it = med.f.z === 'grid' ? med.items[med.f.i] : null;
            if (med.view.length) { medOpenView(it && it.kind !== 'dir' ? med.view.indexOf(it) : 0, true); }
        } else if (k === KEY.PAGE_UP || k === KEY.PAGE_DOWN) {
            if (med.f.z !== 'grid' || !med.items.length) { return true; }
            var d = k === KEY.PAGE_UP ? -1 : 1;
            med.f.i = Math.max(0, Math.min(med.items.length - 1, med.f.i + d * MED_COLS * medRowsSeen()));
            applyFocus();
        } else if (isBack(k)) {
            if (med.path.length > 1) { medUp(); } else { showPage(startPage()); }
        } else { return false; }
        return true;
    }

    // Play on the Media page runs the slideshow, not the music.
    function medOwnsKey(k) { return mode === 'dock' && page === P_MED && tabFocus === null && k === KEY.SPACE; }

    // ---------------------------------------------------- full screen

    // med.v: { list (items of the folder, in slideshow order), i, slide, layer, tok, timer, infoTimer, awake }
    function medOpenView(at, slide) {
        var list = med.view.slice(0);
        if (!list.length) { return; }
        at = Math.max(0, at || 0);
        var first = list[at];
        if (slide && cfg.medShuffle) { list = musShuffled(list.length, at).map(function (n) { return med.view[n]; }); at = 0; }
        if (slide && !cfg.medVideos) {
            var photos = list.filter(function (it) { return it.kind === 'photo'; });
            if (!photos.length) { toast('No photos in this folder for a slideshow', 3500); return; }
            at = Math.max(0, photos.indexOf(first));
            list = photos;
        }
        med.v = { list: list, i: at, slide: !!slide, layer: 0, tok: 0, timer: null, infoTimer: null, awake: null };
        setMode('media');
        clearInterval(wallTimer);
        wallTimer = null;
        updateFx();
        med.v.awake = setInterval(function () {         // no design update in the middle of the slideshow
            try { var ev = document.createEvent('Event'); ev.initEvent('keydown', true, true); document.dispatchEvent(ev); } catch (e) { /* nothing */ }
        }, 10000);
        $('medView').hidden = false;
        $('medA').className = $('medB').className = 'mvimg';
        medShow(0);
    }

    function medCloseView() {
        var v = med.v;
        if (!v) { return; }
        clearTimeout(v.timer);
        clearTimeout(v.infoTimer);
        clearInterval(v.awake);
        v.tok++;
        var cur = v.list[v.i];
        med.v = null;
        each([$('medA'), $('medB')], function (img) { img.onload = img.onerror = null; img.removeAttribute('src'); img.className = 'mvimg'; });
        $('medView').hidden = true;
        $('medCard').innerHTML = '';
        setMode('dock');
        if (cur) { var at = med.items.indexOf(cur); if (at >= 0) { med.f = { z: 'grid', i: at, c: 0 }; } }
        scheduleWalls();
        updateFx();
        applyFocus();
    }

    // dir: 0 the current one, 1 / -1 the next / previous (round the folder)
    function medShow(dir) {
        var v = med.v;
        if (!v) { return; }
        clearTimeout(v.timer);
        v.i = (v.i + dir + v.list.length) % v.list.length;
        var it = v.list[v.i], tok = ++v.tok;
        medInfo(v.slide ? 2500 : 4000);
        if (it.kind === 'video') {
            medShowCard(it);
            if (v.slide && cfg.medVideos) { v.timer = setTimeout(function () { if (tok === v.tok) { medPlayVideo(it); } }, 1200); }
            return;
        }
        $('medCard').innerHTML = '';
        $('medCard').className = '';
        $('medView').className = 'busy';
        medPhotoUrl(it).then(function (r) {
            if (!med.v || tok !== v.tok) { return; }
            var img = v.layer ? $('medA') : $('medB'), other = v.layer ? $('medB') : $('medA');
            img.onload = function () {
                img.onload = img.onerror = null;
                if (!med.v || tok !== v.tok) { return; }
                medFit(img, r.copy ? 0 : medTurnFor(r.info, img.naturalWidth, img.naturalHeight));
                img.className = 'mvimg on';
                other.className = 'mvimg';
                v.layer = 1 - v.layer;
                $('medView').className = '';
                setTimeout(function () { if (med.v && tok === v.tok) { other.onload = other.onerror = null; other.removeAttribute('src'); } }, 900);
                medPreload();
                if (v.slide) { v.timer = setTimeout(function () { if (med.v && tok === v.tok) { medShow(1); } }, cfg.medSecs * 1000); }
            };
            img.onerror = function () {
                img.onload = img.onerror = null;
                if (!med.v || tok !== v.tok) { return; }
                if (r.copy) { med.screenOk[it.id] = false; medShow(0); return; }       // no copy after all: the photo itself
                $('medView').className = '';
                medShowCard(it, 'This screen can\'t show this picture');
                if (v.slide) { v.timer = setTimeout(function () { if (med.v && tok === v.tok) { medShow(1); } }, 1500); }
            };
            img.style.transform = '';
            img.src = r.url;
        }, function (e) {
            if (!med.v || tok !== v.tok) { return; }
            $('medView').className = '';
            medShowCard(it, e.message);
        });
    }

    // Home Assistant's full-screen copy when there is one, else the photo itself (turned by Haven).
    function medPhotoUrl(it) {
        var sid = medCopyId(it.id, 's');
        if (sid && med.screenOk[it.id] !== false) {
            return medResolve(sid).then(function (url) { return { url: url, copy: true, info: null }; }, function () {
                med.screenOk[it.id] = false;
                return medPhotoUrl(it);
            });
        }
        return medResolve(it.id).then(function (url) {
            return medOrientation(url, it.mime).then(function (info) { return { url: url, copy: false, info: info }; });
        });
    }

    // Fit inside the stage, turned if the photo says so.
    function medFit(img, turn) {
        var w = img.naturalWidth || 1, h = img.naturalHeight || 1, side = turn === 90 || turn === -90;
        var SH = boxH('stage', 1560);
        var s = Math.min(PAGE_W / (side ? h : w), SH / (side ? w : h));   // as big as fits, small photos too
        img.style.width = Math.round(w * s) + 'px';
        img.style.height = Math.round(h * s) + 'px';
        img.style.transform = 'translate(-50%,-50%)' + (turn ? ' rotate(' + turn + 'deg)' : '');
    }

    // The next photo of the slideshow (Home Assistant's copy only: an original is too big to hold twice).
    function medPreload() {
        var v = med.v;
        if (!v || v.list.length < 2) { return; }
        var n = v.list[(v.i + 1) % v.list.length], sid = n && n.kind === 'photo' ? medCopyId(n.id, 's') : '';
        if (!sid || med.screenOk[n.id] === false) { return; }
        medResolve(sid).then(function (url) {
            var img = new Image();
            img.onload = function () { img.onload = img.onerror = null; med.screenOk[n.id] = true; };
            img.onerror = function () { img.onload = img.onerror = null; med.screenOk[n.id] = false; };
            img.src = url;
        }, function () { /* tried again when it's on */ });
    }

    function medShowCard(it, why) {
        var t = med.thumbs[it.id], v = med.v;
        $('medView').className = '';
        each([$('medA'), $('medB')], function (img) { img.className = 'mvimg'; });
        $('medCard').className = 'show' + (it.kind === 'video' ? ' video' : '');
        $('medCard').innerHTML = '<div class="mcthumb"' + (t && t.state === 'ok' ? ' style="background-image:url(&quot;' + esc(t.url) + '&quot;)"' : '') + '>' +
            (it.kind === 'video' ? '<i class="mplay">' + MED_ICON.play + '</i>' : MED_ICON.photo) + '</div>' +
            '<div class="mcname">' + esc(it.name) + '</div>' +
            '<div class="mcnote">' + esc(why || (v && v.slide && cfg.medVideos ? 'Starting...' : 'Tap to play')) + '</div>';
    }

    // Plays in the video player's screen; afterwards back here, and on with the slideshow.
    function medPlayVideo(it) {
        var v = med.v;
        if (!v) { return; }
        clearTimeout(v.timer);
        var tok = ++v.tok;
        medResolve(it.id).then(function (url) {
            if (!med.v || tok !== v.tok) { return; }
            $('medView').hidden = true;
            // "Music plays on": while a song plays, the video goes without its sound
            var under = cfg.medMusic && mus.active && mus.playing && !mus.held && !med.musicClash;
            var at = medSplit(it.id);
            vpOpenPlain(it.name, url, { under: under, file: at && at.dir === 'local' ? at.rel : '' }, function (ended, failed) {
                if (!med.v) { return; }
                setMode('media');
                clearInterval(wallTimer);
                wallTimer = null;
                updateFx();
                $('medView').hidden = false;
                // the slideshow goes on after a video that ended or couldn't play; Back stops it
                if (med.v.slide && (ended || failed)) { medShow(1); } else { med.v.slide = false; medShow(0); }
            });
        }, function (e) { medShowCard(it, e.message); });
    }

    function medInfo(ms) {
        var v = med.v;
        if (!v) { return; }
        var it = v.list[v.i], here = med.path.length ? med.path[med.path.length - 1].title : medRootTitle();
        $('medName').textContent = it.name;
        $('medMeta').textContent = (v.i + 1) + ' / ' + v.list.length + '  ·  ' + here +
            (v.slide ? '  ·  Slideshow, ' + cfg.medSecs + ' s' + (cfg.medShuffle ? ', shuffled' : '') : '');
        $('medHint').textContent = v.slide ? 'Tap: pause  ·  Swipe: previous / next  ·  ✕: close'
            : 'Swipe: previous / next  ·  Tap: slideshow  ·  ✕: close';
        $('medInfo').className = 'show';
        clearTimeout(v.infoTimer);
        v.infoTimer = setTimeout(function () { if (med.v === v) { $('medInfo').className = ''; } }, ms || 4000);
    }

    function medToggleSlide() {
        var v = med.v;
        if (!v) { return; }
        var it = v.list[v.i];
        if (it.kind === 'video' && !v.slide) { medPlayVideo(it); return; }
        v.slide = !v.slide;
        clearTimeout(v.timer);
        if (v.slide) { var tok = v.tok; v.timer = setTimeout(function () { if (med.v && tok === v.tok) { medShow(1); } }, cfg.medSecs * 1000); }
        medInfo(2500);
    }

    function onMedViewKey(k) {
        var v = med.v;
        if (!v) { setMode('dock'); return true; }
        if (isBack(k)) { medCloseView(); }
        else if (k === KEY.LEFT) { medShow(-1); }
        else if (k === KEY.RIGHT) { medShow(1); }
        else if (k === KEY.ENTER) {
            var it = v.list[v.i];
            if (it.kind === 'video') { medPlayVideo(it); } else { medToggleSlide(); }
        }
        else if (k === KEY.SPACE) { medToggleSlide(); }
        else { medInfo(4000); }
        return true;
    }

    function medStatus() {
        return (screenOn(P_MED) ? 'shown' : 'hidden (Settings > Screens)') + ' · ' +
            (med.musicClash ? 'music pauses for videos (the screen couldn\'t play both) · ' : '') +
            (med.script === true ? 'thumbnails from Home Assistant' : med.script === false ? 'thumbnails made here (no haven_media_folder command on Home Assistant)'
                : 'thumbnails: not asked yet') +
            ' · ' + med.thumbOrder.length + ' made here';
    }

    // For checking from a browser console or the tests; signed links stay inside.
    window.HavenMedia = {
        state: function () {
            var v = med.v, it = v ? v.list[v.i] : null;
            return { folder: med.path.length ? med.path[med.path.length - 1].title : '', items: med.items.length, view: med.view.length,
                     focus: med.f, top: med.top, script: med.script, tvThumbs: med.thumbOrder.length, error: med.error,
                     viewer: v ? { i: v.i, n: v.list.length, slide: v.slide, name: it.name, kind: it.kind } : null };
        },
        orientation: medOrientation, turnFor: medTurnFor, status: medStatus
    };

    // ---------------------------------------------------- brightness
    //
    // CH + / CH - on a dimmable light: 10 % steps, down to 1 %, then off. The tile shows the
    // level as you press; HA gets one update 350 ms after the last press.

    var dim = { eid: null, pct: 0, timer: null, idle: null };

    function canDim(eid) {
        if (!eid) { return false; }
        if (runOf(eid)) { toast(runOf(eid).label + 's can\'t be dimmed'); return false; }
        if (!isDimmable(eid)) { toast(displayName(eid) + ' can only be switched on and off'); return false; }
        if (!ha.connected) { toast(ha.authFailed ? 'Home Assistant rejected the token' : 'Home Assistant is not connected'); return false; }
        return true;
    }

    function nudgeBrightness(dir) {
        var s = sel[1] || '';
        if (s.indexOf('eid:') !== 0) { return; }
        var eid = s.slice(4);
        if (!canDim(eid)) { return; }
        if (dim.eid !== eid) { flushDimmer(); dim.eid = eid; dim.pct = brightnessPct(eid); }
        stepDimmer(dir);
        clearTimeout(dim.idle);
        dim.idle = setTimeout(function () { flushDimmer(); dim.eid = null; }, 2500);
    }

    function flushDimmer() {
        if (dim.timer) { clearTimeout(dim.timer); dim.timer = null; sendDimmer(); }
    }

    function stepDimmer(dir) {
        var p = dim.pct;
        if (dir > 0) { p = p < 10 ? 10 : Math.min(100, Math.floor(p / 10) * 10 + 10); }
        else { p = p <= 10 ? (p > 1 ? 1 : 0) : Math.ceil(p / 10) * 10 - 10; }
        dim.pct = p;
        var st = ha.states[dim.eid];
        if (st) {                                       // optimistic, so the tile follows at once
            st.state = p ? 'on' : 'off';
            if (p) { st.attributes.brightness = Math.round(p * 2.55); }
        }
        clearTimeout(dim.timer);
        dim.timer = setTimeout(function () { dim.timer = null; sendDimmer(); }, 350);
        renderWidgets();
    }

    function sendDimmer() {
        var eid = dim.eid, p = dim.pct;
        if (!eid) { return; }
        var req = p ? { domain: 'light', service: 'turn_on', service_data: { brightness_pct: p }, target: { entity_id: eid } }
            : { domain: 'light', service: 'turn_off', target: { entity_id: eid } };
        haSend('call_service', req, function (ok, r, err) {
            if (!ok) { toast('Could not dim ' + displayName(eid) + ': ' + ((err && err.message) || 'error'), 4000); }
        });
    }

    // Scenes, scripts and buttons: always run, never switched off. No pretend state: Home Assistant's
    // own update moves the "Activated" time. While a press is on its way, more presses on the same
    // tile are ignored; the tile pulses so you see it landed.
    var runBusy = {}, ranUntil = {};

    function runEid(eid) {
        var r = runOf(eid), st = ha.states[eid];
        if (!ha.connected) { toast(ha.authFailed ? 'Home Assistant rejected the token' : 'Home Assistant is not connected'); return; }
        if (!st || st.state === 'unavailable') { toast(displayName(eid) + ' is unavailable'); return; }
        if (runBusy[eid]) { return; }
        runBusy[eid] = true;
        var started = Date.now();
        ranUntil[eid] = started + 1200;
        renderControls(!ha.connected);
        // the press-in goes on this element only, so a redraw when HA answers doesn't play it twice
        var el = document.querySelector('#ctlTrack .ctl[data-key="eid:' + eid + '"]');
        if (el) { el.className += ' press'; }
        setTimeout(function () { renderControls(!ha.connected); }, 1250);
        haSend('call_service', { domain: domainOf(eid), service: r.service, target: { entity_id: eid } }, function (ok, res, err) {
            setTimeout(function () { delete runBusy[eid]; }, Math.max(0, 600 - (Date.now() - started)));
            if (ok) { return; }
            delete ranUntil[eid];
            renderControls(!ha.connected);
            toast('Couldn\'t ' + r.verb + ' ' + displayName(eid) + ': ' + ((err && err.message) || 'error'), 4000);
        });
    }

    function toggleEid(eid) {
        if (!eid) { return; }
        if (runOf(eid)) { runEid(eid); return; }
        if (!ha.connected) { toast(ha.authFailed ? 'Home Assistant rejected the token' : 'Home Assistant is not connected'); return; }
        var st = ha.states[eid];
        if (!st || st.state === 'unavailable') { toast(displayName(eid) + ' is unavailable'); return; }
        var was = st.state, turnOn = was !== 'on';
        st.state = turnOn ? 'on' : 'off';          // optimistic; HA pushes the real state
        renderWidgets();
        haSend('call_service', { domain: domainOf(eid), service: turnOn ? 'turn_on' : 'turn_off', target: { entity_id: eid } },
            function (ok, r, err) {
                if (ok) { return; }
                st.state = was;
                renderWidgets();
                toast('Could not switch ' + displayName(eid) + ': ' + ((err && err.message) || 'error'), 4000);
            });
    }

    // ---------------------------------------------------- Cameras page
    //
    // Up to 9, laid out to use the screen: 1 fills it, 2 side by side, 3 as one large and two
    // stacked, then 2 x 2, 3 x 2, 3 x 3. Every tile keeps the camera's 16:9 shape.

    var CAM_GAP = 24, CAM_RATIO = 16 / 9;
    var camSig = '';

    function camLayout(n, W, H) {
        var G = CAM_GAP, R = CAM_RATIO, i;
        if (n === 3) {
            var s = Math.min((W - G) / R / 3 - G / 3, (H - G) / 2);
            var big = 2 * s + G, bw = big * R, sw = s * R, x0 = (W - (bw + G + sw)) / 2, y0 = (H - big) / 2;
            return [{ x: x0, y: y0, w: bw, h: big }, { x: x0 + bw + G, y: y0, w: sw, h: s }, { x: x0 + bw + G, y: y0 + s + G, w: sw, h: s }];
        }
        var best = null, c;
        for (c = 1; c <= 3; c++) {
            var r = Math.ceil(n / c);
            var w = Math.min((W - (c - 1) * G) / c, ((H - (r - 1) * G) / r) * R);
            if (!best || w > best.w + 0.5) { best = { c: c, w: w }; }
        }
        var cols = best.c, tw = best.w, th = tw / R, rows = Math.ceil(n / cols), rects = [];
        var ox = (W - (cols * tw + (cols - 1) * G)) / 2, oy = (H - (rows * th + (rows - 1) * G)) / 2;
        for (i = 0; i < n; i++) {
            var row = Math.floor(i / cols), col = i % cols, inRow = Math.min(cols, n - row * cols);
            rects.push({ x: ox + (cols - inRow) * (tw + G) / 2 + col * (tw + G), y: oy + row * (th + G), w: tw, h: th });
        }
        return rects;
    }

    function renderCameras(stale) {
        var cams = selectedOf('camera').slice(0, MAX_CAMERAS), area = $('camArea');
        // the area's size is part of the signature: if the stylesheet wasn't applied yet on the first
        // render, the grid is rebuilt as soon as the real size is known
        var sig = cams.join(',') + '|' + (stale ? 1 : 0) + '|' + area.clientWidth + 'x' + area.clientHeight;
        each(cams, function (eid) { sig += '|' + displayName(eid) + '/' + areaOf(eid); });
        if (sig === camSig) { return; }
        camSig = sig;
        if (!cams.length) {
            area.innerHTML = emptyHtml('cameras', '');
        } else {
            var html = '', rects = camLayout(cams.length, area.clientWidth || 1700, area.clientHeight || 856);
            each(cams, function (eid, i) {
                var r = rects[i], url = camStill.url[eid];
                html += '<div class="camtile' + (r.w < 600 ? ' s' : '') + '" data-key="cam:' + esc(eid) + '" style="left:' + Math.round(r.x) +
                    'px;top:' + Math.round(r.y) + 'px;width:' + Math.round(r.w) + 'px;height:' + Math.round(r.h) + 'px;' +
                    (url ? 'background-image:url(&quot;' + esc(url) + '&quot;)' : '') + '">' +
                    '<div class="ago"></div>' +
                    '<div class="play"><svg viewBox="0 0 100 100"><path d="M38 26 L76 50 L38 74 Z" fill="currentColor"/></svg></div>' +
                    '<div class="lbl"><span class="nm">' + esc(displayName(eid)) + '</span><span class="rm">' + esc(areaOf(eid)) + '</span></div></div>';
            });
            area.innerHTML = html;
        }
        area.className = stale ? 'stale' : '';
        var s = sel[P_CAM];
        if (s && s.indexOf('cam:') === 0 && !itemByKey(P_CAM, s)) { sel[P_CAM] = null; }
        if (!sel[P_CAM] && page === P_CAM) {
            var items = itemsOf(P_CAM);
            sel[P_CAM] = items.length ? items[0].key : 'edge:l';
        }
        updateCamAges();
    }

    // Stills refresh only while the Cameras page shows: every 4 s with up to 4 cameras; with
    // more, the focused one every 3 s and the rest every 12 s, so the screen isn't overloaded.
    var camStill = { timer: null, last: {}, url: {}, loading: {} };

    function refreshCamStills() {
        clearTimeout(camStill.timer);
        if (page !== P_CAM || mode === 'camera' || document.hidden || !ha.connected) { return; }
        var cams = selectedOf('camera').slice(0, MAX_CAMERAS), now = Date.now(), many = cams.length > 4;
        each(cams, function (eid) {
            var every = many ? (sel[P_CAM] === 'cam:' + eid ? 3000 : 12000) : 4000;
            if (camStill.loading[eid] || (camStill.last[eid] && now - camStill.last[eid] < every - 250)) { return; }
            var url = snapshotUrl(eid);
            if (!url) { return; }
            camStill.loading[eid] = true;
            var img = new Image();
            img.onload = function () {
                camStill.loading[eid] = false;
                camStill.last[eid] = Date.now();
                camStill.url[eid] = url;
                var el = document.querySelector('#camArea .camtile[data-key="cam:' + eid + '"]');
                if (el) { el.style.backgroundImage = 'url("' + url + '")'; }
                updateCamAges();
            };
            img.onerror = function () { camStill.loading[eid] = false; camStill.last[eid] = Date.now(); };
            img.src = url;
        });
        updateCamAges();
        camStill.timer = setTimeout(refreshCamStills, 1000);
    }

    function updateCamAges() {
        var now = Date.now();
        each(document.querySelectorAll('#camArea .camtile'), function (el) {
            var eid = el.getAttribute('data-key').slice(4), t = camStill.last[eid], a = el.querySelector('.ago');
            var s = t ? Math.max(0, Math.round((now - t) / 1000)) : -1;
            a.textContent = s < 0 ? 'Loading…' : s < 60 ? s + ' s ago' : Math.round(s / 60) + ' min ago';
        });
    }

    // ---------------------------------------------------- picker

    var pickRow = 0, pickItems = [];

    function openPicker() {
        if (managed.widgets) { toast(MANAGED_NOTE, 7000); return; }
        setMode('picker');
        pickRow = 0;
        $('settings').hidden = true;
        $('picker').hidden = false;
        $('pickHint').innerHTML = 'Tap to show or hide &middot; ' + (cfg.senLoc === 'controls' ? 'Sensors, lights, switches and scenes on Controls'
            : 'Sensors on Home, lights, switches and scenes on Controls') + ', cameras on Cameras &middot; &#10005; to close';
        renderPicker();
        if (ha.connected) { haDiscover(); }   // refresh the list each time the picker opens
    }

    function closePicker() {
        $('picker').hidden = true;
        $('settings').hidden = false;
        setMode('settings');
        haSubscribe();
        renderWidgets();
        renderSettings();
        saveCacheSoon();
    }

    function renderPicker() {
        var ul = $('pickList');
        var focusedEid = pickItems[pickRow];
        ul.innerHTML = '';
        pickItems = [];
        $('pickCount').textContent = pickCountText();
        if (!ha.connected || !ha.all.length) {
            var li = document.createElement('li');
            li.className = 'message';
            li.textContent = !H.ha().token
                ? signInHint('choose widgets')
                : 'Home Assistant: ' + (ha.status || 'connecting') + '. The list appears once Haven is connected.';
            ul.appendChild(li);
            return;
        }
        var gone = goneWidgets();
        var sections = [['No longer in Home Assistant', gone], ['Suggested', ha.suggested]];
        var listed = {}, byArea = {}, areaNames = [];
        each(gone, function (eid) { listed[eid] = true; });
        each(ha.suggested, function (eid) { listed[eid] = true; });
        each(selected(), function (eid) {        // chosen items that are not suggestions come first in their area
            if (!listed[eid] && ha.states[eid]) { var a = areaOf(eid) || 'No area'; (byArea[a] = byArea[a] || []).push(eid); listed[eid] = true; }
        });
        each(ha.all, function (s) {
            var eid = s.entity_id;
            if (listed[eid] || ha.hidden[eid] || !kindOf(eid) || eid === 'sun.sun') { return; }
            var a = areaOf(eid) || 'No area';
            (byArea[a] = byArea[a] || []).push(eid);
        });
        areaNames = keys(byArea).sort(function (x, y) {
            if (x === 'No area') { return 1; }
            if (y === 'No area') { return -1; }
            return x < y ? -1 : 1;
        });
        var ORDER = { sensor: 0, camera: 1, button: 2 };
        each(areaNames, function (a) {
            byArea[a].sort(function (x, y) {
                return ORDER[kindOf(x)] - ORDER[kindOf(y)] || (displayName(x) < displayName(y) ? -1 : 1);
            });
            sections.push([a, byArea[a]]);
        });
        var frag = document.createDocumentFragment();
        each(sections, function (sec) {
            if (!sec[1].length) { return; }
            var h = document.createElement('li');
            h.className = 'section';
            h.textContent = sec[0];
            frag.appendChild(h);
            each(sec[1], function (eid) {
                var li = document.createElement('li');
                var on = selected().indexOf(eid) >= 0;
                var f = formatState(eid);
                li.className = 'item' + (on ? ' checked' : '');
                li.setAttribute('data-eid', eid);
                li.innerHTML = '<span class="box"></span><span class="name"></span><span class="where"></span><span class="val"></span>';
                li.children[1].textContent = displayName(eid);
                var kind = kindOf(eid), why = widgetGone(eid);
                if (why) {
                    li.className += ' gone';
                    li.children[2].textContent = (why === 'disabled' ? 'Disabled in Home Assistant' : 'Removed from Home Assistant') + ' · ' + eid;
                    frag.appendChild(li);
                    pickItems.push(eid);
                    return;
                }
                li.children[2].textContent = (kind === 'button' ? (runOf(eid) ? runOf(eid).label : isDimmable(eid) ? 'Dimmable light' : eid.indexOf('light.') === 0 ? 'Light' : 'Switch')
                    : kind === 'camera' ? 'Camera' : 'Sensor') + ' · ' + eid;
                li.children[3].textContent = runOf(eid) ? ctlState(eid) : kind === 'camera' ? (f.dim ? '–' : cap((ha.states[eid] || {}).state || ''))
                    : f.value + (f.unit ? (f.unit === '°' ? '°' : ' ' + f.unit) : '');
                frag.appendChild(li);
                pickItems.push(eid);
            });
        });
        ul.appendChild(frag);
        var keep = pickItems.indexOf(focusedEid);
        pickRow = keep >= 0 ? keep : Math.min(pickRow, pickItems.length - 1);
        movePicker(0);
    }

    function movePicker(dir) {
        var items = $('pickList').querySelectorAll('li.item');
        if (!items.length) { return; }
        pickRow = Math.max(0, Math.min(items.length - 1, pickRow + dir));
        var prev = $('pickList').querySelector('li.item.focused');
        if (prev) { setFocused(prev, false); }
        var row = items[pickRow];
        setFocused(row, true);
        var box = $('pickList');
        var top = row.offsetTop - box.offsetTop;
        if (pickRow === 0) { box.scrollTop = 0; }
        else { keepInView(box, top - 60, top + row.offsetHeight); }
    }

    function togglePick() {
        var eid = pickItems[pickRow];
        if (!eid) { return; }
        var list = selected().slice(0), i = list.indexOf(eid), kind = kindOf(eid);
        if (i >= 0) {
            list.splice(i, 1);
        } else {
            if (kind === 'sensor' && selectedOf('sensor').length >= MAX_SENSORS) { toast('Up to ' + MAX_SENSORS + ' sensors. Hide one first.'); return; }
            if (kind === 'button' && selectedOf('button').length >= MAX_BUTTONS) {
                toast('Up to ' + MAX_BUTTONS + ' lights and switches. Hide one first.', 4000);
                return;
            }
            if (kind === 'camera' && selectedOf('camera').length >= MAX_CAMERAS) { toast('Up to ' + MAX_CAMERAS + ' cameras. Hide one first.'); return; }
            list.push(eid);
        }
        cfg.widgets = list;
        save('widgets');
        var items = $('pickList').querySelectorAll('li.item');
        each(items, function (li) {
            var on = list.indexOf(li.getAttribute('data-eid')) >= 0;
            li.className = li.className.replace(/\s*checked/g, '') + (on ? ' checked' : '');
        });
        $('pickCount').textContent = pickCountText();
        renderWidgets();
    }

    function pickCountText() {
        var gone = goneWidgets().length;
        return 'Sensors ' + selectedOf('sensor').length + ' of ' + MAX_SENSORS +
            ' · Lights and switches ' + selectedOf('button').length + ' of ' + MAX_BUTTONS +
            ' · Cameras ' + selectedOf('camera').length + ' of ' + MAX_CAMERAS +
            (gone ? ' · ' + gone + ' no longer in Home Assistant' : '');
    }

    // ------------------------------------------------------------------ camera snapshots

    function snapshotUrl(eid) {
        var st = ha.states[eid], info = H.ha();
        var pic = st && st.attributes && st.attributes.entity_picture;
        if (!pic) { return null; }
        var u = /^https?:/i.test(pic) ? pic : info.url + pic;
        return u + (u.indexOf('?') >= 0 ? '&' : '?') + '_=' + Date.now();
    }

    // ------------------------------------------------------------------ notifications
    //
    // script.haven_notify in Home Assistant (ha/packages/haven.yaml) puts a message into one sensor,
    // which Haven follows like any other entity: custom events are for administrators only, and the
    // screen's user should not be one. The card shows at the top right, over films too, for as long as
    // the message says, and never takes a key press. A message with the same id replaces its card.
    // The camera is a picture fetched again about every second: the screen plays one video at a time.

    var HA_NOTE = 'sensor.haven_notification';
    var NT_MAX = 2;                 // cards at once: two with a picture fill the height
    var nt = { cards: [], seen: 0, visibleAt: 0, n: 0, last: '' };

    function ntText(v) { return v === undefined || v === null ? '' : String(v).replace(/^\s+|\s+$/g, ''); }

    // late: the sensor's present state, not a change just now, so the message may be an old one.
    // Only then does the screen's clock matter.
    function ntArrived(late) {
        var st = ha.states[HA_NOTE], a = (st && st.attributes) || {}, at = parseFloat(a.at);
        if (!(at > 0) || at === nt.seen || cfg.notify === 'off' || document.hidden) { return; }
        nt.seen = at;
        var title = ntText(a.title), text = ntText(a.message), camera = ntText(a.camera), secs = parseFloat(a.duration);
        secs = Math.max(3, Math.min(300, secs > 0 ? secs : 15));
        if (late || Date.now() - nt.visibleAt < 4000) {
            secs -= Math.max(0, Date.now() / 1000 - at);
            if (secs < 2) { return; }
        }
        if (!title && !text && !camera) { return; }
        if (cfg.notify === 'nofilm' && mode === 'video') { nt.last = 'last one not shown, a film was playing'; return; }
        ntShow({ id: ntText(a.id) || 'n' + (++nt.n), title: title, text: text, camera: camera, pic: ntText(a.picture), secs: secs });
    }

    function ntShow(m) {
        var c = null, i;
        for (i = 0; i < nt.cards.length; i++) { if (nt.cards[i].id === m.id) { c = nt.cards[i]; } }
        if (!c) {
            c = { id: m.id, el: document.createElement('div'), tok: 0, timer: null, camera: '', pic: '', at: 0 };
            c.el.className = 'note';
            c.el.innerHTML = '<div class="ntpic">' + GLYPHS.camera + '</div><div class="nttext"><b></b><p></p></div>';
            $('notes').insertBefore(c.el, $('notes').firstChild);
            nt.cards.unshift(c);
            void c.el.offsetWidth;                 // so it slides in
            while (nt.cards.length > NT_MAX) { ntRemove(nt.cards[nt.cards.length - 1], true); }
        }
        var title = c.el.querySelector('b'), text = c.el.querySelector('p');
        title.textContent = m.title;
        title.hidden = !m.title;
        text.textContent = m.text;
        text.hidden = !m.text;
        c.el.querySelector('.nttext').hidden = !m.title && !m.text;
        nt.last = 'last: ' + (m.title || m.text || m.camera);
        var u = m.pic && !/^https?:/i.test(m.pic) ? H.ha().url + m.pic : m.pic, old = c.el.querySelector('img');
        if (m.camera && !u) { nt.last += ' · no picture from ' + m.camera; }
        if (c.camera !== m.camera && old) { old.parentNode.removeChild(old); }
        c.camera = m.camera;
        c.pic = u ? u + (u.indexOf('?') >= 0 ? '&' : '?') + 'width=640&height=360' : '';
        c.el.className = 'note show' + (c.pic ? ' cam' : '');
        c.at = Date.now();
        clearTimeout(c.timer);
        c.timer = setTimeout(function () { ntRemove(c); }, m.secs * 1000);
        ntPicture(c, true);
    }

    // One request at a time, the next a second after the last picture arrived.
    function ntPicture(c, first) {
        var tok = ++c.tok;
        if (!c.pic) { return; }
        var img = new Image(), done = false, giveUp;
        function next(ms) {
            if (done) { return; }
            done = true;
            clearTimeout(giveUp);
            setTimeout(function () { if (tok === c.tok) { ntPicture(c, first); } }, ms);
        }
        img.onload = function () {
            if (done || tok !== c.tok) { return; }
            var box = c.el.querySelector('.ntpic'), old = box.querySelector('img');
            if (old) { box.replaceChild(img, old); } else { box.appendChild(img); }
            if (first) { nt.last += ' · picture after ' + ((Date.now() - c.at) / 1000).toFixed(1) + ' s'; first = false; }
            next(1000);
        };
        img.onerror = function () { next(2000); };
        giveUp = setTimeout(function () { next(0); img.src = ''; }, 12000);
        img.src = c.pic + '&_=' + Date.now();
    }

    function ntRemove(c, now) {
        var i = nt.cards.indexOf(c);
        if (i < 0) { return; }
        nt.cards.splice(i, 1);
        clearTimeout(c.timer);
        c.tok++;                                   // stops the pictures
        function gone() { if (c.el.parentNode) { c.el.parentNode.removeChild(c.el); } }
        if (now) { gone(); return; }
        c.el.className = c.el.className.replace(' show', '');
        setTimeout(gone, 350);
    }

    function ntClear() { while (nt.cards.length) { ntRemove(nt.cards[0], true); } }

    function ntStatus() {
        if (cfg.notify === 'off') { return 'off'; }
        if (!ha.connected) { return 'waiting for Home Assistant'; }
        if (!ha.states[HA_NOTE]) { return 'not set up: copy the new haven.yaml to Home Assistant and restart it'; }
        return 'ready' + (cfg.notify === 'nofilm' ? ', not during films' : '') + (nt.last ? ' · ' + nt.last : '');
    }

    // ------------------------------------------------------------------ camera player
    //
    // HA turns the camera's RTSP feed into HLS (camera/stream), played by the browser's video
    // element. If it shows no picture, snapshots refresh every 2 seconds instead.

    var cam = { eid: null, token: 0, player: null, snapTimer: null, hintTimer: null, lastError: '' };

    var PLAYERS = {
        video: {
            available: function () { return true; },
            start: function (url, ok, fail) {
                var v = $('camVideo');
                v.hidden = false;
                v.onplaying = function () { ok(); };
                v.onerror = function () { fail('video error ' + (v.error ? v.error.code : '')); };
                v.src = url;
                var p = v.play();
                if (p && p.then) {
                    p.then(null, function (e) { if (!e || e.name !== 'AbortError') { fail((e && (e.message || e.name)) || 'play refused'); } });
                }
            },
            stop: function () {
                var v = $('camVideo');
                v.onplaying = v.onerror = null;
                try { v.pause(); } catch (e) { /* not playing */ }
                v.removeAttribute('src');
                try { v.load(); } catch (e) { /* nothing loaded */ }
                v.hidden = true;
            }
        }
    };

    function setCamStatus(msg) {
        $('camStatus').textContent = msg || '';
        $('camStatus').style.display = msg ? '' : 'none';
    }

    function showCamHint() {
        var cams = selectedOf('camera');
        $('camHint').textContent = '✕ to close' + (cams.length > 1 ? ' · swipe for the other camera' : '');
        $('camHint').className = 'show';
        clearTimeout(cam.hintTimer);
        cam.hintTimer = setTimeout(function () { $('camHint').className = ''; }, 5000);
    }

    function stopCamPlayback() {
        cam.token++;
        clearInterval(cam.snapTimer);
        cam.snapTimer = null;
        cam.player = null;
        PLAYERS.video.stop();
        $('camLive').hidden = true;
    }

    function openCamera(eid) {
        musHold('camera');
        stopCamPlayback();
        var tok = cam.token;
        setMode('camera');
        updateFx();
        cam.eid = eid;
        clearInterval(wallTimer);
        wallTimer = null;
        $('player').hidden = false;
        $('camName').textContent = displayName(eid);
        var snap = snapshotUrl(eid);
        $('camSnap').style.visibility = 'hidden';
        $('camSnap').onload = function () { $('camSnap').style.visibility = 'visible'; };
        if (snap) { $('camSnap').src = snap; }
        showCamHint();
        if (!ha.connected) { setCamStatus('Home Assistant is not connected.'); return; }
        setCamStatus('Connecting to the camera…');
        haSend('camera/stream', { entity_id: eid, format: 'hls' }, function (ok, res, err) {
            if (tok !== cam.token) { return; }
            if (!ok || !res || !res.url) {
                snapshotMode((err && err.message) || 'Home Assistant has no stream for this camera');
                return;
            }
            var url = /^https?:/i.test(res.url) ? res.url : H.ha().url + res.url;
            tryPlayers(['video'], 0, url, tok);
        });
    }

    function tryPlayers(order, i, url, tok) {
        if (tok !== cam.token) { return; }
        if (i >= order.length) { snapshotMode('this screen could not play the live stream'); return; }
        var name = order[i], player = PLAYERS[name], settled = false;
        if (!player.available()) { tryPlayers(order, i + 1, url, tok); return; }
        var timer = setTimeout(function () {
            if (settled) { return; }
            settled = true;
            player.stop();
            cam.lastError = name + ': no picture within ' + Math.round(H.get('camStartTimeout', 20000) / 1000) + ' s';
            tryPlayers(order, i + 1, url, tok);
        }, H.get('camStartTimeout', 20000));
        player.start(url, function () {
            if (settled || tok !== cam.token) { return; }
            settled = true;
            clearTimeout(timer);
            cam.player = name;
            H.set('camPlayer', name);
            setCamStatus('');
            $('camSnap').style.visibility = 'hidden';
            $('camLive').hidden = false;
        }, function (reason) {
            if (settled || tok !== cam.token) { return; }
            settled = true;
            clearTimeout(timer);
            player.stop();
            cam.lastError = name + ': ' + reason;
            tryPlayers(order, i + 1, url, tok);
        });
    }

    function snapshotMode(reason) {
        cam.lastError = cam.lastError || reason;
        setCamStatus('Live view unavailable (' + reason + '). Showing snapshots.');
        var eid = cam.eid, tok = cam.token;
        function refresh() {
            if (tok !== cam.token) { return; }
            var url = snapshotUrl(eid);
            if (!url) { return; }
            var img = new Image();
            img.onload = function () {
                if (tok !== cam.token) { return; }
                $('camSnap').src = url;
                $('camSnap').style.visibility = 'visible';
            };
            img.src = url;
        }
        refresh();
        cam.snapTimer = setInterval(refresh, 2000);
    }

    function closeCamera() {
        stopCamPlayback();
        $('player').hidden = true;
        setCamStatus('');
        cam.eid = null;
        setMode('dock');
        scheduleWalls();
        applyFocus();
        refreshCamStills();
        updateFx();
        musUnhold('camera', true);
    }

    function switchCamera(dir) {
        var list = selectedOf('camera').slice(0, MAX_CAMERAS);
        if (list.length < 2) { return; }
        var i = list.indexOf(cam.eid);
        openCamera(list[(i + dir + list.length) % list.length]);
    }

    // ------------------------------------------------------------------ Settings > Screens
    //
    // Which screens you slide between, and their order. OK shows or hides one; Right picks it up,
    // Up / Down move it, OK drops it. Home is a screen like the others. The first screen shown is where Haven opens and where Back leads. At least one
    // screen stays on.

    var scr = { row: 0, moving: null };

    function openScreens() {
        if (managed.screens) { toast(MANAGED_NOTE, 7000); return; }
        setMode('screens');
        scr.row = 0;
        scr.moving = null;
        $('settings').hidden = true;
        $('screens').hidden = false;
        renderScreens();
    }

    function closeScreens() {
        scr.moving = null;
        $('screens').hidden = true;
        $('settings').hidden = false;
        setMode('settings');
        renderSettings();
    }

    function renderScreens() {
        var list = screensList(), html = '';
        each(list, function (p, i) {
            var note = p === startPage() ? 'Haven opens here'
                : p === P_MUS ? 'songs from Home Assistant\'s media folder'
                : p === P_MED ? 'photos and videos from Home Assistant\'s media folder'
                : p === P_EN ? (en.known ? 'today\'s energy from Home Assistant' : 'appears once Home Assistant has an Energy dashboard')
                : p === P_CAL ? (calEids().length ? 'the next two weeks from Home Assistant\'s calendars' : 'appears once Home Assistant has a calendar') : '';
            html += '<li class="item' + (screenOn(p) ? ' checked' : '') + (scr.moving === p ? ' moving' : '') + (scr.row === i ? ' focused' : '') +
                '" data-screen="' + PAGE_KEYS[p] + '"><span class="box"></span><span class="name">' + PAGE_NAMES[p] + '</span>' +
                '<span class="where">' + note + '</span><span class="val">' + (scr.moving === p ? '↕ ' : '') + (i + 1) + '</span></li>';
        });
        $('scrList').innerHTML = html;
        $('scrHint').innerHTML = scr.moving !== null ? 'Up / Down to move &middot; OK to drop it here'
            : 'Tap a screen to show or hide it &middot; tap its number to move it up &middot; &#10005; to close';
    }

    function saveScreens(list, off) {
        cfg.screens = list.map(function (p) { return PAGE_KEYS[p]; });
        cfg.screensOff = off;
        save('screens');
        save('screensOff');
        pagesUpdate();
    }

    function onScreensKey(k) {
        var list = screensList(), off = (cfg.screensOff || []).slice(0);
        if (scr.moving !== null) {
            if (k === KEY.UP || k === KEY.DOWN) {
                var i = list.indexOf(scr.moving), j = i + (k === KEY.UP ? -1 : 1);
                if (j >= 0 && j < list.length) { list[i] = list[j]; list[j] = scr.moving; scr.row = j; saveScreens(list, off); }
            } else if (k === KEY.ENTER || k === KEY.LEFT || isBack(k)) { scr.moving = null; }
            renderScreens();
            return true;
        }
        if (k === KEY.UP) { scr.row = Math.max(0, scr.row - 1); }
        else if (k === KEY.DOWN) { scr.row = Math.min(list.length - 1, scr.row + 1); }
        else if (k === KEY.ENTER) {
            var key = PAGE_KEYS[list[scr.row]], at = off.indexOf(key), left = 0;
            if (at >= 0) { off.splice(at, 1); } else { off.push(key); }
            each(list, function (p) { if (screenShows(p, off)) { left++; } });
            if (!left) { toast('At least one screen stays on.', 3000); return true; }
            saveScreens(list, off);
        } else if (k === KEY.RIGHT) { scr.moving = list[scr.row]; }
        else if (isBack(k)) { closeScreens(); return true; }
        else { return false; }
        renderScreens();
        return true;
    }

    // ------------------------------------------------------------------ settings panel

    function setMode(m) { mode = m; updateBack(); }
    var mode = 'dock';      // dock (the screens) | settings | picker | screens | dim | editor | diag | camera | video | media
    var setRow = 0;
    var updateText = '';

    function optionIndex(def) {
        for (var i = 0; i < def.options.length; i++) { if (def.options[i][0] === cfg[def.key]) { return i; } }
        return 0;
    }

    function shortBase() {
        var b = H.base();
        return b ? b.replace(/^https?:\/\//, '').replace(/:8123\/local\/haven\/$/, '') : 'not set';
    }

    function valueText(def) {
        if (def.action === 'widgets') {
            if (!H.ha().token) { return 'Not signed in'; }
            if (!ha.connected) { return ha.authFailed ? 'Token rejected' : 'Not connected'; }
            return selectedOf('sensor').length + ' sensors, ' + selectedOf('button').length + ' controls, ' + selectedOf('camera').length + ' cameras' +
                (managed.widgets ? ' (set in Home Assistant)' : '');
        }
        if (def.action === 'screens') {
            var names = [];
            each(screensList(), function (p) { if (screenOn(p)) { names.push(PAGE_NAMES[p]); } });
            return (names.length ? names.join(', ') : 'Home') + (managed.screens ? ' (set in Home Assistant)' : '');
        }
        if (def.action === 'address') { return shortBase(); }
        if (def.action === 'signin') {
            if (!H.signIn) { return 'Not in this version'; }
            if (H.ha().token && !H.ha().signedIn) { return 'Long-lived token'; }
            if (!H.ha().signedIn) { return 'Sign in'; }
            return signOutArmed ? 'Tap again to sign out' : 'Signed in';
        }
        if (def.action === 'pexels') {
            var from = pexelsFrom();
            return from === 'ha' ? 'Pexels (key from Home Assistant)' : from ? 'Pexels (key ends ' + pexelsKey().slice(-4) + ')' : 'Wikimedia Commons (no key)';
        }
        if (def.action === 'update') { return updateText || 'Check now'; }
        if (def.action === 'diag') { return 'Open'; }
        if (def.key === 'senLoc') { return def.options[optionIndex(def)][1] + (screenShows(cfg.senLoc === 'controls' ? P_CTL : P_HOME) ? '' : ' (screen hidden)'); }
        if (def.key === 'saver' && !cfg.interval) { return cfg.saver ? def.options[optionIndex(def)][1] + ' (needs Change wallpaper)' : 'Off (needs Change wallpaper)'; }
        return def.options[optionIndex(def)][1];
    }

    // Rows keep a flat index (setRow) and are only grouped for display: a heading, then its cards.
    function renderSettings() {
        var box = $('settingsRows');
        box.innerHTML = '';
        var sec = null, grid = null;
        each(SETTINGS_DEF, function (def, i) {
            if (def.sec && def.sec !== sec) {
                sec = def.sec;
                var wrap = document.createElement('div');
                wrap.className = 'setSec';
                var head = document.createElement('h3');
                head.textContent = sec;
                grid = document.createElement('div');
                grid.className = 'setGrid';
                wrap.appendChild(head);
                wrap.appendChild(grid);
                box.appendChild(wrap);
            }
            var li = document.createElement('li');
            li.innerHTML = '<span class="label"></span><span class="value' + (def.action ? ' action' : '') + '"></span>';
            li.firstChild.textContent = def.label;
            li.lastChild.textContent = valueText(def) + (managed.settings[def.key] !== undefined ? ' (set in Home Assistant)' : '');
            if (i === setRow) { li.className = 'focused'; }
            grid.appendChild(li);
        });
    }

    function openSettings() {
        if (gearHidden()) { return; }
        setMode('settings');
        setRow = 0;
        renderSettings();
        $('settings').hidden = false;
        if (!mus.dirs && ha.connected) { musLoadDirs().then(null, function () { /* Settings shows Automatic until then */ }); }
    }

    function closeOverlays() {
        each(['settings', 'picker', 'screens', 'editor', 'diag'], function (id) { $(id).hidden = true; });
        var input = $('addr');
        if (input) { input.blur(); }
        setMode('dock');
        applyFocus();
    }

    function changeSetting(dir) {
        var def = SETTINGS_DEF[setRow];
        if (def.action) { return; }
        if (def.key === 'saver' && !cfg.interval) { toast('The screen saver shows changing wallpapers: set Change wallpaper first', 3500); return; }
        if (managed.settings[def.key] !== undefined) { toast(MANAGED_NOTE, 7000); return; }
        var i = (optionIndex(def) + dir + def.options.length) % def.options.length;
        var before = cfg[def.key];
        cfg[def.key] = def.options[i][0];
        save(def.key);
        if (def.key === 'musDir') {
            cfg.musDirName = cfg.musDir ? def.options[i][1] : '';
            save('musDirName');
        }
        settingChanged(def.key, before);
        renderSettings();
    }

    // What a new value of a setting changes on screen, whether it came from the gear or from
    // Home Assistant's Configure.
    function settingChanged(key, before) {
        var def = { key: key };
        if (def.key === 'interval') { scheduleWalls(); }
        if (def.key === 'interval' || def.key === 'saver') { saverArm(); }
        if (def.key === 'source') { onlineReset(); refreshHaWalls(); nextWall(); haSubscribe(); }
        if (def.key === 'motion') { wallPos = (wallPos + playlist().length - 1) % Math.max(1, playlist().length); nextWall(); }
        if (def.key === 'captions') { $('caption').textContent = $('saverCap').textContent = cfg.captions && wallShown ? wallShown.caption : ''; }   // same picture, name on or off
        if (def.key === 'clock24') { tickClock(); renderWeather(!ha.connected); }
        if (def.key === 'wxStyle') { wxSubscribe(); renderWeather(!ha.connected); }
        if (def.key === 'season') {
            updateFx();
            if (cfg.season === 'p:newyear') { checkCountdown(true); }      // the preview shows a 10 s countdown
            if (before === 'off' || cfg.season === 'off') { haSubscribe(); }
        }
        if (def.key === 'notify') {
            if (cfg.notify === 'off') { ntClear(); }
            if (before === 'off' || cfg.notify === 'off') { haSubscribe(); }
        }
        if (def.key === 'senLoc') { renderWidgets(); }
        if (def.key === 'musDir') { musFolderChanged(); }
        if (def.key === 'full') { goFull(cfg.full); }
        if (def.key === 'theme') {
            applyTheme();
            if (before === 'auto' || cfg.theme === 'auto') { haSubscribe(); }
        }
    }

    // Signing out takes a second tap within 4 seconds, so a stray tap doesn't log the fridge out.
    var signOutArmed = false, signOutTimer = null;
    function signInAction() {
        if (!H.signIn) { toast('Update the Haven page on Home Assistant (tools/publish_app.py) to sign in'); return; }
        var info = H.ha();
        if (info.token && !info.signedIn) { toast('Haven uses the long-lived token from shell-config.js or the address'); return; }
        if (!info.signedIn) { if (!H.signIn()) { renderSettings(); } return; }
        if (!signOutArmed) {
            signOutArmed = true;
            clearTimeout(signOutTimer);
            signOutTimer = setTimeout(function () { signOutArmed = false; renderSettings(); }, 4000);
            renderSettings();
            return;
        }
        signOutArmed = false;
        H.signOut();
        haReconnect();
        toast('Signed out of Home Assistant');
        renderSettings();
    }

    function runAction(action) {
        if (action === 'widgets') { openPicker(); }
        else if (action === 'screens') { openScreens(); }
        else if (action === 'address') { openEditor('address'); }
        else if (action === 'signin') { signInAction(); }
        else if (action === 'pexels') { openEditor('pexels'); }
        else if (action === 'diag') { openDiag(); }
        else if (action === 'update') {
            updateText = 'Checking...';
            renderSettings();
            H.checkNow(function (result) {
                updateText = result.length > 34 ? result.slice(0, 32) + '...' : result;
                if (mode === 'settings') { renderSettings(); }
                toast(result === 'update downloaded' ? 'Update downloaded. Haven reloads when you stop pressing keys.' : 'Design: ' + result, 4500);
            });
        }
    }

    // ------------------------------------------------------------------ address editor

    // The same panel edits the Home Assistant address and the Pexels key for online photos.
    var editing = 'address';

    function openEditor(what) {
        editing = what || 'address';
        setMode('editor');
        $('settings').hidden = true;
        $('editor').hidden = false;
        var input = $('addr');
        if (editing === 'pexels') {
            $('editTitle').textContent = 'Online photos';
            $('editHint').textContent = 'With a free Pexels key (pexels.com/api) the online wallpapers come from Pexels. ' +
                'Leave it empty to use Wikimedia Commons, which needs no key. Rather not type it? Paste it in Home Assistant ' +
                'as a Text helper named Haven Pexels key (input_text.haven_pexels_key) and leave this empty.' +
                (haPexelsKey() ? ' Home Assistant has one now.' : '');
            input.value = H.get('pexelsKey', '') || '';
        } else {
            $('editTitle').textContent = 'Home Assistant address';
            $('editHint').textContent = 'The IP is enough, for example 192.168.1.10. Haven adds :8123/local/haven/ itself.';
            input.value = H.base() || '';
        }
        setTimeout(function () { input.focus(); }, 50);
    }

    function closeEditor(saveIt) {
        var input = $('addr');
        if (saveIt && editing === 'pexels') {
            var key = input.value.replace(/\s+/g, '');
            H.set('pexelsKey', key);
            onlineReset();
            if (onlineOn()) { nextWall(); }
            toast(key ? 'Online photos now come from Pexels' : 'Online photos now come from Wikimedia Commons', 4000);
        } else if (saveIt) {
            var b = H.setBase(input.value);
            haWalls = [];
            refreshHaWalls();
            haReconnect();
            toast(b ? 'Saved: ' + b : 'Home Assistant address cleared', 4000);
        }
        input.blur();
        $('editor').hidden = true;
        $('settings').hidden = false;
        setMode('settings');
        renderSettings();
    }

    // ------------------------------------------------------------------ diagnostics

    var diagRow = 0;

    function openDiag() {
        setMode('diag');
        diagRow = 0;
        var st = H.status();
        var lines = [
            ['Design', st.source],
            ['Home Assistant', st.base || 'not set'],
            ['Last update check', st.lastCheck + ' · ' + st.lastResult],
            ['Home Assistant widgets', (ha.status || 'not started') + (ha.connected ? ' · ' + ha.all.length + ' entities' : '')],
            ['Home Assistant wallpapers', haWalls.length + (cfg.source === 'builtin' ? ' (not in use)' : '')],
            ['Online photos', onlineStatus()],
            ['Seasonal effects', fxStatus()],
            ['Weather page', wxStatus()],
            ['Video player', vpStatus()],
            ['Music', musStatus()],
            ['Media', medStatus()],
            ['Energy', enStatus()],
            ['Notifications', ntStatus()],
            ['Camera player', (H.get('camPlayer', null) ? H.get('camPlayer', null) + ' (worked last time)' : 'not used yet') +
                (cam.lastError ? ' · last problem: ' + cam.lastError : '')]
        ];
        if (st.lastError) { lines.push(['Last error', st.lastError]); }
        var box = $('diagStatus');
        box.innerHTML = '';
        each(lines, function (l) {
            var r = document.createElement('div');
            r.className = 'statusRow';
            r.innerHTML = '<span class="k"></span><span class="v"></span>';
            r.firstChild.textContent = l[0];
            r.lastChild.textContent = l[1];
            box.appendChild(r);
        });
        moveDiag(0);
        $('settings').hidden = true;
        $('diag').hidden = false;
    }

    // Scrolls box just enough to show the band top..bottom (in its content's px).
    function keepInView(box, top, bottom) {
        if (top < box.scrollTop) { box.scrollTop = top; }
        else if (bottom > box.scrollTop + box.clientHeight) { box.scrollTop = bottom - box.clientHeight; }
    }

    function moveDiag(dir) {
        var items = $('diagStatus').children;
        if (!items.length) { return; }
        diagRow = Math.max(0, Math.min(items.length - 1, diagRow + dir));
        each(items, function (li, i) { setFocused(li, i === diagRow); });
        var box = $('diagStatus'), r = items[diagRow];
        var top = r.offsetTop - box.offsetTop;
        keepInView(box, top, top + r.offsetHeight);
    }

    // ------------------------------------------------------------------ keys

    function isBack(k) { return k === KEY.ESC || (k === KEY.BACKSPACE && mode !== 'editor'); }

    // A real key (a keyboard) or one the touch layer made: only a real key scrolls its focus into view.
    var lastKeyWasKey = false;

    function onKey(e) {
        var k = e.keyCode, handled = true;
        if (!k) { return; }
        lastKeyWasKey = !e.synthetic;
        saverArm();                              // every key restarts the idle time
        if (saver.on) {                          // and the first one only wakes the screen
            saverShow(false);
            if (e.preventDefault) { e.preventDefault(); }
            return;
        }

        if (mode !== 'video' && mode !== 'camera' && mode !== 'editor' && mode !== 'media' && !medOwnsKey(k) && musMediaKey(k)) {
            if (e.preventDefault) { e.preventDefault(); }
            return;
        }

        if (mode === 'video') {
            onVideoKey(k);
        } else if (mode === 'media') {
            onMedViewKey(k);
        } else if (mode === 'camera') {
            if (isBack(k)) { closeCamera(); }
            else if (k === KEY.LEFT) { switchCamera(-1); }
            else if (k === KEY.RIGHT) { switchCamera(1); }
            else { showCamHint(); }
        } else if (mode === 'editor') {
            if (k === KEY.ENTER) { closeEditor(true); }
            else if (isBack(k)) { closeEditor(false); }
            else { handled = false; } // let the keyboard type
        } else if (mode === 'screens') {
            handled = onScreensKey(k);
        } else if (k === KEY.Y) {
            if (mode === 'diag') { closeOverlays(); } else { openDiag(); }
        } else if (k === KEY.B && mode === 'dock') {
            saverNow();                          // Blue: the screen saver now, whatever its setting
        } else if (mode === 'dock') {
            handled = onPageKey(k);
        } else if (mode === 'settings') {
            if (k === KEY.UP) { setRow = Math.max(0, setRow - 1); renderSettings(); }
            else if (k === KEY.DOWN) { setRow = Math.min(SETTINGS_DEF.length - 1, setRow + 1); renderSettings(); }
            else if (k === KEY.LEFT) { changeSetting(-1); }
            else if (k === KEY.RIGHT) { changeSetting(1); }
            else if (k === KEY.ENTER) {
                if (SETTINGS_DEF[setRow].action) { runAction(SETTINGS_DEF[setRow].action); } else { changeSetting(1); }
            } else if (isBack(k)) { closeOverlays(); }
            else { handled = false; }
        } else if (mode === 'picker') {
            if (k === KEY.UP) { movePicker(-1); }
            else if (k === KEY.DOWN) { movePicker(1); }
            else if (k === KEY.ENTER) { togglePick(); }
            else if (isBack(k)) { closePicker(); }
            else { handled = false; }
        } else if (mode === 'diag') {
            if (k === KEY.UP) { moveDiag(-1); }
            else if (k === KEY.DOWN) { moveDiag(1); }
            else if (isBack(k)) { closeOverlays(); }
            else { handled = false; }
        }

        if (handled && e.preventDefault) { e.preventDefault(); }
    }

    // ------------------------------------------------------------------ touch

    // Taps and swipes become the keys above and go through onKey, so every mode keeps its own
    // logic. A mouse click on a computer is a tap.
    var touch = { x: 0, y: 0, t: 0, swipedAt: 0 };

    function press(k) { onKey({ keyCode: k, synthetic: true, preventDefault: function () {} }); }

    // The nearest element from el up to the stage that passes test (no Element.closest on old engines).
    function upTo(el, test) {
        while (el && el.id !== 'stage') { if (el.nodeType === 1 && test(el)) { return el; } el = el.parentNode; }
        return null;
    }
    function hasClass(el, c) { return !!(el.classList && el.classList.contains(c)); }
    function indexIn(list, el) { for (var i = 0; i < list.length; i++) { if (list[i] === el) { return i; } } return -1; }

    function onTap(e) {
        if (Date.now() - touch.swipedAt < 400) { return; }      // the click that ends a swipe
        var t = e.target, el, i;
        if (saver.on) { saverArm(); saverShow(false); return; }   // the first tap only wakes the screen
        saverArm();
        if (upTo(t, function (n) { return n.id === 'fridgeBack'; })) { press(KEY.ESC); return; }

        if (mode === 'dock') {
            if ((el = upTo(t, function (n) { return hasClass(n, 'tab'); }))) {
                i = indexIn($('tabs').children, el);
                if (i === 0) { tabFocus = null; openSettings(); }
                else if (i > 0) { tabFocus = null; if (ORDER[i - 1] !== page) { showPage(ORDER[i - 1]); } else { applyFocus(); } }
                return;
            }
            if (page === P_MUS) { musTap(t); return; }
            if (page === P_MED) { medTap(t); return; }
            if ((el = upTo(t, function (n) { return n.getAttribute && n.getAttribute('data-key') && /^(ctl|camtile|wday|scard)$/.test(n.className.split(' ')[0]); }))) {
                tabFocus = null;
                sel[page] = el.getAttribute('data-key');
                applyFocus();
                press(KEY.ENTER);
            }
            return;
        }

        // An overlay: the dark area around its panel closes it, like Back.
        if (hasClass(t, 'overlay')) { press(KEY.ESC); return; }
        if (mode === 'settings' && (el = upTo(t, function (n) { return n.tagName === 'LI'; }))) {
            i = indexIn($('settingsRows').querySelectorAll('li'), el);
            if (i >= 0) { setRow = i; renderSettings(); press(KEY.ENTER); }
            return;
        }
        if (mode === 'picker' && (el = upTo(t, function (n) { return n.tagName === 'LI' && hasClass(n, 'item'); }))) {
            i = indexIn($('pickList').querySelectorAll('li.item'), el);
            if (i >= 0) { pickRow = i; movePicker(0); press(KEY.ENTER); }
            return;
        }
        if (mode === 'screens' && (el = upTo(t, function (n) { return n.tagName === 'LI' && hasClass(n, 'item'); }))) {
            i = indexIn($('scrList').querySelectorAll('li.item'), el);
            if (i < 0) { return; }
            scr.moving = null;
            scr.row = i;
            if (upTo(t, function (n) { return hasClass(n, 'val'); })) {
                // the number: one place up (the first goes to the end)
                if (i > 0) { press(KEY.RIGHT); press(KEY.UP); press(KEY.ENTER); }
                else { var n = $('scrList').querySelectorAll('li.item').length; press(KEY.RIGHT); while (--n > 0) { press(KEY.DOWN); } press(KEY.ENTER); }
            } else {
                press(KEY.ENTER);
            }
            return;
        }
        if (mode === 'video' || mode === 'media') { press(KEY.ENTER); }   // pause / play
    }

    function onTouchStart(e) {
        var p = e.touches ? e.touches[0] : e;
        touch.x = p.clientX; touch.y = p.clientY; touch.t = Date.now();
    }

    // A swipe is the arrow key the other way: left slides to the next screen, as on a phone.
    // Full screen hides the browser's bars (Settings > Full screen). Browsers allow it only in answer
    // to a tap, so with the setting on, the first tap after opening asks for it.
    function goFull(on) {
        var d = document, el = d.documentElement, isFull = !!(d.fullscreenElement || d.webkitFullscreenElement);
        try {
            var r = on && !isFull ? (el.requestFullscreen || el.webkitRequestFullscreen).call(el)
                : !on && isFull ? (d.exitFullscreen || d.webkitExitFullscreen).call(d) : null;
            if (r && r.catch) { r.catch(function () { /* refused: the next tap tries again */ }); }
        } catch (e) { /* not allowed here: the setting stays, the next tap tries again */ }
    }

    // CSS px on screen per stage px (the shell scales the stage to the window)
    function stageScale() { return lay.scale || (lay.scale = ($('stage').getBoundingClientRect().width / PAGE_W) || 1); }

    // Music: a button (Play / Pause, next, Shuffle...), Play all / Shuffle all, or a song.
    function musTap(t) {
        var el = upTo(t, function (n) { return hasClass(n, 'mbtn') || hasClass(n, 'mrow'); }), f;
        if (!el || !mus.loadedAt) { return false; }
        if (hasClass(el, 'mrow')) {
            f = { z: 'item', i: +el.getAttribute('data-i') || 0, c: 0 };
        } else {
            var box = el.parentNode, z = box.id === 'musCtl' ? 'ctl' : box.id === 'musAct' ? 'act' : null;
            if (!z) { return false; }
            f = { z: z, i: mus.f ? mus.f.i : 0, c: indexIn(box.querySelectorAll('.mbtn'), el) };
        }
        sel[P_MUS] = 'mus';
        tabFocus = null;
        mus.f = f;
        musFix();
        press(KEY.ENTER);
        return true;
    }

    function musDrag(dy) {
        if (!mus.items.length) { return; }
        var max = Math.max(0, mus.items.length * MUS_ROW_H - musListH());
        mus.scrollY = Math.max(0, Math.min(max, Math.round(mus.scrollY - dy)));
        // a song row with the focus stays on screen, so the next render doesn't scroll back to it
        if (mus.f && mus.f.z === 'item') {
            var first = Math.ceil(mus.scrollY / MUS_ROW_H), last = Math.floor((mus.scrollY + musListH()) / MUS_ROW_H) - 1;
            mus.f.i = Math.max(first, Math.min(last, mus.f.i));
        }
        musRenderList();
    }

    // Media: a chip (Slideshow, seconds, order...) or a tile (folder, photo, video).
    function medTap(t) {
        var el = upTo(t, function (n) { return hasClass(n, 'mbtn') || hasClass(n, 'mtile'); });
        if (!el || !med.loadedAt) { return false; }
        if (hasClass(el, 'mtile')) {
            med.f = { z: 'grid', i: +el.getAttribute('data-i') || 0, c: 0 };
        } else if (el.parentNode.id === 'medAct') {
            med.f = { z: 'act', i: med.f ? med.f.i : 0, c: indexIn($('medAct').querySelectorAll('.mbtn'), el) };
        } else {
            return false;
        }
        sel[P_MED] = 'med';
        tabFocus = null;
        press(KEY.ENTER);
        return true;
    }

    function medDrag(dy) {
        var rows = Math.ceil(med.items.length / MED_COLS), seen = medRowsSeen();
        var top = Math.max(0, Math.min(Math.max(0, rows - seen), med.top - Math.round(dy / MED_ROW_H)));
        if (top === med.top) { return; }
        med.top = top;
        if (med.f && med.f.z === 'grid') {
            var row = Math.floor(med.f.i / MED_COLS), keep = Math.max(top, Math.min(top + seen - 1, row));
            med.f.i = Math.min(med.items.length - 1, keep * MED_COLS + med.f.i % MED_COLS);
        }
        medRenderGrid();
    }

    function onTouchEnd(e) {
        var p = e.changedTouches ? e.changedTouches[0] : e;
        var dx = p.clientX - touch.x, dy = p.clientY - touch.y, ax = Math.abs(dx), ay = Math.abs(dy);
        if (Date.now() - touch.t > 800 || Math.max(ax, ay) < 60) { return; }   // a tap or a slow drag
        touch.swipedAt = Date.now();
        if (saver.on) { saverArm(); saverShow(false); return; }
        // Lists and long pages scroll under the finger by themselves; a swipe only turns pages, and
        // goes to the next camera, photo or video. In panels it does nothing, so a stray swipe can't
        // change a setting.
        if (ax > ay) {
            if (mode === 'dock') {
                var dir = dx < 0 ? 1 : -1;
                if (hasSide(page, dir > 0 ? 'r' : 'l')) { tabFocus = null; saverArm(); showPage(neighbor(page, dir)); }
            } else if (mode === 'camera' || mode === 'video' || mode === 'media') {
                press(dx < 0 ? KEY.RIGHT : KEY.LEFT);
            }
        } else if (mode === 'dock' && page === P_MUS) {
            musDrag(dy / stageScale());          // these lists are drawn, not scrolled: move them by the swipe
        } else if (mode === 'dock' && page === P_MED) {
            medDrag(dy / stageScale());
        }
    }

    function updateBack() {
        var b = $('fridgeBack');
        var on = mode !== 'dock';
        if (b && b.hidden === on) { b.hidden = !on; }
    }

    function touchInit() {
        document.body.className += ' haven-touch';
        var b = document.createElement('div');
        b.id = 'fridgeBack';
        b.hidden = true;
        b.innerHTML = '&times;';
        $('stage').appendChild(b);
        var st = $('stage');
        st.addEventListener('click', onTap);
        st.addEventListener('touchstart', onTouchStart, true);
        st.addEventListener('touchend', onTouchEnd, true);
        st.addEventListener('click', function () { if (cfg.full) { goFull(true); } }, true);
        window.addEventListener('resize', function () { lay = {}; });
        window.addEventListener('haven-stage', layoutChanged);
    }

    // ------------------------------------------------------------------ lifecycle

    function onVisibility() {
        if (document.hidden) {
            musHold('hidden');                     // first, so closing a camera or film doesn't restart it
            if (med.v) { medCloseView(); }
            if (mode === 'camera') { closeCamera(); }
            if (mode === 'video') { vpClose(); }   // saves the resume point; the details view offers Resume
            clearInterval(wallTimer);
            clearTimeout(clockTimer);
            clearTimeout(saver.timer);
            saverShow(false);
            ntClear();
            clearTimeout(camStill.timer);
            wallTimer = null;
            updateFx();
        } else {
            refreshCamStills();
            tickClock();                                           // also restarts the effects
            if (Date.now() - haListAt > 5 * 60000) { refreshHaWalls(); }
            scheduleWalls();
            saverArm();
            if (!ha.ws && !ha.authFailed) { ha.retryMs = 2000; haConnect(); }
            musUnhold('hidden', false);             // waits, paused, for Play
            nt.visibleAt = Date.now();
            ntArrived(true);                       // one that came meanwhile, if it is still fresh
        }
    }

    function init() {
        build();
        musInit();
        page = -1;                 // no screen yet: pagesUpdate opens the first one
        pagesUpdate();
        document.addEventListener('keydown', onKey);
        touchInit();
        document.addEventListener('visibilitychange', onVisibility);
        tickClock();
        // Built-in wallpaper first so the screen is never empty, Home Assistant ones join the rotation.
        if ((cfg.source === 'ha' || onlineOn()) && builtinWalls.length) {
            showWall(builtinWalls[wallPos % builtinWalls.length], 0);
            if (onlineOn()) { setTimeout(function () { nextWall(); }, 1500); }
        } else {
            nextWall();
        }
        refreshHaWalls();
        scheduleWalls();
        saverArm();
        renderWidgets();
        H.ready();
        haConnect();
    }

    init();
}());
