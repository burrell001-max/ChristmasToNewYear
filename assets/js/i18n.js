/* ChristmasToNewYear – language switcher and translations.
 *
 * English text lives in the HTML. Each language file registers its dictionary
 * on window.CTNY_LANG[code]. A missing key falls back to English.
 * Text is always written with textContent (never innerHTML).
 *
 * Public API: window.CTNY_I18N = { languages, getLang, setLang, apply, t }
 *   t(key, params, fallback) – params.n selects the plural form with
 *   Intl.PluralRules; {name} placeholders are filled from params.
 */
(function () {
    'use strict';

    var LANGS = [
        { code: 'en', name: 'English' },
        { code: 'es', name: 'Español' },
        { code: 'fr', name: 'Français' },
        { code: 'de', name: 'Deutsch' },
        { code: 'pt', name: 'Português' },
        { code: 'it', name: 'Italiano' },
        { code: 'nl', name: 'Nederlands' }
    ];
    var STORAGE_KEY = 'ctny_lang';
    var DEFAULT_LANG = 'en';

    var current = DEFAULT_LANG;
    var messageOrigins = null;

    function dict(code) {
        return (window.CTNY_LANG && window.CTNY_LANG[code]) || {};
    }

    function supported(code) {
        for (var i = 0; i < LANGS.length; i++) {
            if (LANGS[i].code === code) {
                return true;
            }
        }
        return false;
    }

    function has(obj, key) {
        return Object.prototype.hasOwnProperty.call(obj, key);
    }

    function pluralCategory(n, code) {
        try {
            if (window.Intl && window.Intl.PluralRules) {
                return new window.Intl.PluralRules(code).select(n);
            }
        } catch (err) { /* old browser */ }
        return n === 1 ? 'one' : 'other';
    }

    function interpolate(text, params) {
        if (!params) {
            return text;
        }
        return text.replace(/\{(\w+)\}/g, function (match, name) {
            return params[name] !== undefined && params[name] !== null ? String(params[name]) : match;
        });
    }

    function rawLookup(code, key) {
        var d = dict(code);
        return has(d, key) ? d[key] : undefined;
    }

    function lookup(lang, key, params) {
        var val;
        if (params && params.n !== undefined) {
            var n = Number(params.n);
            val = rawLookup(lang, key + '.' + pluralCategory(n, lang));
            if (val === undefined) {
                val = rawLookup(lang, key + '.other');
            }
            if (val === undefined && lang !== DEFAULT_LANG) {
                val = rawLookup(DEFAULT_LANG, key + '.' + pluralCategory(n, DEFAULT_LANG));
                if (val === undefined) {
                    val = rawLookup(DEFAULT_LANG, key + '.other');
                }
            }
        }
        // A key with {n} but no plural forms (for example gift.announceProgress).
        if (val === undefined) {
            val = rawLookup(lang, key);
            if (val === undefined && lang !== DEFAULT_LANG) {
                val = rawLookup(DEFAULT_LANG, key);
            }
        }
        if (val === undefined || val === null) {
            return undefined;
        }
        return interpolate(String(val), params);
    }

    /** Translate a key in the current language. Missing key returns fallback (or the key). */
    function t(key, params, fallback) {
        var out = lookup(current, key, params);
        if (out !== undefined) {
            return out;
        }
        if (fallback !== undefined) {
            return interpolate(String(fallback), params);
        }
        return key;
    }

    function applyStatic(lang) {
        Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (el) {
            var val = lookup(lang, el.getAttribute('data-i18n'));
            if (val !== undefined) {
                el.textContent = val;
            }
        });
        var attrs = [
            ['data-i18n-placeholder', 'placeholder'],
            ['data-i18n-aria', 'aria-label'],
            ['data-i18n-title', 'title']
        ];
        attrs.forEach(function (pair) {
            Array.prototype.forEach.call(document.querySelectorAll('[' + pair[0] + ']'), function (el) {
                var val = lookup(lang, el.getAttribute(pair[0]));
                if (val !== undefined) {
                    el.setAttribute(pair[1], val);
                }
            });
        });
    }

    /* ------------------------------------------------------------------ */
    /* Message libraries                                                  */
    /* ------------------------------------------------------------------ */

    function cacheMessageOrigins() {
        messageOrigins = [];
        Array.prototype.forEach.call(document.querySelectorAll('[data-msg-grid] .message-card'), function (card) {
            var quote = card.querySelector('blockquote');
            var link = card.querySelector('[data-msg-link]');
            messageOrigins.push({
                card: card,
                quote: quote,
                enText: quote ? quote.textContent : '',
                link: link,
                enHref: link ? link.getAttribute('href') : ''
            });
        });
    }

    function originFor(card) {
        for (var i = 0; i < messageOrigins.length; i++) {
            if (messageOrigins[i].card === card) {
                return messageOrigins[i];
            }
        }
        return null;
    }

    function buildMessageHref(link, text) {
        var data = window.CTNY || null;
        var base = data ? data.BASE : '/';
        return base + 'create-greeting/?theme=' + encodeURIComponent(link.getAttribute('data-msg-theme') || '') +
            '&template=' + encodeURIComponent(link.getAttribute('data-msg-template') || '') +
            '&message=' + encodeURIComponent(text);
    }

    function applyMessages(lang) {
        if (!messageOrigins) {
            cacheMessageOrigins();
        }
        Array.prototype.forEach.call(document.querySelectorAll('[data-msg-grid]'), function (grid) {
            var lib = grid.getAttribute('data-msg-grid') || '';
            var parts = lib.split('.');
            var items = lang === DEFAULT_LANG ? undefined : rawLookup(lang, 'msg.' + parts[0] + '.' + parts[1] + '.items');
            Array.prototype.forEach.call(grid.querySelectorAll('.message-card'), function (card, index) {
                var entry = originFor(card);
                if (!entry) {
                    return;
                }
                if (items && items.length && index < items.length) {
                    card.hidden = false;
                    if (entry.quote) {
                        entry.quote.textContent = items[index];
                    }
                    if (entry.link) {
                        entry.link.setAttribute('href', buildMessageHref(entry.link, items[index]));
                    }
                } else {
                    // English full set, or English fallback for a missing translation.
                    card.hidden = !!(items && items.length && index >= items.length);
                    if (entry.quote) {
                        entry.quote.textContent = entry.enText;
                    }
                    if (entry.link) {
                        entry.link.setAttribute('href', entry.enHref);
                    }
                }
            });
        });
    }

    /* ------------------------------------------------------------------ */
    /* Apply / switch language                                            */
    /* ------------------------------------------------------------------ */

    function applyLang(lang) {
        if (!supported(lang)) {
            lang = DEFAULT_LANG;
        }
        current = lang;
        document.documentElement.setAttribute('lang', lang);
        applyStatic(lang);
        applyMessages(lang);
        Array.prototype.forEach.call(document.querySelectorAll('[data-lang-select]'), function (sel) {
            if (sel.value !== lang) {
                sel.value = lang;
            }
        });
        var evt;
        try {
            evt = new window.CustomEvent('ctny:langchange', { detail: { lang: lang } });
        } catch (err) {
            evt = document.createEvent('CustomEvent');
            evt.initCustomEvent('ctny:langchange', false, false, { lang: lang });
        }
        window.dispatchEvent(evt);
    }

    function setLang(lang) {
        if (!supported(lang)) {
            lang = DEFAULT_LANG;
        }
        try {
            window.localStorage.setItem(STORAGE_KEY, lang);
        } catch (err) { /* private mode */ }
        applyLang(lang);
    }

    function getLang() {
        return current;
    }

    function init() {
        Array.prototype.forEach.call(document.querySelectorAll('[data-lang-select]'), function (sel) {
            sel.addEventListener('change', function () {
                setLang(sel.value);
            });
        });
        applyLang(current);
    }

    window.CTNY_I18N = {
        languages: LANGS,
        getLang: getLang,
        setLang: setLang,
        apply: applyLang,
        t: t
    };

    var saved = DEFAULT_LANG;
    try {
        var stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored && supported(stored)) {
            saved = stored;
        }
    } catch (err) { /* private mode */ }
    current = saved;

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
