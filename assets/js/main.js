/* ChristmasToNewYear – front-end behaviour
   - Live holiday countdowns (rules match countdown_for() in includes/functions.php)
   - Snowfall and firework animations on canvas (skipped for reduced motion)
   - Template picker mode tabs, message counter, copy link, native share
*/
(function () {
    'use strict';

    var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    /* ------------------------------------------------------------------ */
    /* Countdown                                                          */
    /* ------------------------------------------------------------------ */

    function pad(n) {
        return n < 10 ? '0' + n : String(n);
    }

    function dayWord(n) {
        return n === 1 ? '1 day' : n + ' days';
    }

    function mkDate(y, month, day) {
        return new Date(y, month, day, 0, 0, 0, 0);
    }

    function computeCountdown(mode, now) {
        var y = now.getFullYear();
        var christmas = mkDate(y, 11, 25);
        var nextNewYear = mkDate(y + 1, 0, 1);
        var phase = 'christmas';
        var target = null;
        var celebrateLabel = null;

        if (mode === 'christmas') {
            if (now >= christmas && now < mkDate(y, 11, 26)) {
                phase = 'celebrate';
                celebrateLabel = '🎄 Merry Christmas! ✨';
            } else if (now < christmas) {
                target = christmas;
            } else {
                target = mkDate(y + 1, 11, 25);
            }
        } else if (mode === 'newyear') {
            var janFirst = mkDate(y, 0, 1);
            if (now >= janFirst && now < mkDate(y, 0, 2)) {
                phase = 'celebrate';
                celebrateLabel = '🎆 Happy New Year! ✨';
            } else {
                phase = 'newyear';
                target = nextNewYear;
            }
        } else {
            // site or combined
            if (now.getMonth() === 0 && now < nextNewYear) {
                phase = 'celebrate';
                celebrateLabel = '🎆 Happy New Year! ✨';
            } else if (now < christmas) {
                phase = 'christmas';
                target = christmas;
            } else if (now < nextNewYear) {
                phase = 'newyear';
                target = nextNewYear;
            } else {
                phase = 'celebrate';
                celebrateLabel = '🎆 Happy New Year! ✨';
            }
        }

        if (phase === 'celebrate') {
            return { celebrate: true, label: celebrateLabel };
        }

        var utcTarget = Date.UTC(target.getFullYear(), target.getMonth(), target.getDate());
        var utcNow = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
        var days = Math.round((utcTarget - utcNow) / 86400000);
        var total = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));

        return {
            celebrate: false,
            label: (phase === 'christmas' ? '🎄 ' : '🎆 ') + dayWord(days) + (phase === 'christmas' ? ' until Christmas' : ' until the New Year'),
            parts: {
                days: Math.floor(total / 86400),
                hours: Math.floor((total % 86400) / 3600),
                minutes: Math.floor((total % 3600) / 60),
                seconds: total % 60
            }
        };
    }

    function initCountdowns() {
        var nodes = document.querySelectorAll('[data-countdown]');
        if (!nodes.length) {
            return;
        }

        function render() {
            var now = new Date();
            Array.prototype.forEach.call(nodes, function (el) {
                var result = computeCountdown(el.getAttribute('data-mode') || 'site', now);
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

    function initFx() {
        if (reduceMotion) {
            return;
        }
        var canvases = document.querySelectorAll('canvas[data-fx]');
        Array.prototype.forEach.call(canvases, function (canvas) {
            var type = canvas.getAttribute('data-fx');
            if (type === 'snow') {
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
                    item.hidden = !(m === mode || m === 'combined');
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

            // Start on the mode of the preselected template, or on the first tab.
            var initial = buttons[0].getAttribute('data-mode-filter');
            var preset = scope.querySelector('input[type="radio"]:checked');
            if (preset) {
                var presetCard = preset.closest('[data-mode]');
                var presetMode = presetCard ? presetCard.getAttribute('data-mode') : null;
                if (presetMode === 'christmas' || presetMode === 'newyear') {
                    initial = presetMode;
                }
            }
            setMode(initial);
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
    /* Copy link                                                          */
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
        var buttons = document.querySelectorAll('[data-copy]');
        Array.prototype.forEach.call(buttons, function (btn) {
            btn.addEventListener('click', function () {
                var target = document.querySelector(btn.getAttribute('data-copy'));
                var text = target ? (target.value || target.textContent || '') : '';
                if (!text) {
                    return;
                }
                var original = btn.getAttribute('data-label') || btn.textContent;
                btn.setAttribute('data-label', original);
                function done() {
                    btn.textContent = '✅ Copied!';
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
        });
    }

    /* ------------------------------------------------------------------ */
    /* Native share (hidden when the browser has no share sheet)          */
    /* ------------------------------------------------------------------ */

    function initNativeShare() {
        var buttons = document.querySelectorAll('[data-share-native]');
        Array.prototype.forEach.call(buttons, function (btn) {
            if (!navigator.share) {
                btn.hidden = true;
                return;
            }
            btn.addEventListener('click', function () {
                navigator.share({
                    title: btn.getAttribute('data-title') || document.title,
                    text: btn.getAttribute('data-text') || '',
                    url: btn.getAttribute('data-url') || window.location.href
                }).catch(function () { /* user closed the sheet */ });
            });
        });
    }

    function init() {
        initCountdowns();
        initFx();
        initModeTabs();
        initCounters();
        initCopy();
        initNativeShare();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
