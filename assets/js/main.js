/* ChristmasToNewYear – front-end behaviour
   - Live holiday countdowns (shared logic in assets/js/data.js)
   - Snowfall and firework animations on canvas (skipped for reduced motion)
   - Template picker mode tabs and message counter
   - Card maker: builds the card link (base64url JSON payload, no server)
   - Card page: reads #d=PAYLOAD, renders the card, share panel and expiry
   - Contact form: mailto: link or a Formspree endpoint set in data.js
   - Copy link and native share (event delegation, works for new buttons)
*/
(function () {
    'use strict';

    var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var data = window.CTNY || null;
    var BASE = data ? data.BASE : '/';
    var JUST_CREATED_KEY = 'ctny_just_created';

    /* ------------------------------------------------------------------ */
    /* Translation helper (falls back to the English text in the call)    */
    /* ------------------------------------------------------------------ */

    function t(key, params, fallback) {
        if (window.CTNY_I18N && typeof window.CTNY_I18N.t === 'function') {
            return window.CTNY_I18N.t(key, params, fallback);
        }
        var text = fallback !== undefined ? String(fallback) : key;
        if (params) {
            text = text.replace(/\{(\w+)\}/g, function (match, name) {
                return params[name] !== undefined && params[name] !== null ? String(params[name]) : match;
            });
        }
        return text;
    }

    /* ------------------------------------------------------------------ */
    /* Small helpers                                                      */
    /* ------------------------------------------------------------------ */

    function pad(n) {
        return n < 10 ? '0' + n : String(n);
    }

    function textLen(value) {
        return Array.from(String(value)).length;
    }

    function cleanText(value, multiline) {
        var v = String(value == null ? '' : value).replace(/\r\n?/g, '\n');
        if (multiline) {
            v = v.replace(/[^\P{C}\n\t]/gu, '');
            v = v.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n');
        } else {
            v = v.replace(/[^\P{C}]/gu, '').replace(/\s+/g, ' ');
        }
        return v.trim();
    }

    function textLimit(value, max) {
        var chars = Array.from(value);
        if (chars.length <= max) {
            return value;
        }
        return chars.slice(0, max).join('').replace(/\s+$/, '');
    }

    /* ------------------------------------------------------------------ */
    /* Countdown                                                          */
    /* ------------------------------------------------------------------ */

    function initCountdowns() {
        if (!data) {
            return;
        }
        var nodes = document.querySelectorAll('[data-countdown]');
        if (!nodes.length) {
            return;
        }

        function render() {
            var now = new Date();
            Array.prototype.forEach.call(nodes, function (el) {
                var result = data.computeCountdown(el.getAttribute('data-mode') || 'site', now, t, el.getAttribute('data-date'));
                var label = el.querySelector('[data-countdown-label]');
                var units = el.querySelector('[data-countdown-units]');
                if (label) {
                    label.textContent = result.label;
                }
                if (!units) {
                    return;
                }
                if (result.celebrate) {
                    units.hidden = true;
                    return;
                }
                units.hidden = false;
                Object.keys(result.parts).forEach(function (key) {
                    var cell = units.querySelector('[data-unit="' + key + '"]');
                    if (cell) {
                        cell.textContent = key === 'days' ? String(result.parts[key]) : pad(result.parts[key]);
                    }
                });
            });
        }

        window.addEventListener('ctny:langchange', render);
        render();
        window.setInterval(render, 1000);
    }

    /* ------------------------------------------------------------------ */
    /* Canvas effects: snow & fireworks                                   */
    /* ------------------------------------------------------------------ */

    function initSnow(canvas) {
        var ctx = canvas.getContext('2d');
        if (!ctx) {
            return;
        }
        var flakes = [];
        var w = 0;
        var h = 0;
        var dpr = Math.min(window.devicePixelRatio || 1, 2);

        function resize() {
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = Math.floor(w * dpr);
            canvas.height = Math.floor(h * dpr);
            canvas.style.width = w + 'px';
            canvas.style.height = h + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            var count = Math.min(150, Math.max(40, Math.round(w / 11)));
            if (flakes.length > count) {
                flakes.length = count;
            }
            while (flakes.length < count) {
                flakes.push({
                    x: Math.random() * w,
                    y: Math.random() * h,
                    r: 1 + Math.random() * 2.6,
                    speed: 0.5 + Math.random() * 1.3,
                    drift: (Math.random() - 0.5) * 0.5,
                    phase: Math.random() * Math.PI * 2,
                    alpha: 0.45 + Math.random() * 0.5
                });
            }
        }

        function tick() {
            ctx.clearRect(0, 0, w, h);
            for (var i = 0; i < flakes.length; i++) {
                var f = flakes[i];
                f.y += f.speed;
                f.phase += 0.01;
                f.x += f.drift + Math.sin(f.phase) * 0.4;
                if (f.y > h + 6) {
                    f.y = -6;
                    f.x = Math.random() * w;
                }
                if (f.x < -6) {
                    f.x = w + 6;
                } else if (f.x > w + 6) {
                    f.x = -6;
                }
                ctx.beginPath();
                ctx.fillStyle = 'rgba(255,255,255,' + f.alpha + ')';
                ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
                ctx.fill();
            }
            window.requestAnimationFrame(tick);
        }

        window.addEventListener('resize', resize);
        resize();
        window.requestAnimationFrame(tick);
    }

    function initFireworks(canvas, palette) {
        var ctx = canvas.getContext('2d');
        if (!ctx) {
            return;
        }
        var particles = [];
        var rockets = [];
        var w = 0;
        var h = 0;
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var nextLaunch = 0;

        function resize() {
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = Math.floor(w * dpr);
            canvas.height = Math.floor(h * dpr);
            canvas.style.width = w + 'px';
            canvas.style.height = h + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function launch() {
            rockets.push({
                x: w * (0.15 + Math.random() * 0.7),
                y: h + 10,
                vx: (Math.random() - 0.5) * 0.7,
                vy: -(h - h * (0.14 + Math.random() * 0.34)) / 58,
                targetY: h * (0.14 + Math.random() * 0.34),
                color: palette[Math.floor(Math.random() * palette.length)]
            });
        }

        function explode(rocket) {
            var total = 48 + Math.floor(Math.random() * 30);
            for (var i = 0; i < total; i++) {
                var angle = (Math.PI * 2 * i) / total + Math.random() * 0.15;
                var speed = 1.2 + Math.random() * 3.4;
                particles.push({
                    x: rocket.x,
                    y: rocket.y,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    life: 1,
                    decay: 0.011 + Math.random() * 0.012,
                    color: Math.random() < 0.75 ? rocket.color : palette[Math.floor(Math.random() * palette.length)],
                    size: 1.2 + Math.random() * 1.7
                });
            }
        }

        function tick(ts) {
            ctx.globalCompositeOperation = 'destination-out';
            ctx.fillStyle = 'rgba(0,0,0,0.16)';
            ctx.fillRect(0, 0, w, h);
            ctx.globalCompositeOperation = 'lighter';

            var i;
            for (i = rockets.length - 1; i >= 0; i--) {
                var r = rockets[i];
                r.x += r.vx;
                r.y += r.vy;
                r.vy *= 0.995;
                ctx.beginPath();
                ctx.fillStyle = r.color;
                ctx.arc(r.x, r.y, 2, 0, Math.PI * 2);
                ctx.fill();
                if (r.y <= r.targetY) {
                    explode(r);
                    rockets.splice(i, 1);
                }
            }

            for (i = particles.length - 1; i >= 0; i--) {
                var p = particles[i];
                p.x += p.vx;
                p.y += p.vy;
                p.vx *= 0.985;
                p.vy = p.vy * 0.985 + 0.045;
                p.life -= p.decay;
                if (p.life <= 0) {
                    particles.splice(i, 1);
                    continue;
                }
                ctx.globalAlpha = Math.max(0, p.life);
                ctx.beginPath();
                ctx.fillStyle = p.color;
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';

            if (ts > nextLaunch) {
                launch();
                nextLaunch = ts + 700 + Math.random() * 1100;
            }
            window.requestAnimationFrame(tick);
        }

        window.addEventListener('resize', resize);
        resize();
        window.requestAnimationFrame(tick);
    }

    var PARTY_COLORS = ['#ff4f81', '#ffc93c', '#35d0ba', '#6c8cff', '#c77dff', '#ff8c42'];

    /** Shared loop for the birthday canvases: balloons rise, confetti falls. */
    function initParty(canvas, palette, balloons) {
        var ctx = canvas.getContext('2d');
        if (!ctx) {
            return;
        }
        var items = [];
        var w = 0;
        var h = 0;
        var dpr = Math.min(window.devicePixelRatio || 1, 2);

        function make(anywhere) {
            var size = balloons ? 16 + Math.random() * 16 : 4 + Math.random() * 6;
            return {
                x: Math.random() * w,
                y: anywhere ? Math.random() * h : (balloons ? h + size * 4 : -12),
                size: size,
                speed: balloons ? 0.4 + Math.random() * 0.8 : 0.8 + Math.random() * 1.6,
                phase: Math.random() * Math.PI * 2,
                spin: 0.02 + Math.random() * 0.06,
                color: palette[Math.floor(Math.random() * palette.length)]
            };
        }

        function resize() {
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = Math.floor(w * dpr);
            canvas.height = Math.floor(h * dpr);
            canvas.style.width = w + 'px';
            canvas.style.height = h + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            var count = balloons ? Math.min(22, Math.max(9, Math.round(w / 65))) : Math.min(140, Math.max(50, Math.round(w / 10)));
            items = [];
            for (var i = 0; i < count; i++) {
                items.push(make(true));
            }
        }

        function tick() {
            ctx.clearRect(0, 0, w, h);
            for (var i = 0; i < items.length; i++) {
                var p = items[i];
                p.phase += balloons ? 0.015 : p.spin;
                p.y += balloons ? -p.speed : p.speed;
                p.x += Math.sin(p.phase) * (balloons ? 0.35 : 0.8);
                if ((balloons && p.y < -p.size * 4) || (!balloons && p.y > h + 12)) {
                    items[i] = make(false);
                    continue;
                }
                ctx.fillStyle = p.color;
                if (balloons) {
                    ctx.globalAlpha = 0.85;
                    ctx.beginPath();
                    ctx.ellipse(p.x, p.y, p.size, p.size * 1.25, 0, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y + p.size * 1.2);
                    ctx.lineTo(p.x - 4, p.y + p.size * 1.25 + 6);
                    ctx.lineTo(p.x + 4, p.y + p.size * 1.25 + 6);
                    ctx.fill();
                    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y + p.size * 1.25 + 6);
                    ctx.quadraticCurveTo(p.x + Math.sin(p.phase) * 9, p.y + p.size * 2.2, p.x, p.y + p.size * 3);
                    ctx.stroke();
                    ctx.globalAlpha = 1;
                } else {
                    ctx.save();
                    ctx.translate(p.x, p.y);
                    ctx.rotate(p.phase);
                    ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
                    ctx.restore();
                }
            }
            window.requestAnimationFrame(tick);
        }

        window.addEventListener('resize', resize);
        resize();
        window.requestAnimationFrame(tick);
    }

    function initFx() {
        if (reduceMotion) {
            return;
        }
        var canvases = document.querySelectorAll('canvas[data-fx]');
        Array.prototype.forEach.call(canvases, function (canvas) {
            var type = canvas.getAttribute('data-fx');
            if (type === 'balloons' || type === 'confetti') {
                var colors = (canvas.getAttribute('data-colors') || '').split(',').filter(Boolean);
                initParty(canvas, colors.length ? colors : PARTY_COLORS, type === 'balloons');
            } else if (type === 'snow') {
                initSnow(canvas);
            } else if (type === 'fireworks') {
                var palette = (canvas.getAttribute('data-colors') || '')
                    .split(',')
                    .map(function (c) { return c.trim(); })
                    .filter(Boolean);
                initFireworks(canvas, palette.length ? palette : ['#e3c27c', '#ff2d95', '#c7ccd6']);
            }
        });
    }

    /* ------------------------------------------------------------------ */
    /* Mode tabs (template picker on /create-greeting/ and gallery)       */
    /* ------------------------------------------------------------------ */

    function initModeTabs() {
        var tabGroups = document.querySelectorAll('[data-mode-tabs]');
        Array.prototype.forEach.call(tabGroups, function (tabs) {
            var scope = document.querySelector(tabs.getAttribute('data-mode-tabs')) || document;
            var buttons = tabs.querySelectorAll('[data-mode-filter]');
            if (!buttons.length) {
                return;
            }

            function items() {
                return scope.querySelectorAll('[data-mode]');
            }

            function syncSelected() {
                Array.prototype.forEach.call(scope.querySelectorAll('.pick-card, .tpl-item'), function (card) {
                    var input = card.querySelector('input[type="radio"]');
                    if (input) {
                        card.classList.toggle('is-selected', input.checked);
                    }
                });
            }

            function setMode(mode) {
                Array.prototype.forEach.call(buttons, function (btn) {
                    var on = btn.getAttribute('data-mode-filter') === mode;
                    btn.classList.toggle('is-active', on);
                    btn.setAttribute('aria-selected', on ? 'true' : 'false');
                });

                Array.prototype.forEach.call(items(), function (item) {
                    var m = item.getAttribute('data-mode');
                    item.hidden = !(m === mode || (m === 'combined' && mode !== 'birthday'));
                });

                // If the checked radio got hidden, select the first visible radio.
                var checked = scope.querySelector('input[type="radio"]:checked');
                if (checked) {
                    var card = checked.closest('[data-mode]');
                    if (card && card.hidden) {
                        var radios = scope.querySelectorAll('input[type="radio"]');
                        for (var i = 0; i < radios.length; i++) {
                            var c = radios[i].closest('[data-mode]');
                            if (c && !c.hidden) {
                                radios[i].checked = true;
                                break;
                            }
                        }
                    }
                }
                syncSelected();
                scope.dispatchEvent(new CustomEvent('ctny:modechange', { detail: { mode: mode } }));
            }

            Array.prototype.forEach.call(buttons, function (btn) {
                btn.addEventListener('click', function () {
                    setMode(btn.getAttribute('data-mode-filter'));
                });
            });

            scope.addEventListener('change', function (event) {
                if (event.target && event.target.matches && event.target.matches('input[type="radio"]')) {
                    syncSelected();
                }
            });

            // Start on the mode set by ?theme= / ?template=, or on the first tab.
            var initial = scope.getAttribute('data-initial-mode');
            if (initial !== 'christmas' && initial !== 'newyear' && initial !== 'birthday') {
                initial = null;
            }
            if (!initial) {
                var preset = scope.querySelector('input[type="radio"]:checked');
                if (preset) {
                    var presetCard = preset.closest('[data-mode]');
                    var presetMode = presetCard ? presetCard.getAttribute('data-mode') : null;
                    if (presetMode === 'christmas' || presetMode === 'newyear' || presetMode === 'birthday') {
                        initial = presetMode;
                    }
                }
            }
            setMode(initial || buttons[0].getAttribute('data-mode-filter'));
        });
    }

    /* ------------------------------------------------------------------ */
    /* Message counter                                                    */
    /* ------------------------------------------------------------------ */

    function initCounters() {
        var inputs = document.querySelectorAll('[data-counter-input]');
        Array.prototype.forEach.call(inputs, function (input) {
            var out = document.querySelector(input.getAttribute('data-counter-input'));
            if (!out) {
                return;
            }
            function update() {
                out.textContent = input.value.length + ' / ' + (input.getAttribute('maxlength') || '');
            }
            input.addEventListener('input', update);
            update();
        });
    }

    /* ------------------------------------------------------------------ */
    /* Copy link (delegated, so buttons added later also work)            */
    /* ------------------------------------------------------------------ */

    function fallbackCopy(text, done) {
        var area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        try {
            document.execCommand('copy');
            done();
        } catch (err) {
            /* ignore */
        }
        document.body.removeChild(area);
    }

    function initCopy() {
        document.addEventListener('click', function (event) {
            var btn = event.target && event.target.closest ? event.target.closest('[data-copy]') : null;
            if (!btn) {
                return;
            }
            var target = document.querySelector(btn.getAttribute('data-copy'));
            var text = target ? (target.value || target.textContent || '') : '';
            if (!text) {
                return;
            }
            var original = btn.getAttribute('data-label') || btn.textContent;
            btn.setAttribute('data-label', original);
            function done() {
                btn.textContent = t('card.copied', null, '✅ Copied!');
                window.setTimeout(function () {
                    btn.textContent = original;
                }, 2000);
            }
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(done, function () {
                    fallbackCopy(text, done);
                });
            } else {
                fallbackCopy(text, done);
            }
        });
    }

    /* ------------------------------------------------------------------ */
    /* Native share (hidden when the browser has no share sheet)          */
    /* ------------------------------------------------------------------ */

    function initNativeShare() {
        if (!navigator.share) {
            Array.prototype.forEach.call(document.querySelectorAll('[data-share-native]'), function (btn) {
                btn.hidden = true;
            });
        }
        document.addEventListener('click', function (event) {
            var btn = event.target && event.target.closest ? event.target.closest('[data-share-native]') : null;
            if (!btn || !navigator.share) {
                return;
            }
            try {
                var shared = navigator.share({
                    title: btn.getAttribute('data-title') || document.title,
                    text: btn.getAttribute('data-text') || '',
                    url: btn.getAttribute('data-url') || window.location.href
                });
                if (shared && typeof shared.catch === 'function') {
                    shared.catch(function (err) {
                        // AbortError means the visitor closed the share sheet. Ignore it.
                        if (err && err.name === 'AbortError') {
                            return;
                        }
                    });
                }
            } catch (err) {
                // Ignore AbortError and any share error. The other buttons still work.
            }
        });
    }

    /* ------------------------------------------------------------------ */
    /* Text this card: sms: link. The phone number is never stored.       */
    /* ------------------------------------------------------------------ */

    /** Keep digits and one leading + only. */
    function cleanPhone(raw) {
        var value = String(raw == null ? '' : raw).trim();
        var plus = value.charAt(0) === '+' ? '+' : '';
        return plus + value.replace(/[^\d]/g, '');
    }

    function isIOSDevice() {
        var ua = navigator.userAgent || '';
        if (/iPad|iPhone|iPod/i.test(ua)) {
            return true;
        }
        // iPadOS 13 and later report a desktop Mac user agent.
        return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
    }

    function isMobileDevice() {
        var ua = navigator.userAgent || '';
        return isIOSDevice() || /Android/i.test(ua) || /Mobi|Mobile/i.test(ua);
    }

    /** iOS uses sms:NUMBER&body=TEXT. Android and other devices use sms:NUMBER?body=TEXT. */
    function buildSmsHref(number, message) {
        var body = encodeURIComponent(message);
        if (isIOSDevice()) {
            return 'sms:' + number + '&body=' + body;
        }
        return 'sms:' + number + '?body=' + body;
    }

    function smsCardText(theme, sender, url) {
        if (theme === 'birthday') {
            return t('card.sms.birthday', { sender: sender, url: url },
                '🎂 ' + sender + ' sent you a birthday card: ' + url);
        }
        if (theme === 'newyear') {
            return t('card.sms.newyear', { sender: sender, url: url },
                '🎄 ' + sender + ' sent you a New Year card: ' + url);
        }
        if (theme === 'combined') {
            return t('card.sms.combined', { sender: sender, url: url },
                '🎄 ' + sender + ' sent you a Christmas and New Year card: ' + url);
        }
        return t('card.sms.christmas', { sender: sender, url: url },
            '🎄 ' + sender + ' sent you a Christmas card: ' + url);
    }

    function initSmsShare() {
        document.addEventListener('click', function (event) {
            var btn = event.target && event.target.closest ? event.target.closest('[data-sms-text]') : null;
            if (!btn) {
                return;
            }
            var panel = btn.closest('.share-panel') || document;
            var field = panel.querySelector('[data-sms-phone]');
            var number = field ? cleanPhone(field.value) : '';
            var url = btn.getAttribute('data-sms-url') || window.location.href;
            var message = smsCardText(btn.getAttribute('data-sms-theme') || 'christmas',
                btn.getAttribute('data-sms-sender') || '', url);
            window.location.href = buildSmsHref(number, message);
        });
    }

    /** Draw a QR code for the card link on a canvas (desktop fallback). */
    function drawQr(canvas, text) {
        if (!canvas || typeof window.qrcode !== 'function') {
            return false;
        }
        var qr;
        try {
            qr = window.qrcode(0, 'L');
            qr.addData(text);
            qr.make();
        } catch (err) {
            return false;
        }
        var ctx = canvas.getContext('2d');
        if (!ctx) {
            return false;
        }
        var count = qr.getModuleCount();
        var quiet = 4;
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var size = 200;
        canvas.width = size * dpr;
        canvas.height = size * dpr;
        var total = count + quiet * 2;
        var cell = canvas.width / total;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#000000';
        for (var r = 0; r < count; r++) {
            for (var c = 0; c < count; c++) {
                if (qr.isDark(r, c)) {
                    ctx.fillRect(Math.floor((c + quiet) * cell), Math.floor((r + quiet) * cell),
                        Math.ceil(cell), Math.ceil(cell));
                }
            }
        }
        return true;
    }

    /* ------------------------------------------------------------------ */
    /* Card link payload: UTF-8 safe base64url                            */
    /* ------------------------------------------------------------------ */

    function b64urlEncode(text) {
        try {
            var bytes = new TextEncoder().encode(text);
            var bin = '';
            for (var i = 0; i < bytes.length; i++) {
                bin += String.fromCharCode(bytes[i]);
            }
            return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        } catch (err) {
            return '';
        }
    }

    function b64urlDecode(encoded) {
        if (!/^[A-Za-z0-9_-]+$/.test(encoded) || encoded.length > 12000) {
            return null;
        }
        try {
            var b64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
            while (b64.length % 4) {
                b64 += '=';
            }
            var bin = atob(b64);
            var bytes = new Uint8Array(bin.length);
            for (var i = 0; i < bin.length; i++) {
                bytes[i] = bin.charCodeAt(i);
            }
            return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
        } catch (err) {
            return null;
        }
    }

    function isPlainObject(value) {
        return value !== null && typeof value === 'object' && !Array.isArray(value);
    }

    /** Validate a decoded card payload. Returns {ok, expired, card} or {ok:false}. */
    function readCardPayload(raw) {
        if (typeof raw !== 'string' || raw === '') {
            return { ok: false };
        }
        var text = b64urlDecode(raw);
        if (text === null) {
            return { ok: false };
        }
        var obj;
        try {
            obj = JSON.parse(text);
        } catch (err) {
            return { ok: false };
        }
        if (!isPlainObject(obj)) {
            return { ok: false };
        }

        var tpl = typeof obj.template === 'string' ? data.templateBySlug(obj.template) : null;
        if (!tpl) {
            return { ok: false };
        }
        if (typeof obj.recipient !== 'string' || typeof obj.sender !== 'string' || typeof obj.message !== 'string') {
            return { ok: false };
        }
        var recipient = cleanText(obj.recipient);
        var sender = cleanText(obj.sender);
        var message = cleanText(obj.message, true);
        if (recipient === '' || sender === '' || message === '') {
            return { ok: false };
        }
        if (textLen(recipient) > 40 || textLen(sender) > 40 || textLen(message) > 600) {
            return { ok: false };
        }

        // The theme comes from the template; a mismatching theme value is rejected.
        if (obj.theme !== undefined && obj.theme !== tpl.mode) {
            return { ok: false };
        }

        var expiresAt = typeof obj.expiresAt === 'number' ? obj.expiresAt : Date.parse(obj.expiresAt);
        if (typeof expiresAt !== 'number' || !isFinite(expiresAt)) {
            return { ok: false };
        }

        // Optional birthday extras. Anything invalid is ignored.
        var age = null;
        var birthday = '';
        if (tpl.mode === 'birthday') {
            if (typeof obj.age === 'number' && obj.age % 1 === 0 && obj.age >= 1 && obj.age <= 120) {
                age = obj.age;
            }
            if (data.isBirthday(obj.birthday)) {
                birthday = obj.birthday;
            }
        }

        return {
            ok: true,
            expired: expiresAt <= Date.now(),
            card: {
                template: tpl,
                theme: tpl.mode,
                recipient: recipient,
                sender: sender,
                message: message,
                expiresAt: expiresAt,
                age: age,
                birthday: birthday
            }
        };
    }

    function formatDate(ms) {
        var d = new Date(ms);
        var lang = (window.CTNY_I18N && window.CTNY_I18N.getLang) ? window.CTNY_I18N.getLang() : 'en';
        try {
            if (window.Intl && window.Intl.DateTimeFormat) {
                return new window.Intl.DateTimeFormat(lang, { year: 'numeric', month: 'long', day: 'numeric' }).format(d);
            }
        } catch (err) { /* old browser */ }
        var months = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
            'August', 'September', 'October', 'November', 'December'];
        return months[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
    }

    /* ------------------------------------------------------------------ */
    /* Card maker (/create-greeting/)                                     */
    /* ------------------------------------------------------------------ */

    function setFieldErrors(form, fieldErrors) {
        Array.prototype.forEach.call(form.querySelectorAll('[data-error]'), function (el) {
            var key = el.getAttribute('data-error');
            var msg = fieldErrors[key] || '';
            el.textContent = msg;
            el.hidden = msg === '';
        });
        Array.prototype.forEach.call(form.querySelectorAll('[name]'), function (el) {
            var msg = fieldErrors[el.getAttribute('name')] || '';
            if (msg !== '') {
                el.setAttribute('aria-invalid', 'true');
            } else {
                el.removeAttribute('aria-invalid');
            }
        });
        var alertEl = document.getElementById('form-errors');
        var listEl = document.getElementById('form-error-list');
        if (alertEl && listEl) {
            listEl.textContent = '';
            Object.keys(fieldErrors).forEach(function (key) {
                var li = document.createElement('li');
                li.textContent = fieldErrors[key];
                listEl.appendChild(li);
            });
            alertEl.hidden = Object.keys(fieldErrors).length === 0;
        }
    }

    function initCreateForm() {
        var form = document.getElementById('create-form');
        if (!form || !data) {
            return;
        }
        var picker = document.getElementById('template-picker');
        var messageField = form.querySelector('[name="message"]');
        var params = new URLSearchParams(window.location.search);

        // Prefill from links such as /create-greeting/?theme=newyear&template=midnight-countdown&message=...
        var qTheme = params.get('theme');
        var qTemplate = params.get('template');
        var qMessage = params.get('message');
        var initialMode = picker ? picker.getAttribute('data-initial-mode') : null;

        if (picker && qTemplate) {
            var tpl = data.templateBySlug(qTemplate);
            if (tpl) {
                Array.prototype.forEach.call(picker.querySelectorAll('input[name="template"]'), function (radio) {
                    radio.checked = radio.value === tpl.slug;
                });
                initialMode = tpl.mode === 'combined' ? 'christmas' : tpl.mode;
            }
        }
        if (qTheme === 'christmas' || qTheme === 'newyear' || qTheme === 'birthday') {
            initialMode = qTheme;
        }
        if (picker && initialMode) {
            picker.setAttribute('data-initial-mode', initialMode);
            // A ?theme= without ?template= selects the first template of that theme.
            var current = picker.querySelector('input[name="template"]:checked');
            if (current && current.getAttribute('data-mode') !== initialMode && current.getAttribute('data-mode') !== 'combined') {
                var first = picker.querySelector('input[name="template"][data-mode="' + initialMode + '"]');
                if (first) {
                    first.checked = true;
                }
            }
        }

        // Birthday and holiday modes use their own wording and fields.
        function setWording(mode) {
            var birthday = mode === 'birthday';
            var extras = document.getElementById('birthday-fields');
            if (extras) {
                extras.hidden = !birthday;
            }
            var label = form.querySelector('[data-message-label]');
            if (label) {
                var key = birthday ? 'create.step4Birthday' : 'create.step4';
                label.setAttribute('data-i18n', key);
                label.textContent = t(key, null, birthday ? '4. Your birthday message' : '4. Your holiday message');
            }
            var phKey = birthday ? 'create.messagePlaceholderBirthday' : 'create.messagePlaceholder';
            messageField.setAttribute('data-i18n-placeholder', phKey);
            messageField.setAttribute('placeholder', t(phKey, null,
                birthday ? 'Write something warm and personal... 🎂' : 'Write something warm and personal... 🎄'));
        }
        if (picker) {
            picker.addEventListener('ctny:modechange', function (event) {
                setWording(event.detail.mode);
            });
        }
        if (messageField && qMessage) {
            messageField.value = textLimit(cleanText(qMessage, true), 600);
            messageField.dispatchEvent(new Event('input', { bubbles: true }));
        }

        form.addEventListener('submit', function (event) {
            event.preventDefault();
            var fieldErrors = {};

            var honeypot = form.querySelector('[name="website"]');
            if (honeypot && honeypot.value !== '') {
                fieldErrors.form = t('error.formGeneric', null, 'Something went wrong. Please try again.');
                setFieldErrors(form, fieldErrors);
                return;
            }

            var checked = form.querySelector('input[name="template"]:checked');
            var tpl = checked ? data.templateBySlug(checked.value) : null;
            var recipient = cleanText(form.querySelector('[name="recipient_name"]').value);
            var sender = cleanText(form.querySelector('[name="sender_name"]').value);
            var message = cleanText(messageField.value, true);

            if (!tpl) {
                fieldErrors.template = t('error.template', null, 'Please pick a template.');
            }
            if (recipient === '') {
                fieldErrors.recipient_name = t('error.recipientRequired', null, 'Please add the name of the person you are sending the card to.');
            } else if (textLen(recipient) > 40) {
                fieldErrors.recipient_name = t('error.recipientLong', null, 'Please keep the name to 40 characters or fewer.');
            }
            if (sender === '') {
                fieldErrors.sender_name = t('error.senderRequired', null, 'Please add your name.');
            } else if (textLen(sender) > 40) {
                fieldErrors.sender_name = t('error.senderLong', null, 'Please keep your name to 40 characters or fewer.');
            }
            if (message === '') {
                fieldErrors.message = tpl && tpl.mode === 'birthday'
                    ? t('error.messageRequiredBirthday', null, 'Please write a short birthday message.')
                    : t('error.messageRequired', null, 'Please write a short holiday message.');
            } else if (textLen(message) < 5) {
                fieldErrors.message = t('error.messageShort', null, 'Please write at least 5 characters.');
            } else if (textLen(message) > 600) {
                fieldErrors.message = t('error.messageLong', null, 'Please keep your message to 600 characters or fewer.');
            }

            var age = null;
            var birthday = '';
            if (tpl && tpl.mode === 'birthday') {
                var ageField = form.querySelector('[name="age"]');
                var dateField = form.querySelector('[name="birthday"]');
                if (ageField.value !== '' || (ageField.validity && ageField.validity.badInput)) {
                    age = Number(ageField.value);
                    if (ageField.value === '' || age % 1 !== 0 || age < 1 || age > 120) {
                        fieldErrors.age = t('error.age', null, 'Please enter an age from 1 to 120, or leave it empty.');
                    }
                }
                if (dateField.value !== '') {
                    birthday = dateField.value.slice(-5);
                }
            }

            var payload = null;
            if (Object.keys(fieldErrors).length === 0 && tpl) {
                payload = {
                    template: tpl.slug,
                    theme: tpl.mode,
                    recipient: recipient,
                    sender: sender,
                    message: message,
                    expiresAt: Date.now() + data.EXPIRY_DAYS * 86400000
                };
                if (age !== null) {
                    payload.age = age;
                }
                if (birthday !== '') {
                    payload.birthday = birthday;
                }
                var encoded = b64urlEncode(JSON.stringify(payload));
                if (!encoded) {
                    fieldErrors.form = t('error.linkFailed', null, 'We could not create your card link. Please try again.');
                } else {
                    try {
                        sessionStorage.setItem(JUST_CREATED_KEY, '1');
                    } catch (err) { /* private mode */ }
                    window.location.href = BASE + 'card/#d=' + encoded;
                    return;
                }
            }

            setFieldErrors(form, fieldErrors);
            var firstKey = Object.keys(fieldErrors)[0];
            if (firstKey && firstKey !== 'form') {
                var firstField = form.querySelector('[name="' + firstKey + '"]');
                if (firstField && firstField.focus) {
                    firstField.focus();
                }
            }
            var alertEl = document.getElementById('form-errors');
            if (alertEl && alertEl.scrollIntoView) {
                alertEl.scrollIntoView({ block: 'center', behavior: 'smooth' });
            }
        });
    }

    /* ------------------------------------------------------------------ */
    /* Card page (/card/#d=PAYLOAD)                                       */
    /* ------------------------------------------------------------------ */

    function setMeta(selector, value) {
        var el = document.querySelector(selector);
        if (el) {
            el.setAttribute('content', value);
        }
    }

    /** Compact sponsored box inside the share panel. Hidden when partner links are off. */
    function buildShareSponsored() {
        if (!data || !data.SITE || !data.SITE.partnerEnabled || !data.SITE.partnerUrl) {
            return null;
        }
        var url = data.SITE.partnerUrl;
        var aside = document.createElement('aside');
        aside.className = 'sponsored-box sponsored-compact sponsored-share-box';
        aside.setAttribute('aria-label', t('sponsored.ariaOffer', null, 'Sponsored free gift offer'));

        var tag = document.createElement('span');
        tag.className = 'sponsored-tag';
        tag.setAttribute('data-i18n', 'sponsored.label');
        tag.textContent = t('sponsored.label', null, 'Sponsored');
        aside.appendChild(tag);

        var row = document.createElement('div');
        row.className = 'sponsored-row';

        var media = document.createElement('a');
        media.className = 'sponsored-media sponsored-thumb-link';
        media.href = url;
        media.target = '_blank';
        media.rel = 'sponsored noopener noreferrer';
        var img = document.createElement('img');
        img.src = BASE + 'assets/img/sponsored-square.svg';
        img.alt = t('sponsored.imageAlt', null, 'Free gift');
        img.setAttribute('data-i18n-alt', 'sponsored.imageAlt');
        img.width = 96;
        img.height = 96;
        img.loading = 'lazy';
        img.decoding = 'async';
        media.appendChild(img);
        row.appendChild(media);

        var copy = document.createElement('div');
        copy.className = 'sponsored-copy';
        var text = document.createElement('p');
        text.setAttribute('data-i18n', 'sponsored.boxText');
        text.textContent = t('sponsored.boxText', null, '🎁 Free gift - open here');
        copy.appendChild(text);
        var btn = document.createElement('a');
        btn.className = 'btn btn-gold btn-sm';
        btn.href = url;
        btn.target = '_blank';
        btn.rel = 'sponsored noopener noreferrer';
        btn.setAttribute('data-i18n', 'sponsored.viewOffer');
        btn.textContent = t('sponsored.viewOffer', null, 'Open here');
        copy.appendChild(btn);
        row.appendChild(copy);
        aside.appendChild(row);
        return aside;
    }

    function buildSharePanel(options) {
        var section = document.createElement('section');
        section.className = 'share-panel';
        section.setAttribute('aria-label', t(options.justCreated ? 'card.shareNewAria' : 'card.shareAria', null,
            options.justCreated ? 'Share your card' : 'Share this card'));

        var title = document.createElement('p');
        title.className = 'share-title';
        title.textContent = t(options.justCreated ? 'card.readyTitle' : 'card.shareTitle', null,
            options.justCreated ? '🎉 Your card is ready! Share this link:' : 'Share this card 💌');
        section.appendChild(title);

        var row = document.createElement('div');
        row.className = 'share-link-row';
        var label = document.createElement('label');
        label.className = 'sr-only';
        label.setAttribute('for', 'card-url');
        label.textContent = t('card.linkLabel', null, 'Your card link');
        row.appendChild(label);

        var input = document.createElement('input');
        input.type = 'text';
        input.id = 'card-url';
        input.className = 'share-url';
        input.readOnly = true;
        input.value = options.url;
        row.appendChild(input);

        var copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'btn btn-gold btn-sm';
        copyBtn.setAttribute('data-copy', '#card-url');
        copyBtn.textContent = t('card.copy', null, 'Copy link');
        row.appendChild(copyBtn);
        section.appendChild(row);

        var pasteHint = document.createElement('p');
        pasteHint.className = 'share-paste-hint';
        pasteHint.textContent = t('card.pasteHint', null, 'Paste it into any text message');
        section.appendChild(pasteHint);

        var mobile = isMobileDevice();

        // Shown on computers too: it opens the messaging app if one is set up.
        {
            var phoneWrap = document.createElement('div');
            phoneWrap.className = 'share-phone';
            var phoneLabel = document.createElement('label');
            phoneLabel.setAttribute('for', 'sms-phone');
            phoneLabel.textContent = t('card.phoneLabel', null, "Recipient's phone number (optional)");
            phoneWrap.appendChild(phoneLabel);
            var phoneInput = document.createElement('input');
            phoneInput.type = 'tel';
            phoneInput.id = 'sms-phone';
            phoneInput.className = 'share-phone-input';
            phoneInput.setAttribute('inputmode', 'tel');
            phoneInput.setAttribute('autocomplete', 'tel');
            phoneInput.setAttribute('placeholder', '+1 555 123 4567');
            phoneInput.setAttribute('data-sms-phone', '');
            phoneWrap.appendChild(phoneInput);
            var phoneNote = document.createElement('p');
            phoneNote.className = 'share-note';
            phoneNote.textContent = t('card.phoneNote', null,
                'Your number is not saved. It is only used to open your messaging app.');
            phoneWrap.appendChild(phoneNote);
            section.appendChild(phoneWrap);
        }

        var shareLabel = document.createElement('p');
        shareLabel.className = 'share-label';
        shareLabel.textContent = t('card.oneTap', null, 'Or send it with one tap:');
        section.appendChild(shareLabel);

        var buttons = document.createElement('div');
        buttons.className = 'share-buttons';

        var encodedUrl = encodeURIComponent(options.url);
        var encodedText = encodeURIComponent(options.text);
        var encodedSubject = encodeURIComponent(options.title);
        var encodedBody = encodeURIComponent(options.text + '\n\n' + options.url);

        // Shown on computers too: it opens the messaging app if one is set up.
        {
            var textBtn = document.createElement('button');
            textBtn.type = 'button';
            textBtn.className = 'share-btn share-btn-text';
            textBtn.setAttribute('data-sms-text', '');
            textBtn.setAttribute('data-sms-theme', options.theme || 'christmas');
            textBtn.setAttribute('data-sms-sender', options.sender || '');
            textBtn.setAttribute('data-sms-url', options.url);
            textBtn.textContent = t('card.textCard', null, '💬 Text this card');
            buttons.appendChild(textBtn);
        }

        if (navigator.share) {
            var nativeBtn = document.createElement('button');
            nativeBtn.type = 'button';
            nativeBtn.className = 'share-btn';
            nativeBtn.setAttribute('data-share-native', '');
            nativeBtn.setAttribute('data-title', options.title);
            nativeBtn.setAttribute('data-text', options.text);
            nativeBtn.setAttribute('data-url', options.url);
            nativeBtn.textContent = t('card.shareNative', null, '📲 Share');
            buttons.appendChild(nativeBtn);
        }

        function addLink(href, text, newTab) {
            var a = document.createElement('a');
            a.className = 'share-btn';
            a.href = href;
            a.textContent = text;
            if (newTab) {
                a.target = '_blank';
                a.rel = 'noopener noreferrer';
            }
            buttons.appendChild(a);
        }

        addLink('https://wa.me/?text=' + encodedText + '%20' + encodedUrl, '💬 WhatsApp', true);
        addLink('https://www.facebook.com/sharer/sharer.php?u=' + encodedUrl, '👍 Facebook', true);
        addLink('https://twitter.com/intent/tweet?text=' + encodedText + '&url=' + encodedUrl, t('card.sharePost', null, '𝕏 Post'), true);
        addLink('mailto:?subject=' + encodedSubject + '&body=' + encodedBody, t('card.shareEmail', null, '✉️ Email'), false);

        section.appendChild(buttons);

        if (options.url.length > 1800) {
            var longWarn = document.createElement('p');
            longWarn.className = 'share-warn';
            longWarn.setAttribute('role', 'status');
            longWarn.textContent = t('card.longLinkWarn', null,
                'This link is very long. A shorter message on the card makes a shorter, safer link.');
            section.appendChild(longWarn);
        }

        if (!mobile) {
            var qrWrap = document.createElement('div');
            qrWrap.className = 'share-qr-box';
            var qrTitle = document.createElement('p');
            qrTitle.className = 'share-qr-title';
            qrTitle.textContent = t('card.sendToPhone', null, '📱 Send to your phone');
            qrWrap.appendChild(qrTitle);
            var qrCanvas = document.createElement('canvas');
            qrCanvas.className = 'share-qr';
            qrCanvas.setAttribute('role', 'img');
            qrCanvas.setAttribute('aria-label', t('card.qrHint', null,
                'Scan this code with your phone camera, then text the card from your phone.'));
            qrWrap.appendChild(qrCanvas);
            if (drawQr(qrCanvas, options.url)) {
                var qrHint = document.createElement('p');
                qrHint.className = 'share-note';
                qrHint.textContent = t('card.qrHint', null,
                    'Scan this code with your phone camera, then text the card from your phone.');
                qrWrap.appendChild(qrHint);
            } else {
                qrWrap.removeChild(qrCanvas);
                var qrTooLong = document.createElement('p');
                qrTooLong.className = 'share-note';
                qrTooLong.textContent = t('card.qrTooLong', null,
                    'This link is too long for a QR code. Use Copy link and paste it into a text message on your phone.');
                qrWrap.appendChild(qrTooLong);
            }
            section.appendChild(qrWrap);
        }

        var longTip = document.createElement('p');
        longTip.className = 'share-tip';
        longTip.textContent = t('card.longLinkTip', null,
            'If the link looks cut off, copy the full link and paste it into your messaging app.');
        section.appendChild(longTip);

        var hint = document.createElement('p');
        hint.className = 'share-hint';
        hint.textContent = options.hint;
        section.appendChild(hint);

        var note = document.createElement('p');
        note.className = 'share-note';
        note.textContent = t('card.shareNote', null, 'The whole card is inside this link, so the link stays long. Share this exact link so the card opens the same way for everyone.');
        section.appendChild(note);

        var sponsor = buildShareSponsored();
        if (sponsor) {
            section.appendChild(sponsor);
        }

        return section;
    }

    function showCardNotFound() {
        var stage = document.getElementById('card-stage');
        if (!stage) {
            return;
        }
        Array.prototype.forEach.call(stage.querySelectorAll('.card-part'), function (el) {
            el.hidden = true;
        });
        Array.prototype.forEach.call(stage.querySelectorAll('canvas[data-fx]'), function (el) {
            el.parentNode.removeChild(el);
        });
        var notFound = document.getElementById('card-not-found');
        if (notFound) {
            notFound.hidden = false;
        }
    }

    var lastCard = null;

    function cardShareHint(card) {
        return t('card.shareHint', { date: formatDate(card.expiresAt) },
            'This card stays live until ' + formatDate(card.expiresAt) + '. 🔗');
    }

    /** Update the card page text and share panel for the current language. */
    function applyCardTexts(card, justCreated) {
        var stage = document.getElementById('card-stage');
        if (!stage) {
            return;
        }
        var tpl = card.template;
        var theme = card.theme;
        var greeting = t('greeting.' + theme, null, data.cardGreeting(theme));
        var tplName = t('template.' + tpl.slug + '.name', null, tpl.name);
        var isBday = theme === 'birthday';
        var pageTitle = t(isBday ? 'card.pageTitleBirthday' : 'card.pageTitle', { recipient: card.recipient, sender: card.sender },
            isBday ? 'A birthday card for ' + card.recipient + ' from ' + card.sender + ' 🎂'
                : 'A holiday card for ' + card.recipient + ' from ' + card.sender + ' 🎄') + ' | ' + data.SITE.name;
        var season = t('card.season.' + theme, null,
            theme === 'birthday' ? 'birthday' : (theme === 'newyear' ? 'New Year' : (theme === 'combined' ? 'Christmas and New Year' : 'Christmas')));
        var pageDescription = t('card.pageDesc', { season: season, sender: card.sender },
            'Open your personalized ' + season + ' card from ' + card.sender + '. Create and send your own free animated card in under a minute.');
        document.title = pageTitle;
        setMeta('meta[name="description"]', pageDescription);
        setMeta('meta[property="og:title"]', pageTitle);
        setMeta('meta[property="og:description"]', pageDescription);
        setMeta('meta[name="twitter:title"]', pageTitle);
        setMeta('meta[name="twitter:description"]', pageDescription);

        var eyebrow = document.getElementById('card-eyebrow');
        if (eyebrow) {
            eyebrow.textContent = tplName + ' ' + tpl.emoji;
        }
        var backHome = stage.querySelector('[data-i18n="card.backHome"]');
        if (backHome && isBday) {
            backHome.textContent = t('card.backHome', null, 'Back to home 🎄').replace('🎄', '🏠');
        }
        var ageEl = document.getElementById('card-age');
        if (ageEl) {
            ageEl.hidden = card.age === null;
            ageEl.textContent = card.age === null ? '' : t('card.age', { age: card.age }, '🎈 Turning {age} 🎈');
        }
        var greetingEl = document.getElementById('card-greeting');
        if (greetingEl) {
            greetingEl.textContent = greeting;
        }

        var shareText;
        if (justCreated) {
            shareText = isBday ? t('card.shareTextCreatedBirthday', null, 'I made you a birthday card! 🎂🎈')
                : t('card.shareTextCreated', null, 'I made you a holiday card! 🎄🎆');
        } else {
            shareText = isBday ? t('card.shareTextFromBirthday', { sender: card.sender }, 'A birthday card from ' + card.sender + ' for you 🎂')
                : t('card.shareTextFrom', { sender: card.sender }, 'A holiday card from ' + card.sender + ' for you 💌');
        }
        var panel = buildSharePanel({
            url: window.location.href,
            title: greeting + ', ' + card.recipient + '!',
            text: shareText,
            sender: card.sender,
            theme: theme,
            justCreated: justCreated,
            hint: cardShareHint(card)
        });
        var oldPanel = stage.querySelector('.share-panel');
        if (oldPanel) {
            oldPanel.parentNode.replaceChild(panel, oldPanel);
        } else if (justCreated) {
            stage.insertBefore(panel, stage.querySelector('.greeting-card'));
        } else {
            stage.appendChild(panel);
        }
    }

    function renderCard(card, justCreated) {
        var stage = document.getElementById('card-stage');
        var tpl = card.template;
        var theme = card.theme;
        var greeting = t('greeting.' + theme, null, data.cardGreeting(theme));
        var tplName = t('template.' + tpl.slug + '.name', null, tpl.name);

        document.body.className = 'page-card tpl-' + tpl.slug;
        document.body.setAttribute('data-theme', theme);
        setMeta('meta[name="theme-color"]', theme === 'christmas' ? '#0d2818' : (theme === 'birthday' ? '#2a0f4a' : '#070b1f'));

        // Canvas layers sit behind the card (snow for Christmas, fireworks for New Year).
        var hasSnow = theme === 'christmas' || theme === 'combined';
        var hasFireworks = theme === 'newyear' || theme === 'combined';
        var anchor = stage.firstChild;
        if (hasSnow) {
            var snow = document.createElement('canvas');
            snow.className = 'fx-canvas';
            snow.setAttribute('data-fx', 'snow');
            snow.setAttribute('aria-hidden', 'true');
            stage.insertBefore(snow, anchor);
        }
        if (theme === 'birthday') {
            var party = document.createElement('canvas');
            party.className = 'fx-canvas';
            party.setAttribute('data-fx', tpl.slug === 'balloon-party' || tpl.slug === 'birthday-cake' ? 'balloons' : 'confetti');
            if (tpl.slug === 'elegant-gold') {
                party.setAttribute('data-colors', '#f5d67b,#d4af37,#fff3c4,#b8922e');
            }
            party.setAttribute('aria-hidden', 'true');
            stage.insertBefore(party, anchor);
        }
        document.getElementById('card-cake').hidden = tpl.slug !== 'birthday-cake';
        if (hasFireworks) {
            var fireworks = document.createElement('canvas');
            fireworks.className = 'fx-canvas';
            fireworks.setAttribute('data-fx', 'fireworks');
            fireworks.setAttribute('data-colors', data.themeFireworkColors(theme));
            fireworks.setAttribute('aria-hidden', 'true');
            stage.insertBefore(fireworks, anchor);
        }

        // Card text: always textContent, never innerHTML.
        document.getElementById('card-decor').textContent = tpl.decor.join(' ');
        document.getElementById('card-eyebrow').textContent = tplName + ' ' + tpl.emoji;
        document.getElementById('card-greeting').textContent = greeting;
        document.getElementById('card-recipient').textContent = card.recipient;
        document.getElementById('card-message').textContent = card.message;
        document.getElementById('card-signoff').textContent = '— ' + card.sender;

        var countdown = stage.querySelector('.countdown');
        if (countdown) {
            countdown.setAttribute('data-mode', theme);
            if (card.birthday) {
                countdown.setAttribute('data-date', card.birthday);
            }
            // A birthday card without a date has nothing to count down to.
            countdown.hidden = theme === 'birthday' && !card.birthday;
        }

        // Reveal the card parts but keep the gift gate hidden; startGiftGame()
        // decides whether the recipient sees the gift.
        Array.prototype.forEach.call(stage.querySelectorAll('.card-part:not(.gift-gate)'), function (el) {
            el.hidden = false;
        });
        var notFound = document.getElementById('card-not-found');
        if (notFound) {
            notFound.hidden = true;
        }

        lastCard = { card: card, justCreated: justCreated };
        applyCardTexts(card, justCreated);
    }

    /* ------------------------------------------------------------------ */
    /* Gift gate: 3 taps to open the gift, then the card is revealed      */
    /* ------------------------------------------------------------------ */

    function prefersReducedMotion() {
        return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }

    /**
     * Covers the card with a wrapped gift for recipients. The sender's own
     * visit right after creating the card skips this and keeps the share panel.
     */
    function startGiftGame(stage) {
        var gate = document.getElementById('gift-gate');
        var box = document.getElementById('gift-box');
        var skip = document.getElementById('gift-skip');
        var status = document.getElementById('gift-status');
        if (!gate || !box) {
            return;
        }
        var dots = gate.querySelectorAll('.gift-dot');
        var taps = 0;
        var opened = false;
        var timer = 0;
        var TAPS_NEEDED = 3;

        function announce(text) {
            if (status) {
                status.textContent = text;
            }
        }

        /** Screen-reader message for the current gift state, in the current language. */
        function currentAnnouncement() {
            if (opened) {
                return t('gift.announceOpened', null, 'Gift opened! Your card is ready.');
            }
            if (taps > 0) {
                var left = TAPS_NEEDED - taps;
                var leftText = t('gift.moreTap', { n: left }, left + (left === 1 ? ' more tap' : ' more taps'));
                return t('gift.announceProgress', { n: taps, total: TAPS_NEEDED, leftText: leftText },
                    'Tap ' + taps + ' of ' + TAPS_NEEDED + '. ' + leftText + ' to open your gift.');
            }
            return t('gift.announceWaiting', null, 'A gift is waiting. Tap the gift box to open your card.');
        }

        window.addEventListener('ctny:langchange', function () {
            if (!gate.hidden) {
                announce(currentAnnouncement());
            }
        });

        function paintDots() {
            Array.prototype.forEach.call(dots, function (dot, i) {
                dot.classList.toggle('is-on', opened || i < taps);
            });
        }

        function finishReveal() {
            gate.hidden = true;
            gate.classList.remove('is-open');
            stage.classList.remove('gift-locked');
            document.body.classList.remove('gift-locked');
            var title = document.getElementById('card-title');
            if (title) {
                if (!title.hasAttribute('tabindex')) {
                    title.setAttribute('tabindex', '-1');
                }
                title.focus();
            }
        }

        function openGift(instant) {
            if (opened) {
                return;
            }
            opened = true;
            var noMotion = instant || prefersReducedMotion();
            box.classList.remove('shake-1', 'shake-2', 'shake-3');
            paintDots();
            gate.classList.add('is-open');
            box.classList.add('gift-open');
            box.setAttribute('aria-disabled', 'true');
            announce(currentAnnouncement());
            timer = window.setTimeout(finishReveal, noMotion ? 0 : 620);
        }

        box.addEventListener('click', function () {
            if (opened) {
                return;
            }
            // Reduced motion: one tap opens the gift, with no shaking.
            if (prefersReducedMotion()) {
                taps = TAPS_NEEDED;
                openGift(true);
                return;
            }
            taps++;
            if (taps >= TAPS_NEEDED) {
                openGift();
                return;
            }
            box.classList.remove('shake-1', 'shake-2', 'shake-3');
            void box.offsetWidth; // restart the CSS animation
            box.classList.add('shake-' + taps);
            paintDots();
            announce(currentAnnouncement());
        });

        if (skip) {
            skip.addEventListener('click', function (event) {
                event.preventDefault();
                if (opened) {
                    window.clearTimeout(timer);
                    finishReveal();
                } else {
                    openGift(true);
                }
            });
        }

        // Hide the card only now that the script is running; the gift covers it.
        stage.classList.add('gift-locked');
        document.body.classList.add('gift-locked');
        gate.hidden = false;
        announce(currentAnnouncement());
    }

    function initCardPage() {
        var stage = document.getElementById('card-stage');
        var notFound = document.getElementById('card-not-found');
        if (!stage || !notFound || !data) {
            return;
        }

        var justCreated = false;
        try {
            justCreated = sessionStorage.getItem(JUST_CREATED_KEY) === '1';
            sessionStorage.removeItem(JUST_CREATED_KEY);
        } catch (err) { /* private mode */ }

        var match = /^#d=(.+)$/.exec(window.location.hash || '');
        var result = match ? readCardPayload(match[1]) : { ok: false };

        if (!result.ok || result.expired) {
            showCardNotFound();
            return;
        }
        renderCard(result.card, justCreated);
        if (!justCreated) {
            startGiftGame(stage);
        }
    }

    /** A pasted card link that only changes the #hash needs a fresh render. */
    function initCardHashChange() {
        if (!document.getElementById('card-stage')) {
            return;
        }
        window.addEventListener('hashchange', function () {
            /* Changing the hash on the card page (for example clicking an in-page
             * link like #site-footer) must not reload the page. */
            if (/^#d=/.test(window.location.hash || '')) {
                window.location.reload();
            }
        });
    }

    /* ------------------------------------------------------------------ */
    /* Contact form: mailto: link or Formspree endpoint (set in data.js)  */
    /* ------------------------------------------------------------------ */

    function setContactStatus(kind, text) {
        var status = document.getElementById('contact-status');
        if (!status) {
            return;
        }
        status.className = 'alert ' + (kind === 'success' ? 'alert-success' : (kind === 'error' ? 'alert-error' : 'alert-info'));
        status.textContent = '';
        var p = document.createElement('p');
        p.textContent = text;
        status.appendChild(p);
        status.hidden = false;
    }

    function initContactForm() {
        var form = document.getElementById('contact-form');
        if (!form || !data) {
            return;
        }
        form.addEventListener('submit', function (event) {
            event.preventDefault();
            var fieldErrors = {};
            var name = cleanText(form.querySelector('[name="name"]').value);
            var email = cleanText(form.querySelector('[name="email"]').value);
            var subject = cleanText(form.querySelector('[name="subject"]').value);
            var message = cleanText(form.querySelector('[name="message"]').value, true);

            if (name === '') {
                fieldErrors.name = t('error.senderRequired', null, 'Please add your name.');
            } else if (textLen(name) > 80) {
                fieldErrors.name = t('error.nameLong', null, 'Please keep your name to 80 characters or fewer.');
            }
            if (email === '') {
                fieldErrors.email = t('error.emailRequired', null, 'Please add your email address.');
            } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 190) {
                fieldErrors.email = t('error.emailInvalid', null, 'Please enter a valid email address.');
            }
            if (subject === '') {
                fieldErrors.subject = t('error.subjectRequired', null, 'Please add a subject.');
            } else if (textLen(subject) > 120) {
                fieldErrors.subject = t('error.subjectLong', null, 'Please keep the subject to 120 characters or fewer.');
            }
            if (message === '') {
                fieldErrors.message = t('error.contactMessageRequired', null, 'Please write a message.');
            } else if (textLen(message) < 5) {
                fieldErrors.message = t('error.messageShort', null, 'Please write at least 5 characters.');
            } else if (textLen(message) > 3000) {
                fieldErrors.message = t('error.contactMessageLong', null, 'Please keep your message to 3000 characters or fewer.');
            }

            Array.prototype.forEach.call(form.querySelectorAll('[data-error]'), function (el) {
                var msg = fieldErrors[el.getAttribute('data-error')] || '';
                el.textContent = msg;
                el.hidden = msg === '';
            });
            Array.prototype.forEach.call(form.querySelectorAll('[name]'), function (el) {
                if (fieldErrors[el.getAttribute('name')]) {
                    el.setAttribute('aria-invalid', 'true');
                } else {
                    el.removeAttribute('aria-invalid');
                }
            });

            var errorKeys = Object.keys(fieldErrors);
            if (errorKeys.length) {
                var errorList = errorKeys.map(function (k) { return fieldErrors[k]; }).join(' ');
                setContactStatus('error', t('error.checkForm', { list: errorList }, 'Please check the form: ' + errorList));
                var firstField = form.querySelector('[name="' + errorKeys[0] + '"]');
                if (firstField && firstField.focus) {
                    firstField.focus();
                }
                return;
            }

            var endpoint = (data.SITE.formspreeEndpoint || '').trim();
            if (endpoint !== '') {
                var submitBtn = form.querySelector('[type="submit"]');
                if (submitBtn) {
                    submitBtn.disabled = true;
                }
                window.fetch(endpoint, {
                    method: 'POST',
                    headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name: name, email: email, _replyto: email, subject: subject, message: message })
                }).then(function (response) {
                    if (!response.ok) {
                        throw new Error('Form endpoint error');
                    }
                    form.reset();
                    setContactStatus('success', t('contact.sent', null, '✅ Thank you! Your message is on its way. We will get back to you at the email address you gave us.'));
                }).catch(function () {
                    setContactStatus('error', t('contact.failed', { email: data.SITE.contactEmail }, 'We could not send your message right now. Please try again in a moment, or write to ' + data.SITE.contactEmail + ' directly.'));
                }).then(function () {
                    if (submitBtn) {
                        submitBtn.disabled = false;
                    }
                });
                return;
            }

            var mailto = 'mailto:' + data.SITE.contactEmail +
                '?subject=' + encodeURIComponent(subject) +
                '&body=' + encodeURIComponent(message + '\n\nFrom: ' + name + ' <' + email + '>');
            window.location.href = mailto;
            setContactStatus('info', t('contact.mailtoInfo', { email: data.SITE.contactEmail }, 'Your email app should open now with your message ready to send to ' + data.SITE.contactEmail + '. If nothing opens, write to ' + data.SITE.contactEmail + ' directly.'));
        });
    }

    /* ------------------------------------------------------------------ */
    /* Menu button (small screens)                                        */
    /* ------------------------------------------------------------------ */

    function initNavToggle() {
        var toggle = document.querySelector('.nav-toggle');
        var nav = document.getElementById('site-nav');
        if (!toggle || !nav) {
            return;
        }

        function setOpen(open) {
            if (open) {
                nav.classList.add('is-open');
            } else {
                nav.classList.remove('is-open');
            }
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        }

        toggle.addEventListener('click', function () {
            setOpen(!nav.classList.contains('is-open'));
        });

        // A tap on a menu link closes the panel.
        nav.addEventListener('click', function (event) {
            if (event.target.closest && event.target.closest('a')) {
                setOpen(false);
            }
        });

        // Close the menu after a tap on a link, or on a tap outside the header.
        document.addEventListener('click', function (event) {
            if (!nav.classList.contains('is-open')) {
                return;
            }
            if (toggle.contains(event.target) || nav.contains(event.target)) {
                return;
            }
            setOpen(false);
        });

        document.addEventListener('keydown', function (event) {
            if ((event.key === 'Escape' || event.key === 'Esc') && nav.classList.contains('is-open')) {
                setOpen(false);
                toggle.focus();
            }
        });

        // Back on a wide screen the links are always visible, so reset the state.
        if (window.matchMedia) {
            var mq = window.matchMedia('(max-width: 1023px)');
            var onChange = function (event) {
                if (!event.matches) {
                    setOpen(false);
                }
            };
            if (mq.addEventListener) {
                mq.addEventListener('change', onChange);
            } else if (mq.addListener) {
                mq.addListener(onChange);
            }
        }
    }

    /* ------------------------------------------------------------------ */
    /* Boot                                                               */
    /* ------------------------------------------------------------------ */

    function init() {
        initNavToggle();
        initCreateForm();   // prefill and form handler (also sets data-initial-mode)
        initCardPage();     // render card + canvases before initFx()
        initCardHashChange();
        initCountdowns();
        initFx();
        initModeTabs();
        initCounters();
        initCopy();
        initNativeShare();
        initSmsShare();
        initContactForm();
        window.addEventListener('ctny:langchange', function () {
            if (lastCard) {
                applyCardTexts(lastCard.card, lastCard.justCreated);
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
