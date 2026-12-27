#!/usr/bin/env node
/* i18n key checker: compares generated HTML, en.js and every language file. */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const LANGS = ['en', 'es', 'fr', 'de', 'pt', 'it', 'nl'];

function loadLang(code) {
    const sandbox = { window: {} };
    sandbox.window.CTNY_LANG = {};
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'assets/js/lang', code + '.js'), 'utf8'), sandbox);
    return sandbox.window.CTNY_LANG[code] || {};
}

const en = loadLang('en');
const pages = ['index.html', '404.html'];
fs.readdirSync(ROOT, { withFileTypes: true }).forEach((entry) => {
    if (entry.isDirectory() && fs.existsSync(path.join(ROOT, entry.name, 'index.html'))) {
        pages.push(entry.name + '/index.html');
    }
});

const usedKeys = new Set();
const grids = new Set();
pages.forEach((rel) => {
    const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    let m;
    const re = /data-i18n(?:-placeholder|-aria|-title|-alt)?="([^"]+)"/g;
    while ((m = re.exec(html)) !== null) {
        usedKeys.add(m[1]);
    }
    const reGrid = /data-msg-grid="([^"]+)"/g;
    while ((m = reGrid.exec(html)) !== null) {
        grids.add(m[1]);
    }
});

// Dynamic keys referenced from scripts.
const scripts = ['assets/js/main.js', 'assets/js/i18n.js', 'assets/js/data.js']
    .map((rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8'))
    .join('\n');
const dynamicPrefixes = [
    'greeting.', 'template.', 'card.season.', 'countdown.christmas.', 'countdown.newyear.',
    'error.', 'card.', 'gift.', 'contact.', 'page.'
];

// Every page key used on <html data-page="..."> needs a title and a description.
const pageKeys = new Set();
const rePage = /<html[^>]*data-page="([^"]+)"/g;
pages.forEach((rel) => {
    const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    let m;
    while ((m = rePage.exec(html)) !== null) {
        pageKeys.add(m[1]);
    }
});

let failures = 0;
[...pageKeys].sort().forEach((page) => {
    ['title', 'desc'].forEach((field) => {
        const key = 'page.' + page + '.' + field;
        if (!(key in en)) {
            failures += 1;
            console.log('MISSING en.js key ' + key);
        }
        if (!usedKeys.has(key)) {
            usedKeys.add(key);
        }
    });
});
const missingEn = [...usedKeys].filter((k) => !(k in en)).sort();
console.log('Page meta keys checked: ' + (pageKeys.size * 2));
if (missingEn.length) {
    failures += missingEn.length;
    console.log('KEYS USED IN HTML BUT MISSING IN en.js:\n  ' + missingEn.join('\n  '));
} else {
    console.log('HTML keys: ' + usedKeys.size + ' (all present in en.js)');
}

// Ensure dynamic families referenced by scripts exist in en.js.
dynamicPrefixes.forEach((prefix) => {
    const found = Object.keys(en).filter((k) => k.startsWith(prefix));
    if (!found.length) {
        failures += 1;
        console.log('NO en.js keys for dynamic prefix ' + prefix);
    }
});

const htmlKeys = [...usedKeys].sort();
LANGS.forEach((code) => {
    if (code === 'en') {
        return;
    }
    const dict = loadLang(code);
    const keys = Object.keys(dict);
    const missing = Object.keys(en).filter((k) => !(k in dict));
    const msgArray = /^msg\.(christmas|newyear|birthday)\.(family|friends|coworkers|religious|kids|funny|short)\.items$/;
    const extra = keys.filter((k) => !(k in en) && !msgArray.test(k));
    let msgCounts = '';
    let msgFail = 0;
    ['christmas', 'newyear', 'birthday'].forEach((lib) => {
        let total = 0;
        ['family', 'friends', 'coworkers', lib === 'birthday' ? 'kids' : 'religious', 'funny', 'short'].forEach((group) => {
            const key = 'msg.' + lib + '.' + group + '.items';
            const arr = dict[key];
            if (!Array.isArray(arr)) {
                msgFail += 1;
                console.log(code + ': missing message array ' + key);
            } else {
                total += arr.length;
            }
        });
        msgCounts += ' ' + lib + '=' + total;
        if (total < 15) {
            msgFail += 1;
            console.log(code + ': only ' + total + ' ' + lib + ' messages (need 15)');
        }
    });
    failures += missing.length + extra.length + msgFail;
    console.log(code + ': keys=' + keys.length + ' missing=' + missing.length + ' extra=' + extra.length + ' messages:' + msgCounts);
    if (missing.length) {
        console.log('  missing: ' + missing.join(', '));
    }
    if (extra.length) {
        console.log('  extra: ' + extra.join(', '));
    }
});

console.log(failures === 0 ? '\nOK: all i18n checks passed.' : '\nFAILED: ' + failures + ' problem(s).');
process.exitCode = failures === 0 ? 0 : 1;
