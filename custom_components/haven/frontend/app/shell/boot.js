/* Haven shell: the page the fridge's browser opens. It almost never changes.
 *
 * It loads the design (design/style.css + design/design.js) from one of three places:
 *   pending   a new version just downloaded from Home Assistant, on trial
 *   current   the last version from Home Assistant that started cleanly
 *   built-in  the copy next to this page (first run, safe mode, or nothing else works)
 *
 * The design must call Haven.ready() once it has drawn itself. If it throws or does not
 * call ready() in time, the shell blocks that version and falls back to the previous one.
 * ?safe=1 in the address (or R within a few seconds of opening, on a keyboard) forces the
 * built-in design (safe mode).
 *
 * window.Haven is the bridge the design uses for storage, updates and Home Assistant's address.
 * Plain ES5: fridge browsers can run an old Chromium.
 */
(function () {
    'use strict';

    var SHELL_VERSION = '1.3.0';
    var CFG = window.HAVEN_SHELL_CONFIG || {};
    var START_TIMEOUT_MS = 8000;
    var SAFE_WINDOW_MS = 6000;
    var KEY_R = 82;
    var bootAt = Date.now();

    // ------------------------------------------------------------------ storage

    function sget(key, fallback) {
        try {
            var v = window.localStorage.getItem('haven.' + key);
            return v === null ? fallback : JSON.parse(v);
        } catch (e) {
            return fallback;
        }
    }

    function sset(key, value) {
        try {
            if (value === null || value === undefined) {
                window.localStorage.removeItem('haven.' + key);
            } else {
                window.localStorage.setItem('haven.' + key, JSON.stringify(value));
            }
            return true;
        } catch (e) {
            return false;
        }
    }

    function sessionText(key, value) {
        try {
            if (value === undefined) { return window.sessionStorage.getItem('haven.' + key) || ''; }
            if (value) { window.sessionStorage.setItem('haven.' + key, value); } else { window.sessionStorage.removeItem('haven.' + key); }
        } catch (e) { /* no session storage */ }
        return '';
    }

    function sessionFlag(key, value) {
        return sessionText(key, value === undefined ? undefined : value ? '1' : '') === '1';
    }

    // Takes the named parameters out of the address, so out of history and any bookmark made from it.
    function dropParams(names) {
        try {
            var re = new RegExp('^(' + names.join('|') + ')=');
            var q = window.location.search.slice(1).split('&').filter(function (kv) { return kv && !re.test(kv); }).join('&');
            window.history.replaceState(null, '', window.location.pathname + (q ? '?' + q : '') + window.location.hash);
        } catch (e) { /* the address keeps them: harmless until the next reload */ }
    }

    function hash(s) {
        var h = 5381, i;
        for (i = 0; i < s.length; i++) { h = ((h << 5) + h + s.charCodeAt(i)) | 0; }
        return (h >>> 0).toString(36) + '-' + s.length;
    }

    function timeText(t) {
        if (!t) { return 'never'; }
        var d = new Date(t);
        function p(n) { return n < 10 ? '0' + n : '' + n; }
        return d.getDate() + '/' + (d.getMonth() + 1) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
    }

    // ------------------------------------------------------------------ notices

    var noticeTimer = null;
    function notice(msg, ms) {
        var el = document.getElementById('haven-notice');
        if (!el) { return; }
        el.textContent = msg;
        el.className = 'show';
        clearTimeout(noticeTimer);
        noticeTimer = setTimeout(function () { el.className = ''; }, ms || 6000);
    }

    // ------------------------------------------------------------------ stage scaling

    // The stage is 1080 px wide (the fridge's portrait screen) and as tall as the window's shape
    // asks: 1560 in the fridge's browser with its bars, 1920 in full screen. Between 1350 and 2400,
    // so a landscape computer window shows a narrow portrait stage instead of a squashed one.
    var STAGE_W = 1080;
    function fit() {
        var stage = document.getElementById('stage');
        var w = window.innerWidth || STAGE_W, h = window.innerHeight || 1560;
        var sh = Math.max(1350, Math.min(2400, Math.round(STAGE_W * h / w)));
        var s = Math.min(w / STAGE_W, h / sh);
        stage.style.width = STAGE_W + 'px';
        stage.style.height = sh + 'px';
        stage.style.transform = 'translate(' + (w - STAGE_W * s) / 2 + 'px,' + (h - sh * s) / 2 + 'px) scale(' + s + ')';
        if (sh !== fit.last) {
            fit.last = sh;
            try { window.dispatchEvent(new CustomEvent('haven-stage', { detail: { width: STAGE_W, height: sh } })); } catch (e) { /* old browser */ }
        }
    }

    // ------------------------------------------------------------------ choose what to run

    // Safe mode: ?safe=1 in the address, or R within a few seconds of opening. The address is
    // cleaned at once, so the reload after a design update leaves safe mode as it should.
    var askedSafe = /[?&]safe=1(&|$)/.test(window.location.search);
    if (askedSafe) {
        sessionFlag('safe', true);
        dropParams(['safe']);
    }
    var safe = sessionFlag('safe');
    var pending = sget('pending', null);
    var current = sget('current', null);
    var blocked = sget('blocked', {});
    // As R does: the designs from Home Assistant are skipped until you edit them (or check again in Settings).
    if (askedSafe) {
        if (pending) { block(pending.hash); }
        if (current) { block(current.hash); }
        sset('pending', null);
        pending = null;
    }

    // Crash-loop guard: boots that never reached ready() pile up here.
    var boots = sget('boots', []);
    var kept = [];
    for (var bi = 0; bi < boots.length; bi++) { if (bootAt - boots[bi] < 60000) { kept.push(boots[bi]); } }
    kept.push(bootAt);
    sset('boots', kept);
    var crashLoop = kept.length > 4;

    if (pending && blocked[pending.hash]) { pending = null; sset('pending', null); }

    var mode = 'built-in', bundle = null;
    if (!safe && !crashLoop) {
        if (pending && !blocked[pending.hash]) { mode = 'pending'; bundle = pending; }
        else if (current && !blocked[current.hash]) { mode = 'current'; bundle = current; }
    }

    var status = {
        shell: SHELL_VERSION,
        source: 'starting',
        safe: safe,
        lastCheck: null,
        lastResult: 'not checked yet',
        lastError: null
    };

    function activeHash() { return bundle ? bundle.hash : null; }

    function block(h) {
        if (!h) { return; }
        blocked[h] = Date.now();
        var keys = [], k;
        for (k in blocked) { if (blocked.hasOwnProperty(k)) { keys.push(k); } }
        keys.sort(function (a, b) { return blocked[a] - blocked[b]; });
        while (keys.length > 10) { delete blocked[keys.shift()]; }
        sset('blocked', blocked);
    }

    function reload() {
        try { window.location.reload(); } catch (e) { /* nothing else to do */ }
    }

    // ------------------------------------------------------------------ watchdog

    var started = false, failed = false;
    var watchdog = setTimeout(function () { fail('did not start within ' + (START_TIMEOUT_MS / 1000) + ' s'); }, START_TIMEOUT_MS);

    window.onerror = function (msg, src, line) {
        status.lastError = msg + (line ? ' (line ' + line + ')' : '');
        if (!started) { fail(status.lastError); }
        return false;
    };

    function fail(reason) {
        if (started || failed) { return; }
        failed = true;
        clearTimeout(watchdog);
        status.lastError = reason;
        if (mode === 'pending') {
            block(pending.hash);
            sset('pending', null);
            sset('notice', 'The new design from Home Assistant has an error, so Haven kept the previous one. (' + reason + ')');
            reload();
        } else if (mode === 'current') {
            block(current.hash);
            sset('current', null);
            sset('notice', 'The saved design stopped working, so Haven switched to the built-in one. (' + reason + ')');
            reload();
        } else {
            notice('Haven could not start: ' + reason + '. Reload the page to retry.', 60000);
        }
    }

    // ------------------------------------------------------------------ loading the design

    function loadBuiltIn() {
        var link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'design/style.css';
        document.head.appendChild(link);
        var s = document.createElement('script');
        s.src = 'design/design.js';
        s.onerror = function () { fail('built-in design files are missing'); };
        document.body.appendChild(s);
    }

    function loadBundle(b) {
        var st = document.createElement('style');
        st.textContent = b.css;
        document.head.appendChild(st);
        var s = document.createElement('script');
        s.text = b.js + '\n//# sourceURL=haven-design.js';
        document.body.appendChild(s);
    }

    // ------------------------------------------------------------------ network

    // Served by Home Assistant at .../local/haven/app/, the design folder is the one above it,
    // so the fridge needs no address typed in.
    function pageBase() {
        var m = /^(https?:\/\/[^?#]*\/)app\/[^\/?#]*([?#].*)?$/i.exec(window.location.href);
        return m ? m[1] : '';
    }

    function base() {
        return sget('base', CFG.base || pageBase());
    }

    // Home Assistant API for the widgets: explicit haUrl, else the origin of "base".
    function haInfo() {
        var url = sget('haUrl', null) || CFG.haUrl || '';
        if (!url) {
            var m = /^(https?:\/\/[^\/]+)/i.exec(base());
            url = m ? m[1] : '';
        }
        var auth = sget('haAuth', null);
        return {
            url: url.replace(/\/+$/, ''),
            // a long-lived token wins; otherwise the access token from signing in (see freshToken)
            token: sget('haToken', null) || CFG.haToken || (auth && auth.access) || '',
            signedIn: !!auth
        };
    }

    // ------------------------------------------------------- signing in to Home Assistant
    //
    // Home Assistant's own login (OAuth2, the flow its web page uses), so the fridge needs no
    // long-lived token. client_id is this page's origin: Home Assistant accepts a redirect_uri on
    // the same host without asking anything else. Only the refresh token is kept (localStorage
    // of this page, never in /config/www); access tokens last 30 minutes and are renewed before
    // each connection. A refresh token ends when the user removes it in their Home Assistant
    // profile (Refresh tokens), or when it isn't used for 90 days.

    function clientId() { return window.location.protocol + '//' + window.location.host + '/'; }
    function redirectUri() { return window.location.protocol + '//' + window.location.host + window.location.pathname; }

    function postForm(url, fields, cb) {
        var body = [], k, xhr = new XMLHttpRequest(), done = false;
        for (k in fields) { if (fields.hasOwnProperty(k)) { body.push(encodeURIComponent(k) + '=' + encodeURIComponent(fields[k])); } }
        function finish(status, text) {
            if (done) { return; }
            done = true;
            var json = null;
            try { json = JSON.parse(text); } catch (e) { /* not JSON */ }
            cb(status, json);
        }
        try {
            xhr.open('POST', url, true);
            xhr.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
            xhr.timeout = 15000;
            xhr.onload = function () { finish(xhr.status, xhr.responseText); };
            xhr.onerror = xhr.ontimeout = function () { finish(0, ''); };
            xhr.send(body.join('&'));
        } catch (e) {
            finish(0, '');
        }
    }

    function signIn() {
        var url = haInfo().url;
        if (!url) { notice('Set the Home Assistant address first (Settings > Home Assistant address).', 8000); return false; }
        var state = String(Math.random()).slice(2) + String(Date.now());
        sessionText('authState', state);
        sessionFlag('authTried', true);
        window.location.href = url + '/auth/authorize?response_type=code' +
            '&client_id=' + encodeURIComponent(clientId()) +
            '&redirect_uri=' + encodeURIComponent(redirectUri()) +
            '&state=' + encodeURIComponent(state);
        return true;
    }

    // Home Assistant's own web page keeps its sign-in in this origin's localStorage ("hassTokens",
    // when "Keep me logged in" was ticked). Served by Home Assistant, Haven shares that origin, so a
    // browser already signed in to the dashboard needs no second login. Read only, never written.
    function adoptHaSignIn(skip) {
        var t = null, origin = window.location.protocol + '//' + window.location.host;
        try { t = JSON.parse(window.localStorage.getItem('hassTokens')); } catch (e) { /* none, or not readable */ }
        if (!t || !t.refresh_token || (t.hassUrl || '').replace(/\/+$/, '') !== origin ||
                haInfo().url !== origin) { return false; }
        var old = sget('haAuth', null);
        if ((old && old.refresh === t.refresh_token) || skip === t.refresh_token) { return false; }
        sset('haAuth', {
            access: t.access_token || '',
            refresh: t.refresh_token,
            expires: t.expires || 0,
            client: t.clientId || clientId(),
            shared: true
        });
        return true;
    }

    function signOut() {
        var auth = sget('haAuth', null);
        sset('haAuth', null);
        // a sign-in shared with Home Assistant's page is only forgotten here: revoking it would
        // sign that page out too
        if (auth && auth.refresh && !auth.shared) {
            // ends the refresh token on Home Assistant too; the page goes on either way
            postForm(haInfo().url + '/auth/revoke', { token: auth.refresh }, function () {});
        }
    }

    function storeTokens(json, old) {
        sset('haAuth', {
            access: json.access_token,
            refresh: json.refresh_token || (old && old.refresh),
            expires: Date.now() + (json.expires_in || 1800) * 1000,
            client: old && old.client,
            shared: !!(old && old.shared)
        });
    }

    // cb(token or '', problem): a token valid for at least another minute. Without a login
    // (long-lived token, or nothing) it answers at once with what haInfo has.
    var refreshing = null;
    function freshToken(cb, force) {
        var auth = sget('haAuth', null), lt = sget('haToken', null) || CFG.haToken;
        if (!lt && !auth && adoptHaSignIn()) { auth = sget('haAuth', null); }
        if (lt || !auth) { cb(lt || '', lt ? '' : 'not signed in'); return; }
        if (!force && auth.access && auth.expires - Date.now() > 60000) { cb(auth.access, ''); return; }
        if (refreshing) { refreshing.push(cb); return; }
        refreshing = [cb];
        postForm(haInfo().url + '/auth/token', { grant_type: 'refresh_token', refresh_token: auth.refresh, client_id: auth.client || clientId() },
            function (status, json) {
                var w = refreshing, tok = '', why = '';
                refreshing = null;
                if (status === 200 && json && json.access_token) {
                    storeTokens(json, auth);
                    tok = json.access_token;
                } else if (status === 400 || status === 403) {
                    sset('haAuth', null);          // revoked or expired: sign in again, unless
                    why = 'signed out by Home Assistant';  // Home Assistant's page has a newer one
                    if (adoptHaSignIn(auth.refresh)) { freshToken(function (t, y) { for (var j = 0; j < w.length; j++) { w[j](t, y); } }, true); return; }
                } else {
                    tok = auth.access || '';       // offline: the old token, the design retries later
                    why = 'Home Assistant unreachable';
                }
                for (var i = 0; i < w.length; i++) { w[i](tok, why); }
            });
    }

    // Back from Home Assistant's login page with ?code=...&state=...
    function finishSignIn(next) {
        var q = window.location.search;
        var code = /[?&]code=([^&]+)/.exec(q), state = /[?&]state=([^&]+)/.exec(q);
        if (!code) { next(); return; }
        dropParams(['code', 'state']);       // the code is single-use
        var want = sessionText('authState');
        sessionText('authState', '');
        if (!state || !want || decodeURIComponent(state[1]) !== want) {
            notice('Sign-in ignored: it did not start on this page. Try again from Settings.', 10000);
            next();
            return;
        }
        postForm(haInfo().url + '/auth/token', { grant_type: 'authorization_code', code: decodeURIComponent(code[1]), client_id: clientId() },
            function (status, json) {
                if (status === 200 && json && json.access_token) { storeTokens(json, null); }
                else { notice('Home Assistant sign-in failed (' + (status || 'no answer') + '). Try again from Settings.', 10000); }
                next();
            });
    }

    function normaliseBase(input) {
        var b = (input || '').replace(/^\s+|\s+$/g, '');
        if (!b) { return ''; }
        if (!/^https?:\/\//i.test(b)) { b = 'http://' + b; }
        // a bare address like 192.168.1.10 or 192.168.1.10:8123 gets the default port and folder;
        // an https address without a port stays on 443 (a domain behind a proxy or Nabu Casa)
        if (/^https?:\/\/[^\/]+\/?$/i.test(b)) {
            b = b.replace(/\/$/, '');
            if (/^http:/i.test(b) && !/:\d+$/.test(b)) { b += ':8123'; }
            b += '/local/haven/';
        }
        if (b.charAt(b.length - 1) !== '/') { b += '/'; }
        return b;
    }

    function fetchText(url, timeoutMs, ok, bad) {
        var x = new XMLHttpRequest(), done = false;
        function end(fn, arg) { if (!done) { done = true; fn(arg); } }
        try {
            x.open('GET', url, true);
            x.timeout = timeoutMs || 4000;
            x.onreadystatechange = function () {
                if (x.readyState !== 4) { return; }
                if (x.status >= 200 && x.status < 300) { end(ok, x.responseText); }
                else { end(bad, x.status ? 'HTTP ' + x.status : 'no response'); }
            };
            x.ontimeout = function () { end(bad, 'timed out'); };
            x.send();
        } catch (e) {
            end(bad, e.message);
        }
    }

    // ------------------------------------------------------------------ updates

    var checking = false, lastCheckAt = 0, lastKeyAt = Date.now();
    var downloaded = false, applyWhenVisible = false, applyTimer = null;

    function checkForUpdate(cb) {
        cb = cb || function () {};
        var b = base();
        if (!b) { status.lastResult = 'no Home Assistant address set'; cb(status.lastResult); return; }
        if (checking) { cb('already checking'); return; }
        checking = true;
        lastCheckAt = Date.now();
        var stamp = '?t=' + lastCheckAt, css;

        function done(result) {
            checking = false;
            status.lastCheck = Date.now();
            status.lastResult = result;
            cb(result);
        }

        fetchText(b + 'design/style.css' + stamp, 4000, function (c) {
            css = c;
            fetchText(b + 'design/design.js' + stamp, 4000, function (js) {
                if (!css || !js || js.length < 100) { done('design files on Home Assistant are empty'); return; }
                var h = hash(css + '\u0000' + js);
                if (h === activeHash()) { done('up to date'); return; }
                if (blocked[h]) { done('this version failed before; edit the files to try again'); return; }
                if (pending && pending.hash === h && downloaded) { done('update waiting to be applied'); return; }
                if (!sset('pending', { css: css, js: js, hash: h, fetched: Date.now() })) {
                    done('not enough storage in this browser for the update');
                    return;
                }
                pending = sget('pending', null);
                downloaded = true;
                done('update downloaded');
                scheduleApply();
            }, function (e) { done('Home Assistant unreachable (' + e + ')'); });
        }, function (e) { done('Home Assistant unreachable (' + e + ')'); });
    }

    function scheduleApply() {
        clearTimeout(applyTimer);
        if (!downloaded) { return; }
        if (document.hidden) { applyWhenVisible = true; return; }
        var idleMs = (CFG.applyAfterIdleSeconds || 20) * 1000;
        var wait = idleMs - (Date.now() - lastKeyAt);
        if (wait <= 0) { applyNow(); } else { applyTimer = setTimeout(scheduleApply, wait + 50); }
    }

    function applyNow() {
        if (!downloaded) { return; }
        sset('notice', 'Design updated from Home Assistant.');
        sessionFlag('safe', false);
        reload();
    }

    // ------------------------------------------------------------------ safe mode

    function enterSafeMode() {
        if (mode !== 'built-in') { block(activeHash()); }
        sset('pending', null);
        sessionFlag('safe', true);
        sset('notice', 'Safe mode: built-in design. Fix the files on Home Assistant, then use Settings > Check for design update.');
        reload();
    }

    // ------------------------------------------------------------------ bridge

    window.Haven = {
        shellVersion: SHELL_VERSION,

        ready: function () {
            if (started || failed) { return; }
            started = true;
            clearTimeout(watchdog);
            sset('boots', []);
            if (mode === 'pending') {
                sset('current', pending);
                sset('pending', null);
                current = pending;
                pending = null;
                status.source = 'Home Assistant, downloaded ' + timeText(current.fetched);
            } else if (mode === 'current') {
                status.source = 'Home Assistant, saved copy from ' + timeText(current.fetched);
            } else {
                status.source = safe ? 'built-in (safe mode)' : (crashLoop ? 'built-in (after repeated errors)' : 'built-in');
            }
            var n = sget('notice', null);
            if (n) { sset('notice', null); notice(n, 8000); }
            setTimeout(function () { checkForUpdate(); }, 1500);
            setInterval(function () { if (!document.hidden) { checkForUpdate(); } },
                (CFG.checkEveryMinutes || 15) * 60000);
        },

        status: function () {
            return {
                shell: status.shell,
                source: status.source,
                safe: status.safe,
                base: base(),
                lastCheck: timeText(status.lastCheck),
                lastResult: status.lastResult,
                lastError: status.lastError
            };
        },

        base: base,
        setBase: function (input) {
            var b = normaliseBase(input);
            sset('base', b || null);
            return base();
        },

        // Manual check from the design's settings: also unblocks versions that failed before.
        checkNow: function (cb) {
            blocked = {};
            sset('blocked', null);
            checkForUpdate(cb);
        },

        // {url, token} for Home Assistant's API. The design must never display the token.
        ha: haInfo,
        freshToken: freshToken,
        signIn: signIn,
        signOut: signOut,

        fetchText: fetchText,
        notice: notice,

        // Design-owned settings, namespaced so they never collide with the shell's.
        get: function (key, fallback) { return sget('design.' + key, fallback); },
        set: function (key, value) { return sset('design.' + key, value); }
    };

    // ------------------------------------------------------------------ events

    // A key or a tap is activity: a downloaded update waits until the screen has been left alone.
    function touched() { lastKeyAt = Date.now(); if (downloaded) { scheduleApply(); } }

    document.addEventListener('keydown', function (e) {
        var k = e.keyCode;
        var inSafeWindow = Date.now() - bootAt < SAFE_WINDOW_MS;
        if (k === KEY_R && (inSafeWindow || failed)) {
            e.stopPropagation();
            e.preventDefault();
            if (failed && mode === 'built-in') { reload(); } else if (!safe) { enterSafeMode(); }
        }
        touched();
    }, true);
    document.addEventListener('touchstart', touched, true);
    document.addEventListener('mousedown', touched, true);

    document.addEventListener('visibilitychange', function () {
        if (document.hidden) { return; }
        if (applyWhenVisible) { applyWhenVisible = false; applyNow(); return; }
        if (started && Date.now() - lastCheckAt > 30000) { checkForUpdate(); }
    });

    window.addEventListener('resize', fit);

    // ------------------------------------------------------------------ go

    // Addresses from the page's own address, kept for next time:
    //   ?base=http://192.168.1.10:8123/local/haven/  &ha=http://192.168.1.10:8123  &token=...
    var q = window.location.search, m;
    m = /[?&]base=([^&]+)/.exec(q);
    if (m) { sset('base', normaliseBase(decodeURIComponent(m[1]))); }
    m = /[?&]ha=([^&]+)/.exec(q);
    if (m) { sset('haUrl', decodeURIComponent(m[1])); }
    m = /[?&]token=([^&]*)/.exec(q);
    if (m) {
        sset('haToken', decodeURIComponent(m[1]) || null);
        dropParams(['token']);
    }
    fit();
    finishSignIn(function () {
        // Published to Home Assistant (.../haven/app/, by tools/publish_app.py) and no way in yet: go
        // to its login page once per visit. Only then: a computer test against tools/serve.py has
        // no login page.
        if (!sget('haAuth', null) && !sget('haToken', null) && !CFG.haToken) { adoptHaSignIn(); }
        var info = haInfo(), origin = window.location.protocol + '//' + window.location.host;
        var published = pageBase() !== '' && base() === pageBase();
        if (!info.token && published && info.url === origin && !sessionFlag('authTried') && !/[?&]nologin=1(&|$)/.test(window.location.search)) {
            if (signIn()) { return; }
        }
        if (mode === 'built-in') { loadBuiltIn(); } else { loadBundle(bundle); }
    });
}());
