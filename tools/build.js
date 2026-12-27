#!/usr/bin/env node
/* ChristmasToNewYear – static site builder.
 *
 * Usage: node tools/build.js
 *
 * Reads the data in assets/js/data.js and writes every HTML page, sitemap.xml,
 * robots.txt and .nojekyll into the project root. The generated files are
 * plain HTML and are committed to the repository; no server or framework is
 * needed to host them on GitHub Pages.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const data = require(path.join(ROOT, 'assets', 'js', 'data.js'));

const BASE = data.BASE;                // '/ChristmasToNewYear/'
const SITE_URL = data.SITE_URL;        // 'https://burrell001-max.github.io/ChristmasToNewYear'
const SITE = data.SITE;
const EXPIRY_DAYS = data.EXPIRY_DAYS;
const TEMPLATES = data.templates;
const CHRISTMAS_GROUPS = data.christmasMessages;
const NEW_YEAR_GROUPS = data.newYearWishes;
const BIRTHDAY_GROUPS = data.birthdayMessages;
const SITE_NAME = SITE.name;

/* ---------------------------------------------------------------------- */
/* Helpers                                                                */
/* ---------------------------------------------------------------------- */

function esc(value) {
    return String(value == null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/** Root-relative link that works under the GitHub Pages subpath. */
function href(p = '', query) {
    p = String(p).replace(/^\/+|\/+$/g, '');
    let out = BASE + (p === '' ? '' : p + '/');
    if (query && Object.keys(query).length) {
        out += '?' + new URLSearchParams(query).toString();
    }
    return out;
}

/** Absolute public URL for canonical, Open Graph and structured data. */
function absUrl(p = '') {
    p = String(p).replace(/^\/+|\/+$/g, '');
    if (p === '') {
        return SITE_URL + '/';
    }
    return SITE_URL + '/' + (p.endsWith('.html') ? p : p + '/');
}

function absFile(rel) {
    return SITE_URL + '/' + rel.replace(/^\/+/, '');
}

/** Asset URL with a short content hash for cache busting. */
function asset(rel) {
    const file = path.join(ROOT, rel);
    const hash = crypto.createHash('sha1').update(fs.readFileSync(file)).digest('hex').slice(0, 10);
    return BASE + rel + '?v=' + hash;
}

/* ---------------------------------------------------------------------- */
/* Sponsored link                                                         */
/* The URL and the on/off switch live in assets/js/data.js (SITE.partnerUrl */
/* and SITE.partnerEnabled). Every placement below uses sponsoredLink().   */
/* The link opens in a new tab only when the visitor clicks it.            */
/* ---------------------------------------------------------------------- */

const SPONSORED_LABEL = 'Sponsored';
const SPONSORED_REL = 'sponsored noopener noreferrer';
const SPONSORED_IMG_WIDE = 'assets/img/sponsored-banner-wide.svg';
const SPONSORED_IMG_SQUARE = 'assets/img/sponsored-square.svg';

/** Partner URL, or empty when every sponsored placement is switched off. */
function sponsoredHref() {
    return SITE.partnerEnabled && SITE.partnerUrl ? SITE.partnerUrl : '';
}

/** Plain sponsored link: new tab, rel="sponsored noopener noreferrer", label text. */
function sponsoredLink(label, cls = '', i18nKey = '') {
    const url = sponsoredHref();
    if (url === '') {
        return '';
    }
    return `<a${cls ? ' class="' + esc(cls) + '"' : ''}${i18nKey ? ` data-i18n="${esc(i18nKey)}"` : ''} href="${esc(url)}" target="_blank" rel="${SPONSORED_REL}">${esc(label)}</a>`;
}

/** Image wrapped in the same sponsored partner link as the button. */
function sponsoredMedia(rel, cls, width, height) {
    const url = sponsoredHref();
    if (url === '') {
        return '';
    }
    return `<a class="sponsored-media${cls ? ' ' + cls : ''}" href="${esc(url)}" target="_blank" rel="${SPONSORED_REL}">` +
        `<img src="${esc(asset(rel))}" alt="Free gift" data-i18n-alt="sponsored.imageAlt" width="${width}" height="${height}" loading="lazy" decoding="async">` +
        '</a>';
}

/** Compact square placement: 96px thumbnail next to the text and button. */
function sponsoredSquareBox(extraClass = '', text = '🎁 Free gift - open here', i18nKey = 'sponsored.boxText') {
    const link = sponsoredLink('Open here', 'btn btn-gold btn-sm', 'sponsored.viewOffer');
    const media = sponsoredMedia(SPONSORED_IMG_SQUARE, 'sponsored-thumb-link', 96, 96);
    if (link === '' || media === '') {
        return '';
    }
    return `<aside class="sponsored-box sponsored-compact${extraClass ? ' ' + extraClass : ''}" aria-label="Sponsored free gift offer" data-i18n-aria="sponsored.ariaOffer">
      ${sponsoredTag()}
      <div class="sponsored-row">
        ${media}
        <div class="sponsored-copy">
          <p data-i18n="${esc(i18nKey)}">${esc(text)}</p>
          ${link}
        </div>
      </div>
    </aside>`;
}

function sponsoredTag(text = null) {
    return text
        ? `<span class="sponsored-tag">${esc(text)}</span>`
        : '<span class="sponsored-tag" data-i18n="sponsored.label">Sponsored</span>';
}

/** Labeled link used in the header nav and the footer. */
function sponsoredInline(label, cls, i18nKey = 'sponsored.offers') {
    const link = sponsoredLink(label, cls, i18nKey);
    return link === '' ? '' : `${sponsoredTag()} ${link}`;
}

/**
 * Boxed placement for content pages. The label sits next to the link, and the
 * whole unit is hidden when the partner link is switched off.
 */
function sponsoredBoxHtml(extraClass = '', text = '🎁 Free gift - open here', i18nKey = 'sponsored.boxText') {
    const link = sponsoredLink('Open here', 'btn btn-gold btn-sm', 'sponsored.viewOffer');
    if (link === '') {
        return '';
    }
    return `<aside class="sponsored-box${extraClass ? ' ' + extraClass : ''}" aria-label="Sponsored free gift offer" data-i18n-aria="sponsored.ariaOffer">
      ${sponsoredTag()}
      <p data-i18n="${esc(i18nKey)}">${esc(text)}</p>
      ${link}
    </aside>`;
}

/**
 * One placement midway down a content page. Sits between two sections so it
 * is clearly separate from the page's own calls to action.
 */
function midPageSponsored() {
    const link = sponsoredLink('Open here', 'btn btn-gold btn-sm', 'sponsored.viewOffer');
    const media = sponsoredMedia(SPONSORED_IMG_WIDE, 'sponsored-wide-link', 1200, 300);
    if (link === '' || media === '') {
        return '';
    }
    return `<section class="section-tight" aria-label="Sponsored free gift offer" data-i18n-aria="sponsored.ariaOffer">
  <div class="container">
    <div class="sponsored-box sponsored-banner sponsored-banner-wide">
      ${sponsoredTag()}
      <div class="sponsored-row">
        ${media}
        <div class="sponsored-copy">
          <p data-i18n="sponsored.bannerText">🎁 Free gift - open here</p>
          ${link}
        </div>
      </div>
    </div>
  </div>
</section>`;
}

/* ---------------------------------------------------------------------- */
/* Structured data (JSON-LD)                                              */
/* ---------------------------------------------------------------------- */

function schemaOrganization() {
    return {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        '@id': absUrl('') + '#organization',
        name: SITE_NAME,
        url: absUrl(''),
        logo: absFile('assets/img/og-default.png')
    };
}

function schemaWebsite() {
    return {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        '@id': absUrl('') + '#website',
        name: SITE_NAME,
        url: absUrl(''),
        description: SITE.description,
        inLanguage: 'en'
    };
}

function schemaWebApplication() {
    return {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: SITE_NAME + ' Greeting Card Creator',
        url: absUrl('create-greeting'),
        description: 'Create a free animated birthday, Christmas or New Year greeting card, get a unique shareable link and send it to friends and family.',
        applicationCategory: 'MultimediaApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript',
        inLanguage: 'en',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        isPartOf: { '@id': absUrl('') + '#website' },
        publisher: { '@id': absUrl('') + '#organization' }
    };
}

function schemaBreadcrumbs(trail) {
    const items = [{ name: 'Home', path: '' }].concat(trail);
    return {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: items.map((item, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: item.name,
            item: absUrl(item.path)
        }))
    };
}

function schemaFaq(faqs) {
    return {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.q,
            acceptedAnswer: { '@type': 'Answer', text: faq.a }
        }))
    };
}

function jsonld(schemas) {
    return (schemas || []).map((schema) => {
        const json = JSON.stringify(schema).replace(/</g, '\\u003c');
        return `<script type="application/ld+json">${json}</script>`;
    }).join('\n');
}

/* ---------------------------------------------------------------------- */
/* Shared partials                                                        */
/* ---------------------------------------------------------------------- */

const CRUMB_KEYS = {
    'Home': 'crumb.home',
    'Create a Greeting Card': 'crumb.create',
    'Card Templates': 'crumb.templates',
    'About': 'crumb.about',
    'Privacy': 'crumb.privacy',
    'Contact': 'crumb.contact',
    'Christmas Greeting Cards': 'crumb.christmasCards',
    'New Year Greeting Cards': 'crumb.newYearCards',
    'Christmas Messages': 'crumb.christmasMessages',
    'New Year Wishes 2027': 'crumb.newYearWishes',
    'A holiday card': 'crumb.card',
    'Birthday Greeting Cards': 'crumb.birthdayCards',
    'Birthday Messages': 'crumb.birthdayMessages'
};

function crumbText(name) {
    const key = CRUMB_KEYS[name];
    return key ? `<span data-i18n="${key}">${esc(name)}</span>` : esc(name);
}

function breadcrumbsHtml(trail) {
    const items = [{ name: 'Home', path: '' }].concat(trail);
    const last = items.length - 1;
    return '<nav class="breadcrumbs" aria-label="Breadcrumb" data-i18n-aria="breadcrumbs.aria"><ol>' + items.map((item, i) => (
        i === last
            ? `<li aria-current="page">${crumbText(item.name)}</li>`
            : `<li><a href="${esc(href(item.path))}">${crumbText(item.name)}</a></li>`
    )).join('') + '</ol></nav>';
}

function previewCardHtml(tpl, wrapperClass = 'tpl-preview') {
    return `<div class="${esc(wrapperClass + ' tpl-' + tpl.slug)}">` +
        '<div class="preview-card">' +
        (tpl.slug === 'birthday-cake' ? CAKE_HTML : '') +
        `<p class="preview-decor" aria-hidden="true">${esc(tpl.decor.join(' '))}</p>` +
        `<p class="preview-greeting" data-i18n="greeting.${esc(tpl.mode)}">${esc(data.cardGreeting(tpl.mode))}</p>` +
        '<p class="preview-names" data-i18n="preview.names">To someone special, from you ✨</p>' +
        '</div></div>';
}

function countdownHtml(mode, extraClass = '') {
    const cd = data.computeCountdown(mode, new Date());
    const classes = ('countdown ' + extraClass).trim();
    const units = [['days', 'days'], ['hours', 'hours'], ['minutes', 'mins'], ['seconds', 'secs']];
    const unitHtml = units.map(([key, name]) => {
        const value = key === 'days' ? String(cd.parts[key]) : String(cd.parts[key]).padStart(2, '0');
        return `<span class="countdown-unit"><strong data-unit="${key}">${esc(value)}</strong><small data-i18n="unit.${key}">${name}</small></span>`;
    }).join('');
    return `<div class="${esc(classes)}" data-countdown data-mode="${esc(mode)}" role="timer" aria-live="off">` +
        `<p class="countdown-label" data-countdown-label>${esc(cd.label)}</p>` +
        `<div class="countdown-units" data-countdown-units${cd.celebrate ? ' hidden' : ''}>${unitHtml}</div>` +
        '</div>';
}

/** Language selector shown in the header of every page (including the card page). */
function langSwitcherHtml() {
    const options = [
        ['en', 'English'],
        ['es', 'Español'],
        ['fr', 'Français'],
        ['de', 'Deutsch'],
        ['pt', 'Português'],
        ['it', 'Italiano'],
        ['nl', 'Nederlands']
    ].map(([code, name]) => `<option value="${code}" lang="${code}">${name}</option>`).join('');
    return '<div class="lang-switcher">' +
        '<span class="lang-globe" aria-hidden="true">🌐</span>' +
        `<select class="lang-select" data-lang-select aria-label="Language" data-i18n-aria="header.language">${options}</select>` +
        '</div>';
}

function headerHtml(opts) {
    const activeNav = opts.activeNav || '';
    const minimal = !!opts.minimal;
    const brand = `<a class="brand" href="${esc(href(''))}" aria-label="${esc(SITE_NAME)} home" data-i18n-aria="brand.home">` +
        '<span class="brand-emoji" aria-hidden="true">🎄</span>' +
        `<span class="brand-text">${esc(SITE_NAME)}</span>` +
        '<span class="brand-emoji" aria-hidden="true">🎆</span>' +
        '</a>';

    let inner;
    if (minimal) {
        inner = brand + '\n      ' + langSwitcherHtml() + '\n' +
            `      <a class="btn btn-primary btn-sm header-cta" href="${esc(href('create-greeting'))}" data-i18n="header.minimalCta">Create your own card 🎁</a>`;
    } else {
        const links = [
            ['', 'Home', 'home', 'nav.home'],
            ['birthday-greeting-cards', 'Birthday Cards', 'birthday-greeting-cards', 'nav.birthdayCards'],
            ['birthday-messages', 'Birthday Messages', 'birthday-messages', 'nav.birthdayMessages'],
            ['christmas-greeting-cards', 'Christmas Cards', 'christmas-greeting-cards', 'nav.christmasCards'],
            ['new-year-greeting-cards', 'New Year Cards', 'new-year-greeting-cards', 'nav.newYearCards'],
            ['christmas-messages', 'Christmas Messages', 'christmas-messages', 'nav.christmasMessages'],
            ['new-year-wishes', 'New Year Wishes', 'new-year-wishes', 'nav.newYearWishes'],
            ['templates', 'Templates', 'templates', 'nav.templates'],
            ['about', 'About', 'about', 'nav.about'],
            ['contact', 'Contact', 'contact', 'nav.contact']
        ].map(([p, label, key, i18nKey]) => `<a href="${esc(href(p))}" data-i18n="${i18nKey}"${activeNav === key ? ' class="is-active" aria-current="page"' : ''}>${label}</a>`).join('\n        ');

        const partnerNav = sponsoredInline('🎁 Free gift', 'partner-nav-link');
        const sponsored = partnerNav !== ''
            ? `\n        <span class="nav-sponsored">${partnerNav}</span>`
            : '';

        inner = brand + '\n      ' + langSwitcherHtml() + '\n' +
            `      <a class="btn btn-primary btn-sm header-cta${activeNav === 'create' ? ' is-active' : ''}" href="${esc(href('create-greeting'))}" data-i18n="header.createCard">Create a Card 🎁</a>\n` +
            '      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Menu" data-i18n-aria="nav.menu"><span aria-hidden="true">☰</span></button>\n' +
            '      <nav class="site-nav" id="site-nav" aria-label="Main navigation" data-i18n-aria="nav.mainAria">\n' +
            `        ${links}${sponsored}\n` +
            '      </nav>';
    }

    return `<header class="site-header">
  <div class="container header-inner">
    ${inner}
  </div>
</header>`;
}

function footerHtml(extraScripts = '', pageOpts = {}) {
    const footerPartner = sponsoredInline('🎁 Free gift', 'partner-text-link');
    const offers = footerPartner !== ''
        ? `
    <nav class="footer-nav" aria-label="Sponsored free gift" data-i18n-aria="sponsored.footerAria">
      <p class="footer-heading" data-i18n="sponsored.offersHeading">Offers</p>
      <span class="footer-sponsored">${footerPartner}</span>
    </nav>`
        : '';
    const disclosure = SITE.partnerEnabled
        ? '\n      <p class="footer-disclosure" data-i18n="sponsored.disclosure">Some links on this site are sponsored. We may earn a commission at no extra cost to you.</p>'
        : '';
    // Footer sponsor line on every page. This placement is written as plain
    // HTML, so it also shows if JavaScript is off. On card pages the game CSS
    // hides the whole sponsored footer line while the gift gate covers the page.
    const cardSponsorBox = pageOpts.cardPage
        ? sponsoredSquareBox('footer-sponsor sponsored-card-box', '🎁 Free gift - open here', 'sponsored.boxText')
        : '';
    const footerSponsorLine = cardSponsorBox !== ''
        ? cardSponsorBox
        : sponsoredInline('🎁 Free gift', 'partner-inline-link');
    const footerSponsor = footerSponsorLine !== ''
        ? (cardSponsorBox !== ''
            ? `\n      ${cardSponsorBox}`
            : `\n      <p class="footer-sponsor">${footerSponsorLine}</p>`)
        : '';
    // Only English loads with the page. i18n.js loads the selected language
    // file when it is needed (on first visit or when the visitor switches).
    const langScripts = `<script src="${esc(asset('assets/js/lang/en.js'))}" defer></script>`;

    return `</main>

<footer class="site-footer" id="site-footer">
  <div class="container footer-inner">
    <div class="footer-brand">
      <p class="footer-logo"><span aria-hidden="true">🎄</span> ${esc(SITE_NAME)} <span aria-hidden="true">🎆</span></p>
      <p class="footer-tagline" data-i18n="footer.tagline">${esc(SITE.tagline)}</p>
    </div>
    <nav class="footer-nav" aria-label="Create a card" data-i18n-aria="footer.createAria">
      <p class="footer-heading" data-i18n="footer.createHeading">Create</p>
      <a href="${esc(href('create-greeting'))}" data-i18n="footer.createCard">Create a greeting card</a>
      <a href="${esc(href('templates'))}" data-i18n="footer.templateGallery">Template gallery</a>
      <a href="${esc(href('birthday-greeting-cards'))}" data-i18n="footer.birthdayCards">Birthday greeting cards</a>
      <a href="${esc(href('christmas-greeting-cards'))}" data-i18n="footer.christmasCards">Christmas greeting cards</a>
      <a href="${esc(href('new-year-greeting-cards'))}" data-i18n="footer.newYearCards">New Year greeting cards</a>
    </nav>
    <nav class="footer-nav" aria-label="Greeting ideas" data-i18n-aria="footer.ideasAria">
      <p class="footer-heading" data-i18n="footer.ideasHeading">Ideas</p>
      <a href="${esc(href('birthday-messages'))}" data-i18n="footer.birthdayMessages">Birthday messages</a>
      <a href="${esc(href('christmas-messages'))}" data-i18n="footer.christmasMessages">Christmas messages</a>
      <a href="${esc(href('new-year-wishes'))}" data-i18n="footer.newYearWishes">New Year wishes 2027</a>
    </nav>
    <nav class="footer-nav" aria-label="Site links" data-i18n-aria="footer.siteAria">
      <p class="footer-heading" data-i18n="footer.siteHeading">Site</p>
      <a href="${esc(href(''))}" data-i18n="footer.home">Home</a>
      <a href="${esc(href('about'))}" data-i18n="footer.about">About</a>
      <a href="${esc(href('contact'))}" data-i18n="footer.contact">Contact</a>
      <a href="${esc(href('privacy'))}" data-i18n="footer.privacy">Privacy</a>
    </nav>${offers}
  </div>
  <div class="container footer-bottom">
    <p>© ${new Date().getFullYear()} ${esc(SITE_NAME)}. <span data-i18n="footer.note">${esc(SITE.footerNote)}</span></p>${disclosure}${footerSponsor}
  </div>
</footer>

<script src="${esc(asset('assets/js/data.js'))}" defer></script>
${langScripts}
<script src="${esc(asset('assets/js/i18n.js'))}" defer></script>
${extraScripts ? extraScripts + '\n' : ''}<script src="${esc(asset('assets/js/main.js'))}" defer></script>
</body>
</html>
`;
}

/* Each page has its own title and meta description keys in the language files:
 * page.<key>.title and page.<key>.desc. i18n.js applies them on load. */
const PAGE_KEYS = {
    '': 'home',
    'create-greeting': 'create',
    'templates': 'templates',
    'about': 'about',
    'privacy': 'privacy',
    'contact': 'contact',
    'christmas-greeting-cards': 'christmasCards',
    'new-year-greeting-cards': 'newYearCards',
    'christmas-messages': 'christmasMessages',
    'new-year-wishes': 'newYearWishes',
    'card': 'card',
    'birthday-greeting-cards': 'birthdayCards',
    'birthday-messages': 'birthdayMessages',
    '404': 'notFound'
};

/**
 * Full HTML document.
 * opts: path, title, description, robots, ogImage, ogType, schema, activeNav,
 *       bodyClass, theme, minimalHeader, content, canonicalPath
 */
function layout(opts) {
    const canonical = opts.canonical === false ? null : absUrl(opts.canonicalPath !== undefined ? opts.canonicalPath : opts.path);
    const ogImage = opts.ogImage || absFile('assets/img/og-default.png');
    const ogType = opts.ogType || 'website';
    const robots = opts.robots || 'index, follow';
    const theme = opts.theme || 'christmas';
    const bodyClass = opts.bodyClass || '';
    const pageKey = PAGE_KEYS[opts.path] || 'home';

    return `<!DOCTYPE html>
<html lang="en" data-page="${pageKey}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(opts.title)}</title>
<meta name="description" content="${esc(opts.description)}">
<meta name="robots" content="${esc(robots)}">
${canonical ? `<link rel="canonical" href="${esc(canonical)}">\n` : ''}<meta property="og:site_name" content="${esc(SITE_NAME)}">
<meta property="og:type" content="${esc(ogType)}">
<meta property="og:title" content="${esc(opts.title)}">
<meta property="og:description" content="${esc(opts.description)}">
${canonical ? `<meta property="og:url" content="${esc(canonical)}">\n` : ''}<meta property="og:image" content="${esc(ogImage)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(opts.title)}">
<meta name="twitter:description" content="${esc(opts.description)}">
<meta name="twitter:image" content="${esc(ogImage)}">
<meta name="theme-color" content="${theme === 'christmas' ? '#0d2818' : (theme === 'birthday' ? '#2a0f4a' : '#070b1f')}">
<script>
/* On a first visit, pick a language from the browser's language list and save it.
   A saved choice is never replaced. If the chosen language is not English, hide
   the English page until its language file loads. */
(function () {
  var SUPPORTED = { en: true, es: true, fr: true, de: true, pt: true, it: true, nl: true };
  var lang = '';
  try { lang = window.localStorage.getItem('ctny_lang') || ''; } catch (err) { /* storage blocked */ }
  if (!lang) {
    lang = 'en';
    var list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ''];
    for (var i = 0; i < list.length; i++) {
      var code = String(list[i] || '').toLowerCase().split('-')[0];
      if (SUPPORTED[code]) { lang = code; break; }
    }
    try { window.localStorage.setItem('ctny_lang', lang); } catch (err) { /* storage blocked */ }
  }
  if (SUPPORTED[lang] && lang !== 'en') {
    document.documentElement.classList.add('i18n-pending');
    document.documentElement.setAttribute('lang', lang);
  }
})();
</script>
<link rel="icon" href="${esc(asset('assets/favicon.svg'))}" type="image/svg+xml">
<link rel="stylesheet" href="${esc(asset('assets/css/style.css'))}">
${jsonld(opts.schema)}
</head>
<body${bodyClass ? ` class="${esc(bodyClass)}"` : ''} data-theme="${esc(theme)}">
<a class="skip-link" href="#main" data-i18n="skip">Skip to content</a>

${headerHtml({ activeNav: opts.activeNav, minimal: opts.minimalHeader, theme })}

<main id="main">
${opts.content}
${footerHtml(opts.extraScripts, { cardPage: opts.bodyClass === 'page-card' })}`;
}

/* ---------------------------------------------------------------------- */
/* Page content                                                           */
/* ---------------------------------------------------------------------- */

const CHRISTMAS_TOTAL = data.countMessages(CHRISTMAS_GROUPS);
const NEW_YEAR_TOTAL = data.countMessages(NEW_YEAR_GROUPS);
const BIRTHDAY_TOTAL = data.countMessages(BIRTHDAY_GROUPS);
const CAKE_HTML = '<span class="cake" aria-hidden="true"><i></i><i></i><i></i></span>';

/* ---------------------------- Home ----------------------------------- */

function showcaseHtml(slugs) {
    return slugs.map((slug) => {
        const tpl = data.templateBySlug(slug);
        if (!tpl) {
            return '';
        }
        return `        <article class="tpl-item" data-mode="${esc(tpl.mode)}">
          ${previewCardHtml(tpl)}
          <div class="tpl-info">
            <h3><span aria-hidden="true">${esc(tpl.emoji)}</span> <span data-i18n="template.${esc(tpl.slug)}.name">${esc(tpl.name)}</span></h3>
            <p data-i18n="template.${esc(tpl.slug)}.tagline">${esc(tpl.tagline)}</p>
            <span class="mode-badge" data-i18n="mode.${esc(tpl.mode)}">${esc(data.modeLabel(tpl.mode))}</span>
          </div>
          <div class="tpl-actions">
            <a class="btn btn-primary btn-sm" href="${esc(href('create-greeting', { template: slug }))}" data-i18n="cta.useTemplate">Use this template 🎁</a>
          </div>
        </article>`;
    }).join('\n');
}

function homePage() {
    const showcase = showcaseHtml(['santa-letter', 'winter-wonderland', 'midnight-countdown', 'christmas-to-new-year']);
    const birthdayShowcase = showcaseHtml(TEMPLATES.filter((tpl) => tpl.mode === 'birthday').map((tpl) => tpl.slug));
    const birthdayUrl = href('create-greeting', { theme: 'birthday' });
    const sponsoredBanner = midPageSponsored();

    const content = `
<section class="section hero">
  <div class="container hero-inner">
    <p class="hero-badge" data-i18n="home.bdayBadge">🎂 Birthday cards</p>
    <h1 class="hero-title" data-i18n="home.bdayTitle">Make their birthday sparkle 🎂🎈</h1>
    <p class="hero-lead" data-i18n="home.bdayLead">Create a free animated birthday card in under a minute. Pick a design, write your wishes and share one link. 🎉</p>
    <div class="cta-row">
      <a class="btn btn-primary btn-lg" href="${esc(birthdayUrl)}" data-i18n="home.bdayCta">Create a Birthday Card 🎂</a>
      <a class="btn btn-gold btn-lg" href="${esc(href('birthday-messages'))}" data-i18n="home.bdayCta2">Birthday Messages 💌</a>
    </div>
    <p class="hero-note" data-i18n="home.note">Free • No sign-up • Your card link stays live for ${EXPIRY_DAYS} days</p>
  </div>
</section>

<section class="section section-tight" id="birthday-templates">
  <div class="container">
    <div class="section-head center-box">
      <h2 data-i18n="home.bdayTplTitle">Birthday designs 🎈</h2>
    </div>
    <div class="template-grid">
${birthdayShowcase}
    </div>
  </div>
</section>

<section class="section hero" id="holiday-cards" data-theme="christmas">
  <div class="container hero-inner">
    <p class="hero-badge" data-i18n="home.badge">🎄 Christmas → 🎆 New Year</p>
    <h2 class="hero-title" data-i18n="home.holidayTitle">Holiday Cards</h2>
    <p class="hero-lead" data-i18n="home.title">${esc(SITE.tagline)}</p>
    <p class="hero-lead" data-i18n="home.lead">Create a personalized, animated holiday card in under a minute. Pick a festive template, write your message and share one link with everyone you love. 🎁✨</p>
    <div class="hero-countdown">
      ${countdownHtml('site', 'countdown-hero')}
    </div>
    <div class="cta-row">
      <a class="btn btn-primary btn-lg" href="${esc(href('create-greeting', { theme: 'christmas' }))}" data-i18n="home.ctaPrimary">Create Your Greeting Card 🎁</a>
      <a class="btn btn-gold btn-lg" href="${esc(href('templates'))}" data-i18n="home.ctaSecondary">See the Templates ✨</a>
    </div>
  </div>
</section>

<section class="section" id="how-it-works">
  <div class="container">
    <div class="section-head center-box">
      <h2 data-i18n="home.howTitle">How it works</h2>
      <p class="section-lead" data-i18n="home.howLead">Three little steps and your holiday greeting is on its way. ✨</p>
    </div>
    <div class="steps">
      <article class="step-card">
        <span class="step-num">1</span>
        <h3 data-i18n="home.step1Title">Pick a template &amp; write 🎁</h3>
        <p data-i18n="home.step1Text">Choose a Christmas, New Year or combined "Christmas to New Year" design. Add the recipient's name, your name and your message.</p>
      </article>
      <article class="step-card">
        <span class="step-num">2</span>
        <h3 data-i18n="home.step2Title">Get your unique link 🔗</h3>
        <p data-i18n="home.step2Text">Your card is packed into a private link, with no account and no database. It stays live for ${EXPIRY_DAYS} days, so Christmas cards keep working right into February.</p>
      </article>
      <article class="step-card">
        <span class="step-num">3</span>
        <h3 data-i18n="home.step3Title">Share the joy 🎆</h3>
        <p data-i18n="home.step3Text">Send the link by text, email or chat. Your recipient opens an animated card with snow or fireworks and a countdown to the big day.</p>
      </article>
    </div>
  </div>
</section>
${sponsoredBanner}
<section class="section" id="templates">
  <div class="container">
    <div class="section-head center-box">
      <h2 data-i18n="home.tplTitle">A template for every wish</h2>
      <p class="section-lead" data-i18n="home.tplLead">Four Christmas designs, four New Year designs and one that blends both holidays. Every card is animated and mobile-friendly.</p>
    </div>
    <div class="template-grid">
${showcase}
    </div>
    <div class="cta-row section-cta">
      <a class="btn btn-ghost" href="${esc(href('templates'))}" data-i18n="home.browseAll">Browse all ${TEMPLATES.length} templates ✨</a>
      <a class="btn btn-gold" href="${esc(href('create-greeting', { theme: 'christmas' }))}" data-i18n="home.startNow">Start Your Card Now 🎁</a>
    </div>
  </div>
</section>

<section class="section" id="ideas">
  <div class="container">
    <div class="section-head center-box">
      <h2 data-i18n="home.ideasTitle">Holiday cards, messages and wishes</h2>
      <p class="section-lead" data-i18n="home.ideasLead">Everything you need to send a thoughtful greeting, from a blank card to ready-made words.</p>
    </div>
    <div class="template-grid">
      <article class="tpl-item">
        <div class="tpl-info">
          <h3 data-i18n="home.idea1Title">🎄 Free Christmas greeting cards</h3>
          <p data-i18n="home.idea1Text">How animated Christmas e-cards work, ideas for everyone on your list and answers to common questions.</p>
        </div>
        <div class="tpl-actions"><a class="btn btn-gold btn-sm" href="${esc(href('christmas-greeting-cards'))}" data-i18n="home.idea1Cta">Christmas e-cards</a></div>
      </article>
      <article class="tpl-item">
        <div class="tpl-info">
          <h3 data-i18n="home.idea2Title">🎆 Free New Year greeting cards</h3>
          <p data-i18n="home.idea2Text">Send a Happy New Year 2027 card with fireworks, champagne gold and a live countdown to midnight.</p>
        </div>
        <div class="tpl-actions"><a class="btn btn-gold btn-sm" href="${esc(href('new-year-greeting-cards'))}" data-i18n="home.idea2Cta">New Year e-cards</a></div>
      </article>
      <article class="tpl-item">
        <div class="tpl-info">
          <h3 data-i18n="home.idea3Title">💌 ${CHRISTMAS_TOTAL} Christmas messages</h3>
          <p data-i18n="home.idea3Text">Original Christmas messages for family, friends, coworkers and more. Tap once to add one to your card.</p>
        </div>
        <div class="tpl-actions"><a class="btn btn-gold btn-sm" href="${esc(href('christmas-messages'))}" data-i18n="home.idea3Cta">Christmas messages</a></div>
      </article>
      <article class="tpl-item">
        <div class="tpl-info">
          <h3 data-i18n="home.idea4Title">🥂 ${NEW_YEAR_TOTAL} New Year wishes 2027</h3>
          <p data-i18n="home.idea4Text">Warm, funny and short New Year wishes for 2027, grouped by recipient and ready to send.</p>
        </div>
        <div class="tpl-actions"><a class="btn btn-gold btn-sm" href="${esc(href('new-year-wishes'))}" data-i18n="home.idea4Cta">New Year wishes 2027</a></div>
      </article>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="cta-panel center-box">
      <h2 data-i18n="home.ctaTitle">Ready to make someone smile? 🎄</h2>
      <p data-i18n="home.ctaText">It takes less than a minute. Write your message, share the link and let the snow fall or the fireworks fly. 🎆</p>
      <div class="cta-row">
        <a class="btn btn-gold btn-lg" href="${esc(href('create-greeting', { theme: 'christmas' }))}" data-i18n="home.ctaBtn">Create Your Greeting Card 🎁</a>
      </div>
    </div>
  </div>
</section>`;

    return layout({
        path: '',
        title: 'Free Birthday, Christmas & New Year E-Cards | ' + SITE_NAME,
        description: 'Create a free animated birthday card online, or a Christmas or New Year card. Add your message, get a unique link and send it in a minute. 🎂🎄🎆',
        ogImage: absFile('assets/img/og-birthday.png'),
        theme: 'birthday',
        canonicalPath: '',
        activeNav: 'home',
        schema: [schemaWebsite(), schemaOrganization()],
        content
    });
}

/* ---------------------------- Create ---------------------------------- */

function pickCardHtml(tpl, checked) {
    return `            <label class="pick-card tpl-${esc(tpl.slug)}" data-mode="${esc(tpl.mode)}">
              <input type="radio" name="template" value="${esc(tpl.slug)}" data-mode="${esc(tpl.mode)}"${checked ? ' checked' : ''}>
              <span class="pick-preview">
                ${tpl.slug === 'birthday-cake' ? CAKE_HTML : ''}
                <span class="pick-decor" aria-hidden="true">${esc(tpl.decor.join(' '))}</span>
                <span class="pick-greeting" data-i18n="greeting.${esc(tpl.mode)}">${esc(data.cardGreeting(tpl.mode))}</span>
              </span>
              <span class="pick-info">
                <strong><span aria-hidden="true">${esc(tpl.emoji)}</span> <span data-i18n="template.${esc(tpl.slug)}.name">${esc(tpl.name)}</span></strong>
                <small data-i18n="template.${esc(tpl.slug)}.tagline">${esc(tpl.tagline)}</small>
                <span class="mode-badge" data-i18n="mode.${esc(tpl.mode)}">${esc(data.modeLabel(tpl.mode))}</span>
              </span>
            </label>`;
}

function createPage() {
    const pickers = TEMPLATES.map((tpl) => pickCardHtml(tpl, tpl.slug === 'balloon-party')).join('\n');
    const sponsorBox = sponsoredSquareBox('', '🎁 Free gift - open here', 'sponsored.createBoxText');

    const content = `
<section class="section page-head">
  <div class="container">
    <div class="center-box">
      ${breadcrumbsHtml([{ name: 'Create a Greeting Card', path: 'create-greeting' }])}
      <p class="eyebrow" data-i18n="create.eyebrow">🎁 Free • No sign-up</p>
      <h1 data-i18n="create.title">Create Your Greeting Card</h1>
      <p class="lead" data-i18n="create.lead">Pick a template, write your message and get a unique link to share. It takes less than a minute. ✨</p>
    </div>
  </div>
</section>

<section class="section section-tight">
  <div class="container">
    <div class="alert alert-error" id="form-errors" role="alert" hidden>
      <strong data-i18n="create.errorHead">Almost there! Please fix the following:</strong>
      <ul id="form-error-list"></ul>
    </div>

    <noscript>
      <div class="alert alert-error" role="alert">
        <strong data-i18n="create.noscriptTitle">The card maker needs JavaScript.</strong>
        <p data-i18n="create.noscriptText">Your browser builds the card link itself, so JavaScript must be on. Please turn it on and reload this page.</p>
      </div>
    </noscript>

    <form class="form-card" id="create-form" method="get" action="${esc(href('create-greeting'))}" novalidate>
      <div class="hp-field" aria-hidden="true">
        <label for="website" data-i18n="create.hpLabel">Leave this field empty</label>
        <input type="text" id="website" name="website" tabindex="-1" autocomplete="off">
      </div>

      <fieldset class="form-field">
        <legend><span data-i18n="create.step1">1. Choose a template</span> <span class="req" aria-hidden="true">*</span></legend>
        <div class="mode-tabs" data-mode-tabs="#template-picker" role="tablist" aria-label="Seasonal mode" data-i18n-aria="create.seasonAria">
          <button type="button" class="mode-tab" data-mode-filter="birthday" role="tab" aria-selected="true" data-i18n="mode.birthday">🎂 Birthday</button>
          <button type="button" class="mode-tab" data-mode-filter="christmas" role="tab" aria-selected="false" data-i18n="mode.christmas">🎄 Christmas</button>
          <button type="button" class="mode-tab" data-mode-filter="newyear" role="tab" aria-selected="false" data-i18n="mode.newyear">🎆 New Year</button>
        </div>
        <div class="template-picker" id="template-picker" data-initial-mode="birthday">
${pickers}
        </div>
        <p class="field-error" data-error="template" hidden></p>
      </fieldset>

      <div class="form-grid">
        <div class="form-field">
          <label for="recipient_name"><span data-i18n="create.step2">2. To (recipient's name)</span> <span class="req" aria-hidden="true">*</span></label>
          <input type="text" id="recipient_name" name="recipient_name" value="" maxlength="40" required autocomplete="off" placeholder="e.g. Mia" data-i18n-placeholder="create.recipientPlaceholder">
          <p class="field-error" data-error="recipient_name" hidden></p>
        </div>
        <div class="form-field">
          <label for="sender_name"><span data-i18n="create.step3">3. From (your name)</span> <span class="req" aria-hidden="true">*</span></label>
          <input type="text" id="sender_name" name="sender_name" value="" maxlength="40" required autocomplete="name" placeholder="e.g. Alex" data-i18n-placeholder="create.senderPlaceholder">
          <p class="field-error" data-error="sender_name" hidden></p>
        </div>
      </div>

      <div class="form-grid" id="birthday-fields">
        <div class="form-field">
          <label for="age" data-i18n="create.age">Age (optional)</label>
          <input type="number" id="age" name="age" min="1" max="120" step="1" inputmode="numeric">
          <p class="field-error" data-error="age" hidden></p>
        </div>
        <div class="form-field">
          <label for="birthday" data-i18n="create.birthday">Birthday date (optional)</label>
          <input type="date" id="birthday" name="birthday">
          <span class="field-hint" data-i18n="create.birthdayHint">Adds a countdown. Only the month and day go into the link.</span>
        </div>
      </div>

      <div class="form-field">
        <label for="message"><span data-message-label data-i18n="create.step4">4. Your holiday message</span> <span class="req" aria-hidden="true">*</span></label>
        <textarea id="message" name="message" rows="6" maxlength="600" required data-counter-input="#message-counter" placeholder="Write something warm and personal... 🎄" data-i18n-placeholder="create.messagePlaceholder"></textarea>
        <p class="field-error" data-error="message" hidden></p>
        <div class="field-foot">
          <span class="field-hint" data-i18n="create.messageHint">New lines are kept. Emoji are welcome! ✨</span>
          <span class="field-counter" id="message-counter" aria-live="polite"></span>
        </div>
      </div>

      <div class="cta-row form-actions">
        <button type="submit" class="btn btn-primary btn-lg" data-i18n="create.submit">Create My Card 🎁</button>
      </div>
      <p class="form-note center-text" data-i18n="create.note">Your card link stays live for ${EXPIRY_DAYS} days. Share it with anyone you like. 🔗</p>
    </form>
${sponsorBox}
  </div>
</section>`;

    return layout({
        path: 'create-greeting',
        title: 'Free Birthday & Holiday Card Maker | ' + SITE_NAME,
        description: 'Create a free personalized birthday, Christmas or New Year card online. Pick a template, write your message and share your card with one link. 🎂🎄',
        theme: 'birthday',
        activeNav: 'create',
        schema: [
            schemaWebApplication(),
            schemaBreadcrumbs([{ name: 'Create a Greeting Card', path: 'create-greeting' }])
        ],
        content
    });
}

/* ---------------------------- Templates ------------------------------- */

function templatesPage() {
    const items = TEMPLATES.map((tpl, index) => {
        let html = `        <article class="tpl-item" data-mode="${esc(tpl.mode)}">
          ${previewCardHtml(tpl)}
          <div class="tpl-info">
            <h3><span aria-hidden="true">${esc(tpl.emoji)}</span> <span data-i18n="template.${esc(tpl.slug)}.name">${esc(tpl.name)}</span></h3>
            <p data-i18n="template.${esc(tpl.slug)}.tagline">${esc(tpl.tagline)}</p>
            <span class="mode-badge" data-i18n="mode.${esc(tpl.mode)}">${esc(data.modeLabel(tpl.mode))}</span>
          </div>
          <div class="tpl-actions">
            <a class="btn btn-primary btn-sm" href="${esc(href('create-greeting', { template: tpl.slug }))}" data-i18n="cta.useTemplate">Use this template 🎁</a>
          </div>
        </article>`;
        if ((index + 1) % 6 === 0) {
            html += '\n        ' + sponsoredBoxHtml('sponsored-grid-row').replace(/\n/g, '\n        ');
        }
        return html;
    }).join('\n');

    const content = `
<section class="section page-head">
  <div class="container center-box">
    ${breadcrumbsHtml([{ name: 'Card Templates', path: 'templates' }])}
    <p class="eyebrow" data-i18n="templates.eyebrow">✨ ${TEMPLATES.length} animated designs</p>
    <h1 data-i18n="templates.title">Birthday, Christmas &amp; New Year Card Templates</h1>
    <p class="lead" data-i18n="templates.leadBirthday">Four birthday designs with balloons, candles and confetti.</p>
    <p class="lead" data-i18n="templates.lead">Four Christmas designs with falling snow, four New Year designs with fireworks, and one combined "Christmas to New Year" card that celebrates both holidays. Every template is free and works on phones and computers.</p>
  </div>
</section>

<section class="section section-tight">
  <div class="container">
    <div class="gallery-toolbar">
      <div class="mode-tabs" data-mode-tabs="#gallery-grid" role="tablist" aria-label="Filter templates by seasonal mode" data-i18n-aria="templates.filterAria">
        <button type="button" class="mode-tab" data-mode-filter="birthday" role="tab" aria-selected="true" data-i18n="mode.birthday">🎂 Birthday</button>
        <button type="button" class="mode-tab" data-mode-filter="christmas" role="tab" aria-selected="true" data-i18n="mode.christmas">🎄 Christmas</button>
        <button type="button" class="mode-tab" data-mode-filter="newyear" role="tab" aria-selected="false" data-i18n="mode.newyear">🎆 New Year</button>
      </div>
      <p class="field-hint" data-i18n="templates.hint">The combined 🎄🎆 design appears in both holiday tabs.</p>
    </div>

    <div class="template-grid" id="gallery-grid">
${items}
    </div>

    <div class="cta-row section-cta">
      <a class="btn btn-gold btn-lg" href="${esc(href('create-greeting'))}" data-i18n="templates.cta">Create Your Greeting Card 🎁</a>
    </div>
  </div>
</section>`;

    return layout({
        path: 'templates',
        title: 'Birthday & Holiday Card Templates | ' + SITE_NAME,
        description: 'Browse 13 free animated greeting card templates: 4 birthday, 4 Christmas, 4 New Year and a combined design. Pick one and send it in a minute. 🎂🎄',
        activeNav: 'templates',
        schema: [schemaBreadcrumbs([{ name: 'Card Templates', path: 'templates' }])],
        content
    });
}

/* ---------------------------- About ----------------------------------- */

function aboutPage() {
    const content = `
<section class="section page-head">
  <div class="container center-box">
    ${breadcrumbsHtml([{ name: 'About', path: 'about' }])}
    <p class="eyebrow" data-i18n="about.eyebrow">🎄🎆 About us</p>
    <h1 data-i18n="about.title">About ChristmasToNewYear</h1>
    <p class="lead" data-i18n="about.lead">A tiny, free tool for one big feeling: letting the people you love know you are thinking of them at Christmas and the New Year.</p>
  </div>
</section>

<section class="section section-tight">
  <div class="container">
    <div class="article">
      <h2 data-i18n="about.h2why">Why we built it</h2>
      <p data-i18n="about.pWhy">Paper cards are lovely, but stamps cost money and time. Big greeting apps want an account, an app install or a subscription. We wanted something simpler: write a short message, pick a pretty template, and share one link in a text, an email or a group chat. That is the whole idea behind ${esc(SITE_NAME)}.</p>

      <h2 data-i18n="about.h2how">How it works</h2>
      <ol>
        <li><strong data-i18n="about.li1a">Pick a template.</strong> <span data-i18n="about.li1b">Choose one of four Christmas designs, four New Year designs, or the combined "Christmas to New Year" card.</span></li>
        <li><strong data-i18n="about.li2a">Write your message.</strong> <span data-i18n="about.li2b">Add the recipient's name, your name and up to 600 characters of holiday cheer. Emoji are welcome.</span></li>
        <li><strong data-i18n="about.li3a">Share your link.</strong> <span data-i18n="about.li3b1">Your card link looks like</span> <code>/ChristmasToNewYear/card/#d=…</code> <span data-i18n="about.li3b2">and carries the whole card inside it. Anyone who opens it sees an animated card with snow or fireworks and a live countdown to the holiday.</span></li>
      </ol>

      <h2 data-i18n="about.h2both">Made for both holidays</h2>
      <p data-i18n="about.pBoth">Christmas and New Year sit side by side on the calendar, so the site has two seasonal modes. Christmas cards use deep red, pine green and gold with gentle falling snow. New Year cards use midnight navy, champagne gold and a hot pink accent with fireworks. The combined template blends the two, so one card can carry your wishes from Christmas Day all the way to the ball drop.</p>

      <h2 data-i18n="about.h2simple">Simple on purpose</h2>
      <ul>
        <li><strong data-i18n="about.liFreeA">Free and no sign-up.</strong> <span data-i18n="about.liFreeB">You do not need an account to create or open a card.</span></li>
        <li><strong data-i18n="about.liExpireA">Cards expire automatically.</strong> <span data-i18n="about.liExpireB">Every card stays live for ${EXPIRY_DAYS} days. The expiry date travels inside the link, and the card page checks it and shows a friendly expired message after that. A Christmas card made in December stays live into February, covering both holidays.</span></li>
        <li><strong data-i18n="about.liTrackA">No tracking, no ad networks.</strong> <span data-i18n="about.liTrackB">There are no accounts, no cookies, no analytics scripts, no ad networks and no third-party fonts. Your card is built in your browser and nothing is stored on a server.</span></li>
        <li><strong data-i18n="about.liFastA">Fast on any phone.</strong> <span data-i18n="about.liFastB">The pages are light, the animations are optional and everything works with a screen reader.</span></li>
      </ul>

      <h2 data-i18n="about.h2hello">Say hello</h2>
      <p><span data-i18n="about.pHello1">Questions, ideas or a template you would love to see? Use the</span> <a href="${esc(href('contact'))}" data-i18n="about.pHelloLink">contact page</a> <span data-i18n="about.pHello2">to send us a note. 🎁</span></p>

      <div class="cta-row">
        <a class="btn btn-primary" href="${esc(href('create-greeting'))}" data-i18n="about.cta1">Create a Holiday Greeting 🎁</a>
        <a class="btn btn-gold" href="${esc(href('templates'))}" data-i18n="about.cta2">Browse Templates ✨</a>
      </div>
    </div>
  </div>
</section>`;

    const aboutMid = midPageSponsored();
    const aboutContent = content.replace('      <h2>Made for both holidays</h2>', `${aboutMid}\n\n      <h2>Made for both holidays</h2>`);

    return layout({
        path: 'about',
        title: 'About ChristmasToNewYear | Free Animated Holiday Cards',
        description: 'Learn how ChristmasToNewYear helps you send free animated Christmas and New Year greeting cards with one private link. No sign-up, no apps, no clutter. 🎄🎆',
        activeNav: 'about',
        schema: [schemaBreadcrumbs([{ name: 'About', path: 'about' }])],
        content: aboutContent
    });
}

/* ---------------------------- Privacy --------------------------------- */

function privacyPage() {
    const content = `
<section class="section page-head">
  <div class="container center-box">
    ${breadcrumbsHtml([{ name: 'Privacy', path: 'privacy' }])}
    <p class="eyebrow" data-i18n="privacy.eyebrow">🔒 Privacy</p>
    <h1 data-i18n="privacy.title">Privacy Policy</h1>
    <p class="lead" data-i18n="privacy.lead">Short version: the site has no accounts, no cookies and no database. A greeting card lives inside its own link, and the link stops working after ${EXPIRY_DAYS} days.</p>
  </div>
</section>

<section class="section section-tight">
  <div class="container">
    <div class="article">
      <p><em data-i18n="privacy.updated">Last updated: December 26, 2026</em></p>

      <h2 data-i18n="privacy.h1">The short version</h2>
      <p data-i18n="privacy.p1">${esc(SITE_NAME)} is a static website. It has no server of its own, no database, no accounts and no cookies. A greeting card is not stored anywhere: the whole card is packed into the link that you share.</p>

      <h2 data-i18n="privacy.h2">What is inside a card link</h2>
      <p><span data-i18n="privacy.p2a">When you create a card, your browser packs the recipient's name, your name, your message, the chosen template, the theme, the expiry time and, on birthday cards, the optional age and birthday month and day into the link, after the</span> <code data-i18n="privacy.p2code">#</code> <span data-i18n="privacy.p2b">symbol. That part of the link is never sent to a server when you open the page: the card page reads it in your browser and draws the card. That is why the link is long.</span></p>

      <h2 data-i18n="privacy.h3">Who can see a card</h2>
      <p data-i18n="privacy.p3">Anyone who has the link can open the card, because the card travels inside it. The card page is marked noindex and is not listed on the site. Treat the link like you would treat the message itself, and do not write anything private or sensitive in a card.</p>

      <h2 data-i18n="privacy.h4">How long a card lasts</h2>
      <p data-i18n="privacy.p4">Every card link is valid for ${EXPIRY_DAYS} days. The expiry date is stored inside the link and the card page checks it in your browser. After that date the link shows a friendly expired-card message. To remove a card before it expires, delete or replace the link you shared.</p>

      <h2 data-i18n="privacy.h5">What we do not do</h2>
      <ul>
        <li data-i18n="privacy.li1">No user accounts and no passwords.</li>
        <li data-i18n="privacy.li2">No first-party cookies, no analytics, no tracking pixels and no ad networks on our pages.</li>
        <li data-i18n="privacy.li3">No third-party fonts, scripts or embeds. Everything on our pages loads from this site. The only third-party link is the sponsored link described below.</li>
        <li data-i18n="privacy.li4">No selling or sharing of personal data.</li>
      </ul>

      <h2 data-i18n="privacy.h6">Hosting and server logs</h2>
      <p data-i18n="privacy.p6">This site is hosted on GitHub Pages. Like almost every website, the hosting provider records standard request logs (IP address, time, requested page and browser type) for security and troubleshooting. Read the GitHub privacy statement for details on how GitHub handles this data.</p>

      <h2 data-i18n="privacy.h7">Contact messages</h2>
      <p data-i18n="privacy.p7">The contact form does not store anything on this site. When you press send, the form opens your own email app with the message ready to send, or posts the message to Formspree if the site owner has turned that option on. Your email app or Formspree delivers the message to the site owner so they can reply.</p>

      <h2 data-i18n="privacy.h8">Advertising and third-party links</h2>
      <p data-i18n="privacy.p8">The site is free because some pages carry a sponsored link to an external partner. We do not run our own ad network and we do not use advertising cookies.</p>
      <ul>
        <li><strong data-i18n="privacy.liAdv1a">Where the link is.</strong> <span data-i18n="privacy.liAdv1b">The sponsored link is in the footer of every page. It also appears once midway down some content pages. On card pages it sits in the footer only, far from the greeting and the share buttons.</span></li>
        <li><strong data-i18n="privacy.liAdv2a">How it opens.</strong> <span data-i18n="privacy.liAdv2b">A sponsored link is a plain link. It opens the partner site in a new tab only when you click it. It never opens by itself, never opens a pop-up and never opens when you click somewhere else.</span></li>
        <li><strong data-i18n="privacy.liAdv3a">What the partner can see.</strong> <span data-i18n="privacy.liAdv3b">We do not send your name, message or card link to the partner. When you open a sponsored link, the partner site is outside our control and may use its own cookies or track your visit under its own privacy policy and terms.</span></li>
        <li><strong data-i18n="privacy.liAdv4a">Money.</strong> <span data-i18n="privacy.liAdv4b">We may earn a commission when someone buys through a sponsored link, at no extra cost to you.</span></li>
      </ul>
      <p data-i18n="privacy.pAdv">This page also explains why the card itself carries no advertising inside the link you share.</p>

      <h2 data-i18n="privacy.h9">Children</h2>
      <p data-i18n="privacy.p9">The site is not directed at children under 13, and we do not knowingly collect personal information from them.</p>

      <h2 data-i18n="privacy.h10">Your choices</h2>
      <p><span data-i18n="privacy.p10a">Because cards are not stored on a server, we cannot read or delete a card for you: to remove a card, delete the link you shared. To ask about an email you sent, use the</span> <a href="${esc(href('contact'))}" data-i18n="privacy.p10link">contact page</a><span data-i18n="privacy.p10b">.</span></p>

      <h2 data-i18n="privacy.h11">Changes to this policy</h2>
      <p data-i18n="privacy.p11">If this policy changes, we will update the date at the top of this page.</p>
    </div>
  </div>
</section>`;

    return layout({
        path: 'privacy',
        title: 'Privacy Policy for Free Holiday E-Cards | ' + SITE_NAME,
        description: 'How ChristmasToNewYear handles your data: no accounts, no cookies, no analytics. Cards live inside their own link and stop working after they expire. 🎄',
        activeNav: 'privacy',
        schema: [schemaBreadcrumbs([{ name: 'Privacy', path: 'privacy' }])],
        content
    });
}

/* ---------------------------- Contact --------------------------------- */

function contactPage() {
    const email = SITE.contactEmail;
    const endpoint = (SITE.formspreeEndpoint || '').trim();
    const serviceMode = endpoint !== '';
    const formAction = serviceMode ? endpoint : 'mailto:' + email;
    const encType = serviceMode ? '' : ' enctype="text/plain"';
    const note1Key = serviceMode ? 'contact.noteService1' : 'contact.note1';
    const note1Text = serviceMode
        ? 'This form sends your message to us through a form service. It does not store anything on this site. Press send to send your message. You can also write to'
        : 'This form does not store anything on this site. Press send and your email app opens with your message ready to go. You can also write to';
    const note2Key = serviceMode ? 'contact.noteService2' : 'contact.note2';
    const content = `
<section class="section page-head">
  <div class="container center-box">
    ${breadcrumbsHtml([{ name: 'Contact', path: 'contact' }])}
    <p class="eyebrow" data-i18n="contact.eyebrow">💌 Contact</p>
    <h1 data-i18n="contact.title">Contact ChristmasToNewYear</h1>
    <p class="lead" data-i18n="contact.lead">Found a bug, have an idea for a template, or need help with a card link? Send us a note and we will reply as soon as we can.</p>
  </div>
</section>

<section class="section section-tight">
  <div class="container">
    <div class="alert alert-info" id="contact-status" role="status" hidden></div>

    <form class="form-card" id="contact-form" method="post" action="${esc(formAction)}"${encType} novalidate>
      <div class="form-grid">
        <div class="form-field">
          <label for="name"><span data-i18n="contact.nameLabel">Your name</span> <span class="req" aria-hidden="true">*</span></label>
          <input type="text" id="name" name="name" value="" maxlength="80" required autocomplete="name">
          <p class="field-error" data-error="name" hidden></p>
        </div>
        <div class="form-field">
          <label for="email"><span data-i18n="contact.emailLabel">Your email</span> <span class="req" aria-hidden="true">*</span></label>
          <input type="email" id="email" name="email" value="" maxlength="190" required autocomplete="email">
          <p class="field-error" data-error="email" hidden></p>
        </div>
      </div>

      <div class="form-field">
        <label for="subject"><span data-i18n="contact.subjectLabel">Subject</span> <span class="req" aria-hidden="true">*</span></label>
        <input type="text" id="subject" name="subject" value="" maxlength="120" required>
        <p class="field-error" data-error="subject" hidden></p>
      </div>

      <div class="form-field">
        <label for="message"><span data-i18n="contact.messageLabel">Message</span> <span class="req" aria-hidden="true">*</span></label>
        <textarea id="message" name="message" rows="6" maxlength="3000" required data-counter-input="#contact-counter"></textarea>
        <p class="field-error" data-error="message" hidden></p>
        <div class="field-foot">
          <span class="field-hint" data-i18n="contact.emailHint">We only use your email to reply to this message.</span>
          <span class="field-counter" id="contact-counter" aria-live="polite"></span>
        </div>
      </div>

      <div class="cta-row form-actions">
        <button type="submit" class="btn btn-primary btn-lg" data-i18n="contact.submit">Send Message 💌</button>
      </div>
      <p class="form-note center-text"><span data-i18n="${note1Key}">${note1Text}</span> <a href="mailto:${esc(email)}">${esc(email)}</a> <span data-i18n="${note2Key}">directly.</span></p>
    </form>

    <p class="form-note center-text"><span data-i18n="contact.prefer">Prefer email? Write to</span> <a href="mailto:${esc(email)}">${esc(email)}</a>.</p>
  </div>
</section>`;

    return layout({
        path: 'contact',
        title: 'Contact Us | Free Holiday Cards | ' + SITE_NAME,
        description: 'Questions, ideas or a problem with a greeting card link? Send the ChristmasToNewYear team a message and we will get back to you as soon as we can. 🎄',
        activeNav: 'contact',
        schema: [schemaBreadcrumbs([{ name: 'Contact', path: 'contact' }])],
        content
    });
}

/* ------------------- Christmas greeting cards ------------------------- */

function christmasGreetingCardsPage() {
    const faqs = [
        {
            q: 'Are these Christmas greeting cards really free?',
            a: 'Yes. You can create and send as many Christmas e-cards as you like at no cost. There is no account, no trial and no credit card. The site is supported by its own small team and by clearly marked sponsored links.'
        },
        {
            q: 'Do I need an account or an app to send a Christmas card?',
            a: 'No account and no app are needed. Fill in the short form in your web browser, get your link, and share it by text, email or chat. Your recipient only needs the link to open the card.'
        },
        {
            q: 'How long does a Christmas card link stay live?',
            a: 'Each card stays live for ' + EXPIRY_DAYS + ' days from the moment you create it. The expiry date is stored inside the link, and the card page checks it in your browser: after ' + EXPIRY_DAYS + ' days the link shows a friendly expired-card message. A card made in December therefore stays open through Christmas, New Year and most of January, so late readers do not miss it.'
        },
        {
            q: 'Can I send a card on Christmas Eve or Christmas Day?',
            a: 'Yes. Cards are created instantly, so a last-minute Christmas card works even on the morning of December 24 or on Christmas Day itself. The animated card shows a countdown to the New Year once December 25 arrives.'
        },
        {
            q: 'What does the recipient see when they open my card?',
            a: "They see a full-screen animated card with their name, your message, your signature and a live countdown. Christmas cards have falling snow and a design such as Santa's Letter, Winter Wonderland, Cozy Fireplace or Golden Bells."
        },
        {
            q: 'Who can see the card I create?',
            a: 'Only people who have the link. The whole card travels inside the link itself, so nothing is stored on a server and the card is not listed anywhere. The card page is marked noindex so search engines do not show it. The link is not password protected, so share it only with the people you wrote the card for.'
        },
        {
            q: 'Can I write my own message in the card?',
            a: 'Of course. Every card carries your own words of up to 600 characters, including line breaks and emoji. If you need inspiration, our Christmas messages page has ' + CHRISTMAS_TOTAL + ' original ideas you can load into the form with one tap.'
        }
    ];

    const faqHtml = faqs.map((faq, i) => `        <details class="faq-item"${i === 0 ? ' open' : ''}>
          <summary data-i18n="xmas.faq.${i}.q">${esc(faq.q)}</summary>
          <div class="faq-answer"><p data-i18n="xmas.faq.${i}.a">${esc(faq.a)}</p></div>
        </details>`).join('\n');

    const ctaUrl = href('create-greeting', { theme: 'christmas', template: 'santa-letter' });

    const content = `
<section class="section page-head">
  <div class="container">
    <div class="center-box">
      ${breadcrumbsHtml([{ name: 'Christmas Greeting Cards', path: 'christmas-greeting-cards' }])}
      <p class="eyebrow" data-i18n="xmas.eyebrow">🎄 Christmas e-cards</p>
      <h1 data-i18n="xmas.title">Free Christmas Greeting Cards to Send Online</h1>
      <p class="lead" data-i18n="xmas.lead">Send a personalized Christmas e-card with falling snow, your own message and one shareable link. No sign-up, no postage and no waiting for the postman. 🎁</p>
      <div class="cta-row">
        <a class="btn btn-primary btn-lg" href="${esc(ctaUrl)}" data-i18n="xmas.cta1">Create a Christmas Card 🎄</a>
        <a class="btn btn-gold btn-lg" href="#faq" data-i18n="xmas.ctaFaq">Read the FAQ ✨</a>
      </div>
    </div>
  </div>
</section>

<section class="section section-tight">
  <div class="container">
    <div class="article">
      <p data-i18n="xmas.p1">Christmas is the season for warm words, and a greeting card is still one of the kindest ways to say "I am thinking of you". A digital Christmas card is just as personal as paper, but it arrives in seconds, costs nothing and can carry a little animation: gentle snow, a glowing greeting and a live countdown to the big day. ChristmasToNewYear makes free Christmas greeting cards that look lovely on any phone, tablet or computer.</p>

      <h2 data-i18n="xmas.h2a">How to send a Christmas greeting card in three steps</h2>
      <ol>
        <li><strong data-i18n="xmas.li1a">Pick a Christmas template.</strong> <span data-i18n="xmas.li1b">Choose Santa's Letter for a classic red-and-green look, Winter Wonderland for frosty whites and pines, Cozy Fireplace for candlelit warmth or Golden Bells for pine green and gold. You can also pick the combined</span> <a href="${esc(href('templates'))}" data-i18n="xmas.li1link">Christmas to New Year template</a> <span data-i18n="xmas.li1c">if you want one card to cover both holidays.</span></li>
        <li><strong data-i18n="xmas.li2a">Write your message.</strong> <span data-i18n="xmas.li2b">Add the recipient's name, your name and up to 600 characters of your own words. Short and sweet works. Funny works. A line from the heart works best. Need help? Browse our</span> <a href="${esc(href('christmas-messages'))}" data-i18n="xmas.li2link">Christmas messages for friends and family</a> <span data-i18n="xmas.li2c">and tap "Use this message" to fill the form for you.</span></li>
        <li><strong data-i18n="xmas.li3a">Share your link.</strong> <span data-i18n="xmas.li3b">Press the button and you land on your finished card with a share panel. Copy the link or send it in one tap to WhatsApp, Facebook, X or email. Your recipient opens the card and sees their name in lights.</span></li>
      </ol>

      <h2 data-i18n="xmas.h2b">Animated Christmas e-cards with falling snow</h2>
      <p data-i18n="xmas.p2">Every Christmas card on the site is animated. Snowflakes drift across the screen while the greeting appears in a design that matches the template you chose. The card also shows how many days are left until Christmas, counting down in days, hours, minutes and seconds. On December 25 the card says "Merry Christmas!" and then turns its attention to New Year. If a visitor prefers less motion, the animation switches off automatically for anyone whose device asks for reduced motion.</p>

      <h2 data-i18n="xmas.h2c">Christmas card ideas for everyone on your list</h2>
      <p data-i18n="xmas.p3">A Christmas card sounds better when it sounds like you. Here are a few directions to try:</p>
      <ul>
        <li><strong data-i18n="xmas.liCa">For family:</strong> <span data-i18n="xmas.liCb">mention a tradition only you share, like the long dinner, the board game that always ends in laughter or Grandma's cookies.</span></li>
        <li><strong data-i18n="xmas.liDa">For friends:</strong> <span data-i18n="xmas.liDb">thank them for a year of inside jokes and late-night talks, and wish them a cozy break.</span></li>
        <li><strong data-i18n="xmas.liEa">For coworkers:</strong> <span data-i18n="xmas.liEb">keep it warm and simple: a calm holiday, a quiet inbox and a brilliant new year.</span></li>
        <li><strong data-i18n="xmas.liFa">For a faithful or reflective tone:</strong> <span data-i18n="xmas.liFb">focus on hope, peace and light.</span></li>
        <li><strong data-i18n="xmas.liGa">For a laugh:</strong> <span data-i18n="xmas.liGb">a playful one-liner about cookies, socks or Santa's list works every time.</span></li>
      </ul>
      <p><span data-i18n="xmas.p4a">Our</span> <a href="${esc(href('christmas-messages'))}" data-i18n="xmas.p4link">Christmas message library</a> <span data-i18n="xmas.p4b">has ready-made examples for each of these ideas, grouped by recipient.</span></p>

      <h2 data-i18n="xmas.h2d">Why send a digital holiday card?</h2>
      <ul>
        <li><strong data-i18n="xmas.liHa">It is a true last-minute Christmas card.</strong> <span data-i18n="xmas.liHb">Create it on Christmas Eve and the link works the moment you send it.</span></li>
        <li><strong data-i18n="xmas.liIa">No postage, no printing, no stamps.</strong> <span data-i18n="xmas.liIb">One link reaches family across the country or across the world.</span></li>
        <li><strong data-i18n="xmas.liJa">It stays live after the big day.</strong> <span data-i18n="xmas.liJb">Cards remain open for ${EXPIRY_DAYS} days, so a Christmas card made in December keeps working through New Year and into early February.</span></li>
        <li><strong data-i18n="xmas.liKa">No sign-up and no tracking.</strong> <span data-i18n="xmas.liKb">There are no accounts, no cookies and no analytics scripts. Your card is built in your browser from the link itself.</span></li>
        <li><strong data-i18n="xmas.liLa">Personalized Christmas cards online, made simple.</strong> <span data-i18n="xmas.liLb">Two names, one message and a template of your choice. That is all it takes.</span></li>
      </ul>

      <div class="cta-panel center-box">
        <h2 data-i18n="xmas.ctaPanelTitle">Send your Christmas greetings online 🎄</h2>
        <p data-i18n="xmas.ctaPanelText">Write it, preview it, share it. Your free animated Christmas e-card is ready in under a minute.</p>
        <div class="cta-row">
          <a class="btn btn-gold btn-lg" href="${esc(ctaUrl)}" data-i18n="xmas.ctaPanelBtn">Create Your Christmas Card 🎁</a>
          <a class="btn btn-ghost" href="${esc(href('christmas-messages'))}" data-i18n="xmas.ctaPanelGhost">Browse Christmas Messages ✨</a>
        </div>
      </div>

      <h2 id="faq" data-i18n="xmas.faqTitle">Frequently asked questions about Christmas e-cards</h2>
      <div class="faq-list">
${faqHtml}
      </div>

      <p class="more-links"><span data-i18n="xmas.more1">Planning ahead for the new year? See our</span> <a href="${esc(href('new-year-greeting-cards'))}" data-i18n="xmas.moreLink1">free New Year greeting cards</a> <span data-i18n="xmas.more2">and</span> <a href="${esc(href('new-year-wishes'))}" data-i18n="xmas.moreLink2">New Year wishes 2027</a><span data-i18n="xmas.more3">, or browse the full</span> <a href="${esc(href('templates'))}" data-i18n="xmas.moreLink3">template gallery</a><span data-i18n="xmas.more4">.</span></p>
    </div>
  </div>
</section>`;

    return layout({
        path: 'christmas-greeting-cards',
        title: 'Free Christmas Greeting Cards | ' + SITE_NAME,
        description: 'Send free Christmas greeting cards online with ChristmasToNewYear. Pick a festive template, add your message and share one link in under a minute. 🎄✨',
        ogImage: absFile('assets/img/og-christmas.png'),
        activeNav: 'christmas-greeting-cards',
        schema: [
            schemaBreadcrumbs([{ name: 'Christmas Greeting Cards', path: 'christmas-greeting-cards' }]),
            schemaFaq(faqs)
        ],
        content
    });
}

/* ------------------- New Year greeting cards -------------------------- */

function newYearGreetingCardsPage() {
    const faqs = [
        {
            q: 'Are the New Year greeting cards free?',
            a: 'Yes. Every New Year e-card on ChristmasToNewYear is free to create and free to send. There is no sign-up, no app and no payment.'
        },
        {
            q: 'Can I send a Happy New Year 2027 card before midnight?',
            a: "Yes. You can create and share your 2027 card at any time. The card shows a live countdown to midnight on January 1, 2027, and on New Year's Day it switches to \"Happy New Year!\" so it works before, during and after the celebration."
        },
        {
            q: 'What do the New Year cards look like?',
            a: 'New Year cards use midnight navy, champagne gold, silver and a hot pink accent, with fireworks on the screen. There are four designs: Midnight Countdown, Champagne Toast, Firework Finale and Neon Midnight. The combined Christmas to New Year template adds snow as well.'
        },
        {
            q: 'How long does a New Year card link stay live?',
            a: 'Each card stays live for ' + EXPIRY_DAYS + ' days after you create it. The expiry date is stored inside the link and the card page checks it in your browser, so a card made on December 31 stays open through January and well into February. Friends who are slow to check messages will still see it.'
        },
        {
            q: 'Can I include my New Year resolutions or a personal message?',
            a: 'Yes. Add up to 600 characters of your own text, including line breaks and emoji. If you want inspiration, our New Year wishes page has ' + NEW_YEAR_TOTAL + ' original messages for 2027 and the "Use this message" button loads any of them straight into the card maker.'
        },
        {
            q: 'Who can open my card?',
            a: 'Anyone with the link. The whole card travels inside the link itself, so nothing is stored on a server and the card is not listed anywhere. The card page is marked noindex for search engines. There is no password, so send the link only to the people the card is meant for.'
        },
        {
            q: "Will the card stop working after New Year's Day?",
            a: "No. The link keeps working for the full " + EXPIRY_DAYS + " days. After New Year's Day the card keeps its greeting and simply shows the countdown to the next New Year."
        }
    ];

    const faqHtml = faqs.map((faq, i) => `        <details class="faq-item"${i === 0 ? ' open' : ''}>
          <summary data-i18n="ny.faq.${i}.q">${esc(faq.q)}</summary>
          <div class="faq-answer"><p data-i18n="ny.faq.${i}.a">${esc(faq.a)}</p></div>
        </details>`).join('\n');

    const ctaUrl = href('create-greeting', { theme: 'newyear', template: 'midnight-countdown' });

    const content = `
<section class="section page-head">
  <div class="container">
    <div class="center-box">
      ${breadcrumbsHtml([{ name: 'New Year Greeting Cards', path: 'new-year-greeting-cards' }])}
      <p class="eyebrow" data-i18n="ny.eyebrow">🎆 New Year e-cards</p>
      <h1 data-i18n="ny.title">Free New Year Greeting Cards for 2027</h1>
      <p class="lead" data-i18n="ny.lead">Count down to midnight with a personalized New Year e-card. Fireworks, champagne gold, your wishes for 2027 and one link to share with everyone you love. 🥂</p>
      <div class="cta-row">
        <a class="btn btn-primary btn-lg" href="${esc(ctaUrl)}" data-i18n="ny.cta1">Create a New Year Card 🎆</a>
        <a class="btn btn-gold btn-lg" href="#faq" data-i18n="ny.ctaFaq">Read the FAQ ✨</a>
      </div>
    </div>
  </div>
</section>

<section class="section section-tight">
  <div class="container">
    <div class="article">
      <p data-i18n="ny.p1">New Year's Eve is loud, bright and over in a blink. A greeting card lets you hold on to the feeling a little longer and tell someone how much you hope for their year ahead. ChristmasToNewYear makes free New Year greeting cards for 2027 that arrive instantly, cost nothing and look like a little celebration on the screen: midnight navy, champagne gold and fireworks that burst above your message.</p>

      <h2 data-i18n="ny.h2a">How to send a Happy New Year 2027 card</h2>
      <ol>
        <li><strong data-i18n="ny.li1a">Choose a New Year template.</strong> <span data-i18n="ny.li1b">Midnight Countdown keeps it classic with navy and gold, Champagne Toast adds silver sparkle, Firework Finale fills the sky with bursts of pink and gold, and Neon Midnight brings a bold hot pink glow. The combined</span> <a href="${esc(href('templates'))}" data-i18n="ny.li1link">Christmas to New Year template</a> <span data-i18n="ny.li1c">blends snow and fireworks for one card that covers both holidays.</span></li>
        <li><strong data-i18n="ny.li2a">Write your New Year wishes.</strong> <span data-i18n="ny.li2b">Add the recipient's name, your name and up to 600 characters for 2027. A short wish is perfect. A funny resolution or a heartfelt thank-you for the past year works even better. Our</span> <a href="${esc(href('new-year-wishes'))}" data-i18n="ny.li2link">New Year wishes 2027 page</a> <span data-i18n="ny.li2c">has ready-to-use messages you can drop into the form in one tap.</span></li>
        <li><strong data-i18n="ny.li3a">Share the link.</strong> <span data-i18n="ny.li3b">Copy your card link or send it straight to WhatsApp, Facebook, X or email. Send it before midnight as a countdown, or on January 1 as the first hello of the year.</span></li>
      </ol>

      <h2 data-i18n="ny.h2b">Fireworks, gold and a live countdown to midnight</h2>
      <p data-i18n="ny.p2">Every New Year card is animated. Fireworks launch and bloom across the screen in champagne gold, silver and hot pink while the card counts down to January 1 in days, hours, minutes and seconds. On New Year's Day the countdown gives way to "Happy New Year!" and the celebration stays on screen. Visitors who prefer less motion get a calm, still version automatically.</p>

      <h2 data-i18n="ny.h2c">New Year card ideas for 2027</h2>
      <ul>
        <li><strong data-i18n="ny.liCa">For family:</strong> <span data-i18n="ny.liCb">thank them for the year that is ending and wish for health, laughter and more dinners together in 2027.</span></li>
        <li><strong data-i18n="ny.liDa">For friends:</strong> <span data-i18n="ny.liDb">raise a glass to the memories you made in 2026 and to the adventures waiting in 2027.</span></li>
        <li><strong data-i18n="ny.liEa">For coworkers:</strong> <span data-i18n="ny.liEb">keep it kind and upbeat: calm calendars, great projects and early finishes.</span></li>
        <li><strong data-i18n="ny.liFa">For a hopeful, reflective tone:</strong> <span data-i18n="ny.liFb">wish for peace, grace and quiet joy in the new year.</span></li>
        <li><strong data-i18n="ny.liGa">For a laugh:</strong> <span data-i18n="ny.liGb">a playful line about resolutions, snooze buttons or the gym membership you never use.</span></li>
      </ul>
      <p><span data-i18n="ny.p4a">Find a ready-made message for each idea in our</span> <a href="${esc(href('new-year-wishes'))}" data-i18n="ny.p4link">New Year wishes 2027 library</a><span data-i18n="ny.p4b">.</span></p>

      <h2 data-i18n="ny.h2d">Why send a digital New Year e-card?</h2>
      <ul>
        <li><strong data-i18n="ny.liHa">Perfect at midnight.</strong> <span data-i18n="ny.liHb">Create it in seconds and send it the moment the clock strikes twelve.</span></li>
        <li><strong data-i18n="ny.liIa">No postage and no printing.</strong> <span data-i18n="ny.liIb">One link reaches friends and family anywhere in the world.</span></li>
        <li><strong data-i18n="ny.liJa">It stays open after the party.</strong> <span data-i18n="ny.liJb">Every card remains live for ${EXPIRY_DAYS} days, so a New Year card made on December 31 works all through January.</span></li>
        <li><strong data-i18n="ny.liKa">No sign-up and no tracking.</strong> <span data-i18n="ny.liKb">Just a simple form that builds your card in the browser. There are no analytics and nothing is stored on a server.</span></li>
        <li><strong data-i18n="ny.liLa">Personal and private.</strong> <span data-i18n="ny.liLb">Your card lives on its own link, is not listed on the site and is kept out of search results.</span></li>
      </ul>

      <div class="cta-panel center-box">
        <h2 data-i18n="ny.ctaPanelTitle">Send your New Year greetings online 🎆</h2>
        <p data-i18n="ny.ctaPanelText">Three steps, one link and a sky full of fireworks for someone you love. Your free 2027 e-card is a minute away.</p>
        <div class="cta-row">
          <a class="btn btn-gold btn-lg" href="${esc(ctaUrl)}" data-i18n="ny.ctaPanelBtn">Create Your New Year Card 🥂</a>
          <a class="btn btn-ghost" href="${esc(href('new-year-wishes'))}" data-i18n="ny.ctaPanelGhost">Browse New Year Wishes ✨</a>
        </div>
      </div>

      <h2 id="faq" data-i18n="ny.faqTitle">Frequently asked questions about New Year e-cards</h2>
      <div class="faq-list">
${faqHtml}
      </div>

      <p class="more-links"><span data-i18n="ny.more1">Still sending Christmas cards too? Visit our</span> <a href="${esc(href('christmas-greeting-cards'))}" data-i18n="ny.moreLink1">free Christmas greeting cards</a> <span data-i18n="ny.more2">page and</span> <a href="${esc(href('christmas-messages'))}" data-i18n="ny.moreLink2">Christmas messages</a> <span data-i18n="ny.more3">library, or see all designs in the</span> <a href="${esc(href('templates'))}" data-i18n="ny.moreLink3">template gallery</a><span data-i18n="ny.more4">.</span></p>
    </div>
  </div>
</section>`;

    return layout({
        path: 'new-year-greeting-cards',
        title: 'Free New Year Greeting Cards 2027 | ' + SITE_NAME,
        description: 'Send free New Year greeting cards for 2027 online. Choose a navy-and-gold template with fireworks, add your wishes and share one link in a minute. 🎆🥂',
        ogImage: absFile('assets/img/og-new-year.png'),
        activeNav: 'new-year-greeting-cards',
        schema: [
            schemaBreadcrumbs([{ name: 'New Year Greeting Cards', path: 'new-year-greeting-cards' }]),
            schemaFaq(faqs)
        ],
        content
    });
}

/* ----------------------- Message library pages ------------------------ */

function messageGroupsHtml(groups, opts) {
    return Object.keys(groups).map((key) => {
        const group = groups[key];
        const labelKey = key === 'religious' ? `${opts.i18n}.religious` : `messages.group.${key}`;
        const cards = group.items.map((text) => `            <article class="message-card">
                <blockquote>${esc(text)}</blockquote>
                <a class="btn btn-gold btn-sm" data-msg-link data-msg-theme="${esc(opts.theme)}" data-msg-template="${esc(opts.template)}" href="${esc(href('create-greeting', { theme: opts.theme, template: opts.template, message: text }))}"><span data-i18n="messages.use">Use this message</span><span class="sr-only"> (<span data-i18n="${esc(labelKey)}">${esc(group.label)}</span>)</span> ${opts.emoji}</a>
              </article>`).join('\n');
        return `        <section class="message-group" id="group-${esc(key)}">
          <h2 data-i18n="${esc(labelKey)}">${esc(group.label)}</h2>
          <p data-i18n="${esc(opts.i18n)}.${esc(key)}.intro">${esc(group.intro)}</p>
          <div class="message-grid" data-msg-grid="${esc(opts.lib)}.${esc(key)}">
${cards}
          </div>
        </section>`;
    }).join('\n');
}

/* ---------------------------- Birthday pages -------------------------- */

function birthdayGreetingCardsPage() {
    const ctaUrl = href('create-greeting', { theme: 'birthday' });
    const content = `
<section class="section page-head">
  <div class="container center-box">
    ${breadcrumbsHtml([{ name: 'Birthday Greeting Cards', path: 'birthday-greeting-cards' }])}
    <p class="eyebrow" data-i18n="home.bdayBadge">🎂 Birthday cards</p>
    <h1 data-i18n="bday.title">Free Birthday Greeting Cards</h1>
    <p class="lead" data-i18n="bday.lead">Animated birthday cards you can make in a minute and send with one link.</p>
    <div class="cta-row">
      <a class="btn btn-primary btn-lg" href="${esc(ctaUrl)}" data-i18n="home.bdayCta">Create a Birthday Card 🎂</a>
      <a class="btn btn-gold btn-lg" href="${esc(href('birthday-messages'))}" data-i18n="home.bdayCta2">Birthday Messages 💌</a>
    </div>
  </div>
</section>

<section class="section section-tight">
  <div class="container">
    <div class="article">
      <h2 data-i18n="bday.h1">How it works</h2>
      <ol>
        <li data-i18n="bday.li1">Pick one of four designs: Balloon Party, Birthday Cake, Confetti Burst or Elegant Gold.</li>
        <li data-i18n="bday.li2">Add the names and your message. You can also add an age and a birthday date.</li>
        <li data-i18n="bday.li3">Share your private link by text, email or chat. No account is needed.</li>
      </ol>
      <h2 data-i18n="bday.h2">Countdown to the big day</h2>
      <p data-i18n="bday.p2">If you add a date, the card counts down to the next birthday and says Happy Birthday on the day itself. Only the month and day are saved in the link.</p>
      <h2 data-i18n="bday.h3">How long does a card last?</h2>
      <p data-i18n="bday.p3">Every card link works for ${EXPIRY_DAYS} days from the day you make it, so create it close to the birthday.</p>
    </div>
  </div>
</section>`;

    return layout({
        path: 'birthday-greeting-cards',
        title: 'Free Birthday Greeting Cards | ' + SITE_NAME,
        description: 'Send free animated birthday cards online. Balloons, cake candles, confetti or elegant gold: add your message and share one link. 🎂🎈',
        ogImage: absFile('assets/img/og-birthday.png'),
        theme: 'birthday',
        activeNav: 'birthday-greeting-cards',
        schema: [schemaBreadcrumbs([{ name: 'Birthday Greeting Cards', path: 'birthday-greeting-cards' }])],
        content
    });
}

function birthdayMessagesPage() {
    const ctaUrl = href('create-greeting', { theme: 'birthday', template: 'balloon-party' });
    const groupsHtml = messageGroupsHtml(BIRTHDAY_GROUPS, { theme: 'birthday', template: 'balloon-party', emoji: '🎂', lib: 'birthday', i18n: 'messages.bday' });
    const content = `
<section class="section page-head">
  <div class="container center-box">
    ${breadcrumbsHtml([{ name: 'Birthday Messages', path: 'birthday-messages' }])}
    <p class="eyebrow" data-i18n="messages.birthday.eyebrow">💌 Original birthday messages</p>
    <h1 data-i18n="messages.birthday.title">Birthday Messages</h1>
    <p class="lead" data-i18n="messages.birthday.lead">Tap "Use this message" and the card maker opens with the words filled in.</p>
    <div class="cta-row">
      <a class="btn btn-primary btn-lg" href="${esc(ctaUrl)}" data-i18n="home.bdayCta">Create a Birthday Card 🎂</a>
    </div>
  </div>
</section>

<section class="section section-tight">
  <div class="container">
    <div class="article">
${groupsHtml}
    </div>
  </div>
</section>`;

    return layout({
        path: 'birthday-messages',
        title: 'Birthday Messages & Wishes | ' + SITE_NAME,
        description: 'Original birthday messages for family, friends, coworkers and kids. Pick one and send it in a free animated birthday card. 🎂',
        ogImage: absFile('assets/img/og-birthday.png'),
        theme: 'birthday',
        activeNav: 'birthday-messages',
        schema: [schemaBreadcrumbs([{ name: 'Birthday Messages', path: 'birthday-messages' }])],
        content
    });
}

function christmasMessagesPage() {
    const ctaUrl = href('create-greeting', { theme: 'christmas', template: 'santa-letter' });
    const groupsHtml = messageGroupsHtml(CHRISTMAS_GROUPS, { theme: 'christmas', template: 'santa-letter', emoji: '🎁', lib: 'christmas', i18n: 'messages.xmas' });

    const content = `
<section class="section page-head">
  <div class="container">
    <div class="center-box">
      ${breadcrumbsHtml([{ name: 'Christmas Messages', path: 'christmas-messages' }])}
      <p class="eyebrow" data-i18n="messages.christmas.eyebrow">💌 ${CHRISTMAS_TOTAL} original messages</p>
      <h1 data-i18n="messages.christmas.title">Christmas Messages for Friends &amp; Family</h1>
      <p class="lead" data-i18n="messages.christmas.lead">Find the right words for your Christmas card, then send them in a free animated card with falling snow. Tap "Use this message" and the card maker opens with your chosen words already filled in. 🎁</p>
      <div class="cta-row">
        <a class="btn btn-primary btn-lg" href="${esc(ctaUrl)}" data-i18n="messages.christmas.cta1">Create a Christmas Card 🎄</a>
        <a class="btn btn-gold btn-lg" href="${esc(href('christmas-greeting-cards'))}" data-i18n="messages.christmas.cta2">Free Christmas E-Cards ✨</a>
      </div>
    </div>
  </div>
</section>

<section class="section section-tight">
  <div class="container">
    <div class="article">
      <p data-i18n="messages.christmas.p1">Sometimes the hardest part of sending a Christmas card is knowing what to write. This page gives you ${CHRISTMAS_TOTAL} original Christmas messages for family, friends, coworkers and everyone in between. Each one is free to use and fits inside a ChristmasToNewYear card. They work just as well in a text message, an email or a paper card. Swap in a name, add an emoji or mix two messages together to make it sound like you.</p>
      <p><strong data-i18n="messages.christmas.p2a">How to use a message:</strong> <span data-i18n="messages.christmas.p2b">press "Use this message" under the one you like. The card maker opens with the text in the message box. Then add the recipient's name and your own name, pick a template and share your link. You can edit the message as much as you like before you send it.</span></p>

${groupsHtml}

      <div class="cta-panel center-box">
        <h2 data-i18n="messages.christmas.ctaTitle">Turn your message into a card 🎄</h2>
        <p data-i18n="messages.christmas.ctaText">Pick a Christmas template, paste your favourite message and share one link. It takes less than a minute and costs nothing.</p>
        <div class="cta-row">
          <a class="btn btn-gold btn-lg" href="${esc(ctaUrl)}" data-i18n="messages.christmas.ctaBtn">Create Your Christmas Card 🎁</a>
          <a class="btn btn-ghost" href="${esc(href('templates'))}" data-i18n="messages.christmas.seeAll">See All Templates ✨</a>
        </div>
      </div>

      <p class="more-links"><span data-i18n="messages.more1">More holiday ideas:</span> <a href="${esc(href('christmas-greeting-cards'))}" data-i18n="messages.christmas.moreLink1">free Christmas greeting cards</a>, <a href="${esc(href('new-year-wishes'))}" data-i18n="messages.christmas.moreLink2">New Year wishes 2027</a> <span data-i18n="messages.moreAnd">and</span> <a href="${esc(href('new-year-greeting-cards'))}" data-i18n="messages.christmas.moreLink3">free New Year greeting cards</a>.</p>
    </div>
  </div>
</section>`;

    return layout({
        path: 'christmas-messages',
        title: 'Christmas Messages for Friends & Family | ' + SITE_NAME,
        description: CHRISTMAS_TOTAL + ' original Christmas messages for family, friends, coworkers and more. Find the right words, then send them in a free animated Christmas card. 🎄',
        ogImage: absFile('assets/img/og-christmas.png'),
        activeNav: 'christmas-messages',
        schema: [schemaBreadcrumbs([{ name: 'Christmas Messages', path: 'christmas-messages' }])],
        content
    });
}

function newYearWishesPage() {
    const ctaUrl = href('create-greeting', { theme: 'newyear', template: 'midnight-countdown' });
    const groupsHtml = messageGroupsHtml(NEW_YEAR_GROUPS, { theme: 'newyear', template: 'midnight-countdown', emoji: '🥂', lib: 'newyear', i18n: 'messages.ny' });

    const content = `
<section class="section page-head">
  <div class="container">
    <div class="center-box">
      ${breadcrumbsHtml([{ name: 'New Year Wishes 2027', path: 'new-year-wishes' }])}
      <p class="eyebrow" data-i18n="messages.newyear.eyebrow">🥂 ${NEW_YEAR_TOTAL} original wishes for 2027</p>
      <h1 data-i18n="messages.newyear.title">New Year Wishes 2027 for Friends &amp; Family</h1>
      <p class="lead" data-i18n="messages.newyear.lead">Start 2027 with the right words. Pick a wish for family, friends, coworkers or your whole group chat, then send it in a free animated New Year card with fireworks. Tap "Use this message" to open the card maker with the text ready to go. 🎆</p>
      <div class="cta-row">
        <a class="btn btn-primary btn-lg" href="${esc(ctaUrl)}" data-i18n="messages.newyear.cta1">Create a New Year Card 🎆</a>
        <a class="btn btn-gold btn-lg" href="${esc(href('new-year-greeting-cards'))}" data-i18n="messages.newyear.cta2">Free New Year E-Cards ✨</a>
      </div>
    </div>
  </div>
</section>

<section class="section section-tight">
  <div class="container">
    <div class="article">
      <p data-i18n="messages.newyear.p1">The clock is counting down to 2027, and a short, thoughtful message is the easiest gift you can give. This page collects ${NEW_YEAR_TOTAL} original New Year wishes for 2027, grouped by who you are writing to. Every wish is free to use and fits inside a ChristmasToNewYear card. You can also paste one into a text, a social post or a paper card. Change a name, add an emoji or blend two wishes to make it your own.</p>
      <p><strong data-i18n="messages.newyear.p2a">How to use a wish:</strong> <span data-i18n="messages.newyear.p2b">press "Use this message" under the one you like. The card maker opens with the text in the message box and the New Year style already selected. Add the recipient's name and your own name, choose a template and share your link before midnight.</span></p>

${groupsHtml}

      <div class="cta-panel center-box">
        <h2 data-i18n="messages.newyear.ctaTitle">Turn your wish into a card 🎆</h2>
        <p data-i18n="messages.newyear.ctaText">Choose a navy-and-gold New Year template, paste your favourite wish and share one link. Fireworks included.</p>
        <div class="cta-row">
          <a class="btn btn-gold btn-lg" href="${esc(ctaUrl)}" data-i18n="messages.newyear.ctaBtn">Create Your New Year Card 🥂</a>
          <a class="btn btn-ghost" href="${esc(href('templates'))}" data-i18n="messages.newyear.seeAll">See All Templates ✨</a>
        </div>
      </div>

      <p class="more-links"><span data-i18n="messages.more1">More holiday ideas:</span> <a href="${esc(href('new-year-greeting-cards'))}" data-i18n="messages.newyear.moreLink1">free New Year greeting cards</a>, <a href="${esc(href('christmas-messages'))}" data-i18n="messages.newyear.moreLink2">Christmas messages for friends and family</a> <span data-i18n="messages.moreAnd">and</span> <a href="${esc(href('christmas-greeting-cards'))}" data-i18n="messages.newyear.moreLink3">free Christmas greeting cards</a>.</p>
    </div>
  </div>
</section>`;

    return layout({
        path: 'new-year-wishes',
        title: NEW_YEAR_TOTAL + ' Best New Year Wishes for 2027 | ' + SITE_NAME,
        description: NEW_YEAR_TOTAL + ' original New Year wishes for 2027: warm, funny and short messages for family, friends and coworkers. Send yours in a free animated e-card. 🎆🥂',
        ogImage: absFile('assets/img/og-new-year.png'),
        activeNav: 'new-year-wishes',
        schema: [schemaBreadcrumbs([{ name: 'New Year Wishes 2027', path: 'new-year-wishes' }])],
        content
    });
}

/* ---------------------------- Card page ------------------------------- */

function notFoundSectionHtml(opts) {
    const sponsored = opts.partner === false ? '' : sponsoredInline('🎁 Free gift', 'partner-inline-link');
    const sponsoredHtml = sponsored !== '' ? `\n        <span class="nf-sponsored">${sponsored}</span>` : '';
    return `<section class="section not-found-section"${opts.hidden ? ' hidden' : ''}${opts.id ? ` id="${esc(opts.id)}"` : ''}>
  <div class="container center-box not-found">
    <p class="nf-code" aria-hidden="true">404</p>
    <h1 class="not-found-heading" data-i18n="${esc(opts.headingKey || '')}">${esc(opts.heading)}</h1>
    <p class="not-found-text" data-i18n="${esc(opts.textKey || '')}">${esc(opts.text)}</p>
    <div class="cta-row">
      <a class="btn btn-gold" href="${esc(href(''))}" data-i18n="nf.backHome">🎄 Back to Home</a>
      <a class="btn btn-primary" href="${esc(href('create-greeting'))}" data-i18n="nf.createHoliday">Create a Holiday Greeting 🎁</a>${sponsoredHtml}
    </div>
    <p class="nf-hint" data-i18n="nf.hint">✨ Good to know: every card link stays live for ${EXPIRY_DAYS} days. Expired or unknown links land here.</p>
  </div>
</section>`;
}

function cardPage() {
    /* Card pages carry the sponsored link in the footer only. */
    const content = `
<div class="card-stage" id="card-stage">
  ${notFoundSectionHtml({
      id: 'card-not-found',
      hidden: true,
      partner: false,
      headingKey: 'nf.cardHeading',
      textKey: 'nf.cardText',
      heading: '🎁 This card has expired or never existed',
      text: 'The link may be mistyped, or the card has reached the end of its life. Greetings stay live for ' + EXPIRY_DAYS + ' days. Why not send a fresh one?'
  })}

  <div class="gift-gate card-part" id="gift-gate" hidden>
    <button type="button" class="gift-box" id="gift-box" aria-describedby="gift-hint">
      <span class="gift-art" aria-hidden="true">
        <span class="gift-body"><span class="gift-ribbon-v"></span></span>
        <span class="gift-lid"><span class="gift-lid-ribbon"></span><span class="gift-bow"></span></span>
      </span>
      <span class="gift-hint" id="gift-hint" data-i18n="card.giftHint">Tap to open your gift</span>
    </button>
    <span class="gift-progress" aria-hidden="true"><span class="gift-dot"></span><span class="gift-dot"></span><span class="gift-dot"></span></span>
    <a class="gift-skip" id="gift-skip" href="#card-title" data-i18n="card.giftSkip">Skip and show my card</a>
  </div>
  <p class="sr-only" id="gift-status" role="status" aria-live="polite" aria-atomic="true"></p>

  <article class="greeting-card card-part" aria-labelledby="card-title" hidden>
    <p class="card-decor" id="card-decor" aria-hidden="true"></p>
    <p class="card-eyebrow" id="card-eyebrow"></p>
    <h1 class="card-title" id="card-title" tabindex="-1"><span id="card-greeting"></span>, <span class="card-recipient" id="card-recipient"></span>!</h1>
    <p class="card-age" id="card-age" hidden></p>
    <span class="cake" id="card-cake" aria-hidden="true" hidden><i></i><i></i><i></i></span>
    <p class="card-message" id="card-message"></p>
    <p class="card-signoff" id="card-signoff"></p>
    ${countdownHtml('site', 'countdown-card')}
  </article>

  <div class="cta-row card-actions card-part" hidden>
    <a class="btn btn-gold" href="${esc(href('create-greeting'))}" data-i18n="card.createOwn">Create your own card 🎁</a>
    <a class="btn btn-ghost" href="${esc(href(''))}" data-i18n="card.backHome">Back to home 🎄</a>
  </div>
</div>`;

    return layout({
        path: 'card',
        title: 'A card for you 🎁 | ' + SITE_NAME,
        description: 'Open your personalized greeting card. Create and send your own free animated card in under a minute.',
        robots: 'noindex, follow',
        ogType: 'article',
        minimalHeader: true,
        bodyClass: 'page-card',
        theme: 'christmas',
        schema: [schemaBreadcrumbs([{ name: 'A holiday card', path: 'card' }])],
        extraScripts: `<script src="${esc(asset('assets/js/qr.js'))}" defer></script>`,
        content
    });
}

/* ---------------------------- 404 page -------------------------------- */

function notFoundPage() {
    const content = `
${notFoundSectionHtml({
    headingKey: 'nf.404heading',
    textKey: 'nf.404text',
    heading: "🎄🎆 Oops! Lost in the holiday rush",
    text: "Santa's sleigh and the New Year countdown both took a detour! The page you are looking for does not exist, or the card link has expired."
})}`;

    return layout({
        path: '404',
        canonicalPath: '404.html',
        title: 'Page Not Found 🎄🎆 | ' + SITE_NAME,
        description: "Santa's sleigh and the New Year countdown both took a detour! Head back home or create a holiday greeting card in under a minute.",
        robots: 'noindex, follow',
        schema: [schemaOrganization(), schemaWebsite()],
        content
    });
}

/* ---------------------------------------------------------------------- */
/* sitemap.xml, robots.txt, .nojekyll                                     */
/* ---------------------------------------------------------------------- */

function sitemapXml() {
    const today = new Date().toISOString().slice(0, 10);
    const pages = [
        ['', 'daily', '1.0'],
        ['birthday-greeting-cards', 'weekly', '0.9'],
        ['birthday-messages', 'weekly', '0.8'],
        ['christmas-greeting-cards', 'daily', '0.9'],
        ['new-year-greeting-cards', 'daily', '0.9'],
        ['create-greeting', 'weekly', '0.9'],
        ['christmas-messages', 'weekly', '0.8'],
        ['new-year-wishes', 'weekly', '0.8'],
        ['templates', 'weekly', '0.7'],
        ['about', 'monthly', '0.4'],
        ['contact', 'monthly', '0.3'],
        ['privacy', 'yearly', '0.2']
    ];
    const body = pages.map(([p, changefreq, priority]) => `  <url>
    <loc>${esc(absUrl(p))}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`).join('\n');
    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`;
}

function robotsTxt() {
    return [
        'User-agent: *',
        'Allow: /',
        'Disallow: ' + BASE + 'card/',
        '',
        'Sitemap: ' + SITE_URL + '/sitemap.xml',
        ''
    ].join('\n');
}

/* ---------------------------------------------------------------------- */
/* Write everything                                                       */
/* ---------------------------------------------------------------------- */

function write(relPath, contents) {
    const target = path.join(ROOT, relPath);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, contents, 'utf8');
    const kb = (Buffer.byteLength(contents, 'utf8') / 1024).toFixed(1);
    console.log('wrote ' + relPath + ' (' + kb + ' KB)');
}

const pages = [
    ['index.html', homePage()],
    ['create-greeting/index.html', createPage()],
    ['templates/index.html', templatesPage()],
    ['about/index.html', aboutPage()],
    ['privacy/index.html', privacyPage()],
    ['contact/index.html', contactPage()],
    ['birthday-greeting-cards/index.html', birthdayGreetingCardsPage()],
    ['birthday-messages/index.html', birthdayMessagesPage()],
    ['christmas-greeting-cards/index.html', christmasGreetingCardsPage()],
    ['new-year-greeting-cards/index.html', newYearGreetingCardsPage()],
    ['christmas-messages/index.html', christmasMessagesPage()],
    ['new-year-wishes/index.html', newYearWishesPage()],
    ['card/index.html', cardPage()],
    ['404.html', notFoundPage()]
];

pages.forEach(([rel, html]) => write(rel, html));
write('sitemap.xml', sitemapXml());
write('robots.txt', robotsTxt());
write('.nojekyll', '');
console.log('Done. ' + pages.length + ' pages written.');
