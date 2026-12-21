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
const SPONSORED_REL = 'sponsored nofollow noopener';

/** Plain sponsored link: new tab, rel="sponsored nofollow noopener", label text. */
function sponsoredLink(label, cls = '') {
    if (!SITE.partnerEnabled || !SITE.partnerUrl) {
        return '';
    }
    return `<a${cls ? ' class="' + esc(cls) + '"' : ''} href="${esc(SITE.partnerUrl)}" target="_blank" rel="${SPONSORED_REL}">${esc(label)}</a>`;
}

function sponsoredTag(text = SPONSORED_LABEL) {
    return `<span class="sponsored-tag">${esc(text)}</span>`;
}

/** Labeled link used in the header nav and the footer. */
function sponsoredInline(label, cls) {
    const link = sponsoredLink(label, cls);
    return link === '' ? '' : `${sponsoredTag()} ${link}`;
}

/**
 * Boxed placement for content pages. The label sits next to the link, and the
 * whole unit is hidden when the partner link is switched off.
 */
function sponsoredBoxHtml(extraClass = '', text = 'Browse holiday deals from our partner.') {
    const link = sponsoredLink('View offer', 'btn btn-gold btn-sm');
    if (link === '') {
        return '';
    }
    return `<aside class="sponsored-box${extraClass ? ' ' + extraClass : ''}" aria-label="Sponsored offer">
      ${sponsoredTag()}
      <p>${esc(text)}</p>
      ${link}
    </aside>`;
}

/**
 * One placement midway down a content page. Sits between two sections so it
 * is clearly separate from the page's own calls to action.
 */
function midPageSponsored() {
    const link = sponsoredLink('View offer', 'btn btn-gold btn-sm');
    if (link === '') {
        return '';
    }
    return `<section class="section-tight" aria-label="Sponsored offer">
  <div class="container">
    <div class="sponsored-box sponsored-banner">
      ${sponsoredTag()}
      <p>Looking for seasonal bargains? Explore holiday deals from our partner.</p>
      ${link}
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
        description: 'Create a free animated Christmas or New Year greeting card, get a unique shareable link and send it to friends and family.',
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

function breadcrumbsHtml(trail) {
    const items = [{ name: 'Home', path: '' }].concat(trail);
    const last = items.length - 1;
    return '<nav class="breadcrumbs" aria-label="Breadcrumb"><ol>' + items.map((item, i) => (
        i === last
            ? `<li aria-current="page">${esc(item.name)}</li>`
            : `<li><a href="${esc(href(item.path))}">${esc(item.name)}</a></li>`
    )).join('') + '</ol></nav>';
}

function previewCardHtml(tpl, wrapperClass = 'tpl-preview') {
    return `<div class="${esc(wrapperClass + ' tpl-' + tpl.slug)}">` +
        '<div class="preview-card">' +
        `<p class="preview-decor" aria-hidden="true">${esc(tpl.decor.join(' '))}</p>` +
        `<p class="preview-greeting">${esc(data.cardGreeting(tpl.mode))}</p>` +
        '<p class="preview-names">To someone special, from you ✨</p>' +
        '</div></div>';
}

function countdownHtml(mode, extraClass = '') {
    const cd = data.computeCountdown(mode, new Date());
    const classes = ('countdown ' + extraClass).trim();
    const units = [['days', 'days'], ['hours', 'hours'], ['minutes', 'mins'], ['seconds', 'secs']];
    const unitHtml = units.map(([key, name]) => {
        const value = key === 'days' ? String(cd.parts[key]) : String(cd.parts[key]).padStart(2, '0');
        return `<span class="countdown-unit"><strong data-unit="${key}">${esc(value)}</strong><small>${name}</small></span>`;
    }).join('');
    return `<div class="${esc(classes)}" data-countdown data-mode="${esc(mode)}" role="timer" aria-live="off">` +
        `<p class="countdown-label" data-countdown-label>${esc(cd.label)}</p>` +
        `<div class="countdown-units" data-countdown-units${cd.celebrate ? ' hidden' : ''}>${unitHtml}</div>` +
        '</div>';
}

function headerHtml(opts) {
    const activeNav = opts.activeNav || '';
    const minimal = !!opts.minimal;
    const headerTheme = opts.theme || 'christmas';
    const brand = `<a class="brand" href="${esc(href(''))}" aria-label="${esc(SITE_NAME)} home">` +
        '<span class="brand-emoji" aria-hidden="true">🎄</span>' +
        `<span class="brand-text">${esc(SITE_NAME)}</span>` +
        '<span class="brand-emoji" aria-hidden="true">🎆</span>' +
        '</a>';

    let inner;
    if (minimal) {
        inner = brand + `\n      <a class="btn btn-primary btn-sm header-cta" href="${esc(href('create-greeting'))}">Create your own card 🎁</a>`;
    } else {
        const links = [
            ['', 'Home', 'home'],
            ['christmas-greeting-cards', 'Christmas Cards', 'christmas-greeting-cards'],
            ['new-year-greeting-cards', 'New Year Cards', 'new-year-greeting-cards'],
            ['christmas-messages', 'Christmas Messages', 'christmas-messages'],
            ['new-year-wishes', 'New Year Wishes', 'new-year-wishes'],
            ['templates', 'Templates', 'templates'],
            ['about', 'About', 'about'],
            ['contact', 'Contact', 'contact']
        ].map(([p, label, key]) => `<a href="${esc(href(p))}"${activeNav === key ? ' class="is-active" aria-current="page"' : ''}>${label}</a>`).join('\n        ');

        const partnerNav = sponsoredInline('Special Offers', 'partner-nav-link');
        const sponsored = partnerNav !== ''
            ? `\n        <span class="nav-sponsored">${partnerNav}</span>`
            : '';

        inner = brand + '\n' +
            `      <a class="btn btn-primary btn-sm header-cta${activeNav === 'create' ? ' is-active' : ''}" href="${esc(href('create-greeting'))}">Create a Card 🎁</a>\n` +
            '      <nav class="site-nav" aria-label="Main navigation">\n' +
            `        ${links}${sponsored}\n` +
            '      </nav>';
    }

    return `<header class="site-header">
  <div class="container header-inner">
    ${inner}
  </div>
</header>`;
}

function footerHtml() {
    const footerPartner = sponsoredInline('Special Offers', 'partner-text-link');
    const offers = footerPartner !== ''
        ? `
    <nav class="footer-nav" aria-label="Sponsored">
      <p class="footer-heading">Offers</p>
      <span class="footer-sponsored">${footerPartner}</span>
    </nav>`
        : '';
    const disclosure = SITE.partnerEnabled
        ? '\n      <p class="footer-disclosure">Some links on this site are sponsored. We may earn a commission at no extra cost to you.</p>'
        : '';
    // Footer sponsor line on every page. This placement is written as plain
    // HTML, so it also shows if JavaScript is off. On card pages the game CSS
    // hides the whole sponsored footer line while the gift gate covers the page.
    const footerSponsorLine = sponsoredInline('Special Offers', 'partner-inline-link');
    const footerSponsor = footerSponsorLine !== ''
        ? `\n      <p class="footer-sponsor">${footerSponsorLine}</p>`
        : '';

    return `</main>

<footer class="site-footer" id="site-footer">
  <div class="container footer-inner">
    <div class="footer-brand">
      <p class="footer-logo"><span aria-hidden="true">🎄</span> ${esc(SITE_NAME)} <span aria-hidden="true">🎆</span></p>
      <p class="footer-tagline">${esc(SITE.tagline)}</p>
    </div>
    <nav class="footer-nav" aria-label="Create a card">
      <p class="footer-heading">Create</p>
      <a href="${esc(href('create-greeting'))}">Create a greeting card</a>
      <a href="${esc(href('templates'))}">Template gallery</a>
      <a href="${esc(href('christmas-greeting-cards'))}">Christmas greeting cards</a>
      <a href="${esc(href('new-year-greeting-cards'))}">New Year greeting cards</a>
    </nav>
    <nav class="footer-nav" aria-label="Greeting ideas">
      <p class="footer-heading">Ideas</p>
      <a href="${esc(href('christmas-messages'))}">Christmas messages</a>
      <a href="${esc(href('new-year-wishes'))}">New Year wishes 2027</a>
    </nav>
    <nav class="footer-nav" aria-label="Site links">
      <p class="footer-heading">Site</p>
      <a href="${esc(href(''))}">Home</a>
      <a href="${esc(href('about'))}">About</a>
      <a href="${esc(href('contact'))}">Contact</a>
      <a href="${esc(href('privacy'))}">Privacy</a>
    </nav>${offers}
  </div>
  <div class="container footer-bottom">
    <p>© ${new Date().getFullYear()} ${esc(SITE_NAME)}. ${esc(SITE.footerNote)}</p>${disclosure}${footerSponsor}
  </div>
</footer>

<script src="${esc(asset('assets/js/data.js'))}" defer></script>
<script src="${esc(asset('assets/js/main.js'))}" defer></script>
</body>
</html>
`;
}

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

    return `<!DOCTYPE html>
<html lang="en">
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
<meta name="theme-color" content="${theme === 'christmas' ? '#0d2818' : '#070b1f'}">
<link rel="icon" href="${esc(asset('assets/favicon.svg'))}" type="image/svg+xml">
<link rel="stylesheet" href="${esc(asset('assets/css/style.css'))}">
${jsonld(opts.schema)}
</head>
<body${bodyClass ? ` class="${esc(bodyClass)}"` : ''} data-theme="${esc(theme)}">
<a class="skip-link" href="#main">Skip to content</a>

${headerHtml({ activeNav: opts.activeNav, minimal: opts.minimalHeader, theme })}

<main id="main">
${opts.content}
${footerHtml()}`;
}

/* ---------------------------------------------------------------------- */
/* Page content                                                           */
/* ---------------------------------------------------------------------- */

const CHRISTMAS_TOTAL = data.countMessages(CHRISTMAS_GROUPS);
const NEW_YEAR_TOTAL = data.countMessages(NEW_YEAR_GROUPS);

/* ---------------------------- Home ----------------------------------- */

function homePage() {
    const showcaseSlugs = ['santa-letter', 'winter-wonderland', 'midnight-countdown', 'christmas-to-new-year'];

    const showcase = showcaseSlugs.map((slug) => {
        const tpl = data.templateBySlug(slug);
        if (!tpl) {
            return '';
        }
        return `        <article class="tpl-item">
          ${previewCardHtml(tpl)}
          <div class="tpl-info">
            <h3>${esc(tpl.emoji + ' ' + tpl.name)}</h3>
            <p>${esc(tpl.tagline)}</p>
            <span class="mode-badge">${esc(data.modeLabel(tpl.mode))}</span>
          </div>
          <div class="tpl-actions">
            <a class="btn btn-primary btn-sm" href="${esc(href('create-greeting', { template: slug }))}">Use this template 🎁</a>
          </div>
        </article>`;
    }).join('\n');

    const sponsoredBanner = midPageSponsored();

    const content = `
<section class="section hero">
  <div class="container hero-inner">
    <p class="hero-badge">🎄 Christmas → 🎆 New Year</p>
    <h1 class="hero-title">${esc(SITE.tagline)}</h1>
    <p class="hero-lead">Create a personalized, animated holiday card in under a minute. Pick a festive template, write your message and share one link with everyone you love. 🎁✨</p>
    <div class="hero-countdown">
      ${countdownHtml('site', 'countdown-hero')}
    </div>
    <div class="cta-row">
      <a class="btn btn-primary btn-lg" href="${esc(href('create-greeting'))}">Create Your Greeting Card 🎁</a>
      <a class="btn btn-gold btn-lg" href="${esc(href('templates'))}">See the Templates ✨</a>
    </div>
    <p class="hero-note">Free • No sign-up • Your card link stays live for ${EXPIRY_DAYS} days</p>
  </div>
</section>

<section class="section" id="how-it-works">
  <div class="container">
    <div class="section-head center-box">
      <h2>How it works</h2>
      <p class="section-lead">Three little steps and your holiday greeting is on its way. ✨</p>
    </div>
    <div class="steps">
      <article class="step-card">
        <span class="step-num">1</span>
        <h3>Pick a template &amp; write 🎁</h3>
        <p>Choose a Christmas, New Year or combined "Christmas to New Year" design. Add the recipient's name, your name and your message.</p>
      </article>
      <article class="step-card">
        <span class="step-num">2</span>
        <h3>Get your unique link 🔗</h3>
        <p>Your card is packed into a private link, with no account and no database. It stays live for ${EXPIRY_DAYS} days, so Christmas cards keep working right into February.</p>
      </article>
      <article class="step-card">
        <span class="step-num">3</span>
        <h3>Share the joy 🎆</h3>
        <p>Send the link by text, email or chat. Your recipient opens an animated card with snow or fireworks and a countdown to the big day.</p>
      </article>
    </div>
  </div>
</section>
${sponsoredBanner}
<section class="section" id="templates">
  <div class="container">
    <div class="section-head center-box">
      <h2>A template for every wish</h2>
      <p class="section-lead">Four Christmas designs, four New Year designs and one that blends both holidays. Every card is animated and mobile-friendly.</p>
    </div>
    <div class="template-grid">
${showcase}
    </div>
    <div class="cta-row section-cta">
      <a class="btn btn-ghost" href="${esc(href('templates'))}">Browse all 9 templates ✨</a>
      <a class="btn btn-gold" href="${esc(href('create-greeting'))}">Start Your Card Now 🎁</a>
    </div>
  </div>
</section>

<section class="section" id="ideas">
  <div class="container">
    <div class="section-head center-box">
      <h2>Holiday cards, messages and wishes</h2>
      <p class="section-lead">Everything you need to send a thoughtful greeting, from a blank card to ready-made words.</p>
    </div>
    <div class="template-grid">
      <article class="tpl-item">
        <div class="tpl-info">
          <h3>🎄 Free Christmas greeting cards</h3>
          <p>How animated Christmas e-cards work, ideas for everyone on your list and answers to common questions.</p>
        </div>
        <div class="tpl-actions"><a class="btn btn-gold btn-sm" href="${esc(href('christmas-greeting-cards'))}">Christmas e-cards</a></div>
      </article>
      <article class="tpl-item">
        <div class="tpl-info">
          <h3>🎆 Free New Year greeting cards</h3>
          <p>Send a Happy New Year 2027 card with fireworks, champagne gold and a live countdown to midnight.</p>
        </div>
        <div class="tpl-actions"><a class="btn btn-gold btn-sm" href="${esc(href('new-year-greeting-cards'))}">New Year e-cards</a></div>
      </article>
      <article class="tpl-item">
        <div class="tpl-info">
          <h3>💌 ${CHRISTMAS_TOTAL} Christmas messages</h3>
          <p>Original Christmas messages for family, friends, coworkers and more. Tap once to add one to your card.</p>
        </div>
        <div class="tpl-actions"><a class="btn btn-gold btn-sm" href="${esc(href('christmas-messages'))}">Christmas messages</a></div>
      </article>
      <article class="tpl-item">
        <div class="tpl-info">
          <h3>🥂 ${NEW_YEAR_TOTAL} New Year wishes 2027</h3>
          <p>Warm, funny and short New Year wishes for 2027, grouped by recipient and ready to send.</p>
        </div>
        <div class="tpl-actions"><a class="btn btn-gold btn-sm" href="${esc(href('new-year-wishes'))}">New Year wishes 2027</a></div>
      </article>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="cta-panel center-box">
      <h2>Ready to make someone smile? 🎄</h2>
      <p>It takes less than a minute. Write your message, share the link and let the snow fall or the fireworks fly. 🎆</p>
      <div class="cta-row">
        <a class="btn btn-gold btn-lg" href="${esc(href('create-greeting'))}">Create Your Greeting Card 🎁</a>
      </div>
    </div>
  </div>
</section>`;

    return layout({
        path: '',
        title: 'Free Christmas & New Year E-Cards | ' + SITE_NAME,
        description: 'Create a free animated Christmas or New Year greeting card online. Add your message, get a unique link and send joy in under a minute. Free! 🎄🎆✨',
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
                <span class="pick-decor" aria-hidden="true">${esc(tpl.decor.join(' '))}</span>
                <span class="pick-greeting">${esc(data.cardGreeting(tpl.mode))}</span>
              </span>
              <span class="pick-info">
                <strong>${esc(tpl.emoji + ' ' + tpl.name)}</strong>
                <small>${esc(tpl.tagline)}</small>
                <span class="mode-badge">${esc(data.modeLabel(tpl.mode))}</span>
              </span>
            </label>`;
}

function createPage() {
    const pickers = TEMPLATES.map((tpl) => pickCardHtml(tpl, tpl.slug === 'santa-letter')).join('\n');
    const sponsorBox = sponsoredBoxHtml('', 'Before you go: browse holiday deals from our partner.');

    const content = `
<section class="section page-head">
  <div class="container">
    <div class="center-box">
      ${breadcrumbsHtml([{ name: 'Create a Greeting Card', path: 'create-greeting' }])}
      <p class="eyebrow">🎁 Free • No sign-up</p>
      <h1>Create Your Holiday Greeting Card</h1>
      <p class="lead">Pick a template, write your message and get a unique link to share. It takes less than a minute. ✨</p>
    </div>
  </div>
</section>

<section class="section section-tight">
  <div class="container">
    <div class="alert alert-error" id="form-errors" role="alert" hidden>
      <strong>Almost there! Please fix the following:</strong>
      <ul id="form-error-list"></ul>
    </div>

    <noscript>
      <div class="alert alert-error" role="alert">
        <strong>The card maker needs JavaScript.</strong>
        <p>Your browser builds the card link itself, so JavaScript must be on. Please turn it on and reload this page.</p>
      </div>
    </noscript>

    <form class="form-card" id="create-form" method="get" action="${esc(href('create-greeting'))}" novalidate>
      <div class="hp-field" aria-hidden="true">
        <label for="website">Leave this field empty</label>
        <input type="text" id="website" name="website" tabindex="-1" autocomplete="off">
      </div>

      <fieldset class="form-field">
        <legend>1. Choose a template <span class="req" aria-hidden="true">*</span></legend>
        <div class="mode-tabs" data-mode-tabs="#template-picker" role="tablist" aria-label="Seasonal mode">
          <button type="button" class="mode-tab" data-mode-filter="christmas" role="tab" aria-selected="true">🎄 Christmas</button>
          <button type="button" class="mode-tab" data-mode-filter="newyear" role="tab" aria-selected="false">🎆 New Year</button>
        </div>
        <div class="template-picker" id="template-picker" data-initial-mode="christmas">
${pickers}
        </div>
        <p class="field-error" data-error="template" hidden></p>
      </fieldset>

      <div class="form-grid">
        <div class="form-field">
          <label for="recipient_name">2. To (recipient's name) <span class="req" aria-hidden="true">*</span></label>
          <input type="text" id="recipient_name" name="recipient_name" value="" maxlength="40" required autocomplete="off" placeholder="e.g. Mia">
          <p class="field-error" data-error="recipient_name" hidden></p>
        </div>
        <div class="form-field">
          <label for="sender_name">3. From (your name) <span class="req" aria-hidden="true">*</span></label>
          <input type="text" id="sender_name" name="sender_name" value="" maxlength="40" required autocomplete="name" placeholder="e.g. Alex">
          <p class="field-error" data-error="sender_name" hidden></p>
        </div>
      </div>

      <div class="form-field">
        <label for="message">4. Your holiday message <span class="req" aria-hidden="true">*</span></label>
        <textarea id="message" name="message" rows="6" maxlength="600" required data-counter-input="#message-counter" placeholder="Write something warm and personal... 🎄"></textarea>
        <p class="field-error" data-error="message" hidden></p>
        <div class="field-foot">
          <span class="field-hint">New lines are kept. Emoji are welcome! ✨</span>
          <span class="field-counter" id="message-counter" aria-live="polite"></span>
        </div>
      </div>

      <div class="cta-row form-actions">
        <button type="submit" class="btn btn-primary btn-lg">Create My Card 🎁</button>
      </div>
      <p class="form-note center-text">Your card link stays live for ${EXPIRY_DAYS} days. Share it with anyone you like. 🔗</p>
    </form>
${sponsorBox}
  </div>
</section>`;

    return layout({
        path: 'create-greeting',
        title: 'Free Christmas & New Year Card Maker | ' + SITE_NAME,
        description: 'Create a free personalized Christmas card online in under a minute. Pick a template, write a holiday message and share your card with one link. 🎄🎆',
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
            <h3>${esc(tpl.emoji + ' ' + tpl.name)}</h3>
            <p>${esc(tpl.tagline)}</p>
            <span class="mode-badge">${esc(data.modeLabel(tpl.mode))}</span>
          </div>
          <div class="tpl-actions">
            <a class="btn btn-primary btn-sm" href="${esc(href('create-greeting', { template: tpl.slug }))}">Use this template 🎁</a>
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
    <p class="eyebrow">✨ 9 animated designs</p>
    <h1>Christmas &amp; New Year Card Templates</h1>
    <p class="lead">Four Christmas designs with falling snow, four New Year designs with fireworks, and one combined "Christmas to New Year" card that celebrates both holidays. Every template is free and works on phones and computers.</p>
  </div>
</section>

<section class="section section-tight">
  <div class="container">
    <div class="gallery-toolbar">
      <div class="mode-tabs" data-mode-tabs="#gallery-grid" role="tablist" aria-label="Filter templates by seasonal mode">
        <button type="button" class="mode-tab" data-mode-filter="christmas" role="tab" aria-selected="true">🎄 Christmas</button>
        <button type="button" class="mode-tab" data-mode-filter="newyear" role="tab" aria-selected="false">🎆 New Year</button>
      </div>
      <p class="field-hint">The combined 🎄🎆 design appears in both tabs.</p>
    </div>

    <div class="template-grid" id="gallery-grid">
${items}
    </div>

    <div class="cta-row section-cta">
      <a class="btn btn-gold btn-lg" href="${esc(href('create-greeting'))}">Create Your Greeting Card 🎁</a>
    </div>
  </div>
</section>`;

    return layout({
        path: 'templates',
        title: 'Christmas & New Year Card Templates | ' + SITE_NAME,
        description: 'Browse 9 free animated greeting card templates: 4 Christmas, 4 New Year and a combined Christmas to New Year design. Pick one and send joy in a minute. 🎄🎆',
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
    <p class="eyebrow">🎄🎆 About us</p>
    <h1>About ChristmasToNewYear</h1>
    <p class="lead">A tiny, free tool for one big feeling: letting the people you love know you are thinking of them at Christmas and the New Year.</p>
  </div>
</section>

<section class="section section-tight">
  <div class="container">
    <div class="article">
      <h2>Why we built it</h2>
      <p>Paper cards are lovely, but stamps cost money and time. Big greeting apps want an account, an app install or a subscription. We wanted something simpler: write a short message, pick a pretty template, and share one link in a text, an email or a group chat. That is the whole idea behind ${esc(SITE_NAME)}.</p>

      <h2>How it works</h2>
      <ol>
        <li><strong>Pick a template.</strong> Choose one of four Christmas designs, four New Year designs, or the combined "Christmas to New Year" card.</li>
        <li><strong>Write your message.</strong> Add the recipient's name, your name and up to 600 characters of holiday cheer. Emoji are welcome.</li>
        <li><strong>Share your link.</strong> Your card link looks like <code>/ChristmasToNewYear/card/#d=…</code> and carries the whole card inside it. Anyone who opens it sees an animated card with snow or fireworks and a live countdown to the holiday.</li>
      </ol>

      <h2>Made for both holidays</h2>
      <p>Christmas and New Year sit side by side on the calendar, so the site has two seasonal modes. Christmas cards use deep red, pine green and gold with gentle falling snow. New Year cards use midnight navy, champagne gold and a hot pink accent with fireworks. The combined template blends the two, so one card can carry your wishes from Christmas Day all the way to the ball drop.</p>

      <h2>Simple on purpose</h2>
      <ul>
        <li><strong>Free and no sign-up.</strong> You do not need an account to create or open a card.</li>
        <li><strong>Cards expire automatically.</strong> Every card stays live for ${EXPIRY_DAYS} days. The expiry date travels inside the link, and the card page checks it and shows a friendly expired message after that. A Christmas card made in December stays live into February, covering both holidays.</li>
        <li><strong>No tracking, no ad networks.</strong> There are no accounts, no cookies, no analytics scripts, no ad networks and no third-party fonts. Your card is built in your browser and nothing is stored on a server.</li>
        <li><strong>Fast on any phone.</strong> The pages are light, the animations are optional and everything works with a screen reader.</li>
      </ul>

      <h2>Say hello</h2>
      <p>Questions, ideas or a template you would love to see? Use the <a href="${esc(href('contact'))}">contact page</a> to send us a note. 🎁</p>

      <div class="cta-row">
        <a class="btn btn-primary" href="${esc(href('create-greeting'))}">Create a Holiday Greeting 🎁</a>
        <a class="btn btn-gold" href="${esc(href('templates'))}">Browse Templates ✨</a>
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
    <p class="eyebrow">🔒 Privacy</p>
    <h1>Privacy Policy</h1>
    <p class="lead">Short version: the site has no accounts, no cookies and no database. A greeting card lives inside its own link, and the link stops working after ${EXPIRY_DAYS} days.</p>
  </div>
</section>

<section class="section section-tight">
  <div class="container">
    <div class="article">
      <p><em>Last updated: December 21, 2026</em></p>

      <h2>The short version</h2>
      <p>${esc(SITE_NAME)} is a static website. It has no server of its own, no database, no accounts and no cookies. A greeting card is not stored anywhere: the whole card is packed into the link that you share.</p>

      <h2>What is inside a card link</h2>
      <p>When you create a card, your browser packs the recipient's name, your name, your message, the chosen template, the theme and the expiry time into the link, after the <code>#</code> symbol. That part of the link is never sent to a server when you open the page: the card page reads it in your browser and draws the card. That is why the link is long.</p>

      <h2>Who can see a card</h2>
      <p>Anyone who has the link can open the card, because the card travels inside it. The card page is marked noindex and is not listed on the site. Treat the link like you would treat the message itself, and do not write anything private or sensitive in a card.</p>

      <h2>How long a card lasts</h2>
      <p>Every card link is valid for ${EXPIRY_DAYS} days. The expiry date is stored inside the link and the card page checks it in your browser. After that date the link shows a friendly expired-card message. To remove a card before it expires, delete or replace the link you shared.</p>

      <h2>What we do not do</h2>
      <ul>
        <li>No user accounts and no passwords.</li>
        <li>No first-party cookies, no analytics, no tracking pixels and no ad networks on our pages.</li>
        <li>No third-party fonts, scripts or embeds. Everything on our pages loads from this site. The only third-party link is the sponsored link described below.</li>
        <li>No selling or sharing of personal data.</li>
      </ul>

      <h2>Hosting and server logs</h2>
      <p>This site is hosted on GitHub Pages. Like almost every website, the hosting provider records standard request logs (IP address, time, requested page and browser type) for security and troubleshooting. Read the GitHub privacy statement for details on how GitHub handles this data.</p>

      <h2>Contact messages</h2>
      <p>The contact form does not store anything on this site. When you press send, the form opens your own email app with the message ready to send, or posts the message to Formspree if the site owner has turned that option on. Your email app or Formspree delivers the message to the site owner so they can reply.</p>

      <h2>Advertising and third-party links</h2>
      <p>The site is free because some pages carry a sponsored link to an external partner. We do not run our own ad network and we do not use advertising cookies.</p>
      <ul>
        <li><strong>Where the link is.</strong> The sponsored link is in the footer of every page. It also appears once midway down some content pages. On card pages it sits in the footer only, far from the greeting and the share buttons.</li>
        <li><strong>How it opens.</strong> A sponsored link is a plain link. It opens the partner site in a new tab only when you click it. It never opens by itself, never opens a pop-up and never opens when you click somewhere else.</li>
        <li><strong>What the partner can see.</strong> We do not send your name, message or card link to the partner. When you open a sponsored link, the partner site is outside our control and may use its own cookies or track your visit under its own privacy policy and terms.</li>
        <li><strong>Money.</strong> We may earn a commission when someone buys through a sponsored link, at no extra cost to you.</li>
      </ul>
      <p>This page also explains why the card itself carries no advertising inside the link you share.</p>

      <h2>Children</h2>
      <p>The site is not directed at children under 13, and we do not knowingly collect personal information from them.</p>

      <h2>Your choices</h2>
      <p>Because cards are not stored on a server, we cannot read or delete a card for you: to remove a card, delete the link you shared. To ask about an email you sent, use the <a href="${esc(href('contact'))}">contact page</a>.</p>

      <h2>Changes to this policy</h2>
      <p>If this policy changes, we will update the date at the top of this page.</p>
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
    const content = `
<section class="section page-head">
  <div class="container center-box">
    ${breadcrumbsHtml([{ name: 'Contact', path: 'contact' }])}
    <p class="eyebrow">💌 Contact</p>
    <h1>Contact ChristmasToNewYear</h1>
    <p class="lead">Found a bug, have an idea for a template, or need help with a card link? Send us a note and we will reply as soon as we can.</p>
  </div>
</section>

<section class="section section-tight">
  <div class="container">
    <div class="alert alert-info" id="contact-status" role="status" hidden></div>

    <form class="form-card" id="contact-form" method="post" action="mailto:${esc(email)}" enctype="text/plain" novalidate>
      <div class="form-grid">
        <div class="form-field">
          <label for="name">Your name <span class="req" aria-hidden="true">*</span></label>
          <input type="text" id="name" name="name" value="" maxlength="80" required autocomplete="name">
          <p class="field-error" data-error="name" hidden></p>
        </div>
        <div class="form-field">
          <label for="email">Your email <span class="req" aria-hidden="true">*</span></label>
          <input type="email" id="email" name="email" value="" maxlength="190" required autocomplete="email">
          <p class="field-error" data-error="email" hidden></p>
        </div>
      </div>

      <div class="form-field">
        <label for="subject">Subject <span class="req" aria-hidden="true">*</span></label>
        <input type="text" id="subject" name="subject" value="" maxlength="120" required>
        <p class="field-error" data-error="subject" hidden></p>
      </div>

      <div class="form-field">
        <label for="message">Message <span class="req" aria-hidden="true">*</span></label>
        <textarea id="message" name="message" rows="6" maxlength="3000" required data-counter-input="#contact-counter"></textarea>
        <p class="field-error" data-error="message" hidden></p>
        <div class="field-foot">
          <span class="field-hint">We only use your email to reply to this message.</span>
          <span class="field-counter" id="contact-counter" aria-live="polite"></span>
        </div>
      </div>

      <div class="cta-row form-actions">
        <button type="submit" class="btn btn-primary btn-lg">Send Message 💌</button>
      </div>
      <p class="form-note center-text">This form does not store anything on this site. Press send and your email app opens with your message ready to go. You can also write to <a href="mailto:${esc(email)}">${esc(email)}</a> directly.</p>
    </form>

    <p class="form-note center-text">Prefer email? Write to <a href="mailto:${esc(email)}">${esc(email)}</a>.</p>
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
          <summary>${esc(faq.q)}</summary>
          <div class="faq-answer"><p>${esc(faq.a)}</p></div>
        </details>`).join('\n');

    const ctaUrl = href('create-greeting', { theme: 'christmas', template: 'santa-letter' });

    const content = `
<section class="section page-head">
  <div class="container">
    <div class="center-box">
      ${breadcrumbsHtml([{ name: 'Christmas Greeting Cards', path: 'christmas-greeting-cards' }])}
      <p class="eyebrow">🎄 Christmas e-cards</p>
      <h1>Free Christmas Greeting Cards to Send Online</h1>
      <p class="lead">Send a personalized Christmas e-card with falling snow, your own message and one shareable link. No sign-up, no postage and no waiting for the postman. 🎁</p>
      <div class="cta-row">
        <a class="btn btn-primary btn-lg" href="${esc(ctaUrl)}">Create a Christmas Card 🎄</a>
        <a class="btn btn-gold btn-lg" href="#faq">Read the FAQ ✨</a>
      </div>
    </div>
  </div>
</section>

<section class="section section-tight">
  <div class="container">
    <div class="article">
      <p>Christmas is the season for warm words, and a greeting card is still one of the kindest ways to say "I am thinking of you". A digital Christmas card is just as personal as paper, but it arrives in seconds, costs nothing and can carry a little animation: gentle snow, a glowing greeting and a live countdown to the big day. ChristmasToNewYear makes free Christmas greeting cards that look lovely on any phone, tablet or computer.</p>

      <h2>How to send a Christmas greeting card in three steps</h2>
      <ol>
        <li><strong>Pick a Christmas template.</strong> Choose Santa's Letter for a classic red-and-green look, Winter Wonderland for frosty whites and pines, Cozy Fireplace for candlelit warmth or Golden Bells for pine green and gold. You can also pick the combined <a href="${esc(href('templates'))}">Christmas to New Year template</a> if you want one card to cover both holidays.</li>
        <li><strong>Write your message.</strong> Add the recipient's name, your name and up to 600 characters of your own words. Short and sweet works. Funny works. A line from the heart works best. Need help? Browse our <a href="${esc(href('christmas-messages'))}">Christmas messages for friends and family</a> and tap "Use this message" to fill the form for you.</li>
        <li><strong>Share your link.</strong> Press the button and you land on your finished card with a share panel. Copy the link or send it in one tap to WhatsApp, Facebook, X or email. Your recipient opens the card and sees their name in lights.</li>
      </ol>

      <h2>Animated Christmas e-cards with falling snow</h2>
      <p>Every Christmas card on the site is animated. Snowflakes drift across the screen while the greeting appears in a design that matches the template you chose. The card also shows how many days are left until Christmas, counting down in days, hours, minutes and seconds. On December 25 the card says "Merry Christmas!" and then turns its attention to New Year. If a visitor prefers less motion, the animation switches off automatically for anyone whose device asks for reduced motion.</p>

      <h2>Christmas card ideas for everyone on your list</h2>
      <p>A Christmas card sounds better when it sounds like you. Here are a few directions to try:</p>
      <ul>
        <li><strong>For family:</strong> mention a tradition only you share, like the long dinner, the board game that always ends in laughter or Grandma's cookies.</li>
        <li><strong>For friends:</strong> thank them for a year of inside jokes and late-night talks, and wish them a cozy break.</li>
        <li><strong>For coworkers:</strong> keep it warm and simple: a calm holiday, a quiet inbox and a brilliant new year.</li>
        <li><strong>For a faithful or reflective tone:</strong> focus on hope, peace and light.</li>
        <li><strong>For a laugh:</strong> a playful one-liner about cookies, socks or Santa's list works every time.</li>
      </ul>
      <p>Our <a href="${esc(href('christmas-messages'))}">Christmas message library</a> has ready-made examples for each of these ideas, grouped by recipient.</p>

      <h2>Why send a digital holiday card?</h2>
      <ul>
        <li><strong>It is a true last-minute Christmas card.</strong> Create it on Christmas Eve and the link works the moment you send it.</li>
        <li><strong>No postage, no printing, no stamps.</strong> One link reaches family across the country or across the world.</li>
        <li><strong>It stays live after the big day.</strong> Cards remain open for ${EXPIRY_DAYS} days, so a Christmas card made in December keeps working through New Year and into early February.</li>
        <li><strong>No sign-up and no tracking.</strong> There are no accounts, no cookies and no analytics scripts. Your card is built in your browser from the link itself.</li>
        <li><strong>Personalized Christmas cards online, made simple.</strong> Two names, one message and a template of your choice. That is all it takes.</li>
      </ul>

      <div class="cta-panel center-box">
        <h2>Send your Christmas greetings online 🎄</h2>
        <p>Write it, preview it, share it. Your free animated Christmas e-card is ready in under a minute.</p>
        <div class="cta-row">
          <a class="btn btn-gold btn-lg" href="${esc(ctaUrl)}">Create Your Christmas Card 🎁</a>
          <a class="btn btn-ghost" href="${esc(href('christmas-messages'))}">Browse Christmas Messages ✨</a>
        </div>
      </div>

      <h2 id="faq">Frequently asked questions about Christmas e-cards</h2>
      <div class="faq-list">
${faqHtml}
      </div>

      <p class="more-links">Planning ahead for the new year? See our <a href="${esc(href('new-year-greeting-cards'))}">free New Year greeting cards</a> and <a href="${esc(href('new-year-wishes'))}">New Year wishes 2027</a>, or browse the full <a href="${esc(href('templates'))}">template gallery</a>.</p>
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
          <summary>${esc(faq.q)}</summary>
          <div class="faq-answer"><p>${esc(faq.a)}</p></div>
        </details>`).join('\n');

    const ctaUrl = href('create-greeting', { theme: 'newyear', template: 'midnight-countdown' });

    const content = `
<section class="section page-head">
  <div class="container">
    <div class="center-box">
      ${breadcrumbsHtml([{ name: 'New Year Greeting Cards', path: 'new-year-greeting-cards' }])}
      <p class="eyebrow">🎆 New Year e-cards</p>
      <h1>Free New Year Greeting Cards for 2027</h1>
      <p class="lead">Count down to midnight with a personalized New Year e-card. Fireworks, champagne gold, your wishes for 2027 and one link to share with everyone you love. 🥂</p>
      <div class="cta-row">
        <a class="btn btn-primary btn-lg" href="${esc(ctaUrl)}">Create a New Year Card 🎆</a>
        <a class="btn btn-gold btn-lg" href="#faq">Read the FAQ ✨</a>
      </div>
    </div>
  </div>
</section>

<section class="section section-tight">
  <div class="container">
    <div class="article">
      <p>New Year's Eve is loud, bright and over in a blink. A greeting card lets you hold on to the feeling a little longer and tell someone how much you hope for their year ahead. ChristmasToNewYear makes free New Year greeting cards for 2027 that arrive instantly, cost nothing and look like a little celebration on the screen: midnight navy, champagne gold and fireworks that burst above your message.</p>

      <h2>How to send a Happy New Year 2027 card</h2>
      <ol>
        <li><strong>Choose a New Year template.</strong> Midnight Countdown keeps it classic with navy and gold, Champagne Toast adds silver sparkle, Firework Finale fills the sky with bursts of pink and gold, and Neon Midnight brings a bold hot pink glow. The combined <a href="${esc(href('templates'))}">Christmas to New Year template</a> blends snow and fireworks for one card that covers both holidays.</li>
        <li><strong>Write your New Year wishes.</strong> Add the recipient's name, your name and up to 600 characters for 2027. A short wish is perfect. A funny resolution or a heartfelt thank-you for the past year works even better. Our <a href="${esc(href('new-year-wishes'))}">New Year wishes 2027 page</a> has ready-to-use messages you can drop into the form in one tap.</li>
        <li><strong>Share the link.</strong> Copy your card link or send it straight to WhatsApp, Facebook, X or email. Send it before midnight as a countdown, or on January 1 as the first hello of the year.</li>
      </ol>

      <h2>Fireworks, gold and a live countdown to midnight</h2>
      <p>Every New Year card is animated. Fireworks launch and bloom across the screen in champagne gold, silver and hot pink while the card counts down to January 1 in days, hours, minutes and seconds. On New Year's Day the countdown gives way to "Happy New Year!" and the celebration stays on screen. Visitors who prefer less motion get a calm, still version automatically.</p>

      <h2>New Year card ideas for 2027</h2>
      <ul>
        <li><strong>For family:</strong> thank them for the year that is ending and wish for health, laughter and more dinners together in 2027.</li>
        <li><strong>For friends:</strong> raise a glass to the memories you made in 2026 and to the adventures waiting in 2027.</li>
        <li><strong>For coworkers:</strong> keep it kind and upbeat: calm calendars, great projects and early finishes.</li>
        <li><strong>For a hopeful, reflective tone:</strong> wish for peace, grace and quiet joy in the new year.</li>
        <li><strong>For a laugh:</strong> a playful line about resolutions, snooze buttons or the gym membership you never use.</li>
      </ul>
      <p>Find a ready-made message for each idea in our <a href="${esc(href('new-year-wishes'))}">New Year wishes 2027 library</a>.</p>

      <h2>Why send a digital New Year e-card?</h2>
      <ul>
        <li><strong>Perfect at midnight.</strong> Create it in seconds and send it the moment the clock strikes twelve.</li>
        <li><strong>No postage and no printing.</strong> One link reaches friends and family anywhere in the world.</li>
        <li><strong>It stays open after the party.</strong> Every card remains live for ${EXPIRY_DAYS} days, so a New Year card made on December 31 works all through January.</li>
        <li><strong>No sign-up and no tracking.</strong> Just a simple form that builds your card in the browser. There are no analytics and nothing is stored on a server.</li>
        <li><strong>Personal and private.</strong> Your card lives on its own link, is not listed on the site and is kept out of search results.</li>
      </ul>

      <div class="cta-panel center-box">
        <h2>Send your New Year greetings online 🎆</h2>
        <p>Three steps, one link and a sky full of fireworks for someone you love. Your free 2027 e-card is a minute away.</p>
        <div class="cta-row">
          <a class="btn btn-gold btn-lg" href="${esc(ctaUrl)}">Create Your New Year Card 🥂</a>
          <a class="btn btn-ghost" href="${esc(href('new-year-wishes'))}">Browse New Year Wishes ✨</a>
        </div>
      </div>

      <h2 id="faq">Frequently asked questions about New Year e-cards</h2>
      <div class="faq-list">
${faqHtml}
      </div>

      <p class="more-links">Still sending Christmas cards too? Visit our <a href="${esc(href('christmas-greeting-cards'))}">free Christmas greeting cards</a> page and <a href="${esc(href('christmas-messages'))}">Christmas messages</a> library, or see all designs in the <a href="${esc(href('templates'))}">template gallery</a>.</p>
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
        const cards = group.items.map((text) => `            <article class="message-card">
                <blockquote>${esc(text)}</blockquote>
                <a class="btn btn-gold btn-sm" href="${esc(href('create-greeting', { theme: opts.theme, template: opts.template, message: text }))}">Use this message<span class="sr-only"> (${esc(group.label)})</span> ${opts.emoji}</a>
              </article>`).join('\n');
        return `        <section class="message-group" id="group-${esc(key)}">
          <h2>${esc(group.label)}</h2>
          <p>${esc(group.intro)}</p>
          <div class="message-grid">
${cards}
          </div>
        </section>`;
    }).join('\n');
}

function christmasMessagesPage() {
    const ctaUrl = href('create-greeting', { theme: 'christmas', template: 'santa-letter' });
    const groupsHtml = messageGroupsHtml(CHRISTMAS_GROUPS, { theme: 'christmas', template: 'santa-letter', emoji: '🎁' });

    const content = `
<section class="section page-head">
  <div class="container">
    <div class="center-box">
      ${breadcrumbsHtml([{ name: 'Christmas Messages', path: 'christmas-messages' }])}
      <p class="eyebrow">💌 ${CHRISTMAS_TOTAL} original messages</p>
      <h1>Christmas Messages for Friends &amp; Family</h1>
      <p class="lead">Find the right words for your Christmas card, then send them in a free animated card with falling snow. Tap "Use this message" and the card maker opens with your chosen words already filled in. 🎁</p>
      <div class="cta-row">
        <a class="btn btn-primary btn-lg" href="${esc(ctaUrl)}">Create a Christmas Card 🎄</a>
        <a class="btn btn-gold btn-lg" href="${esc(href('christmas-greeting-cards'))}">Free Christmas E-Cards ✨</a>
      </div>
    </div>
  </div>
</section>

<section class="section section-tight">
  <div class="container">
    <div class="article">
      <p>Sometimes the hardest part of sending a Christmas card is knowing what to write. This page gives you ${CHRISTMAS_TOTAL} original Christmas messages for family, friends, coworkers and everyone in between. Each one is free to use and fits inside a ChristmasToNewYear card. They work just as well in a text message, an email or a paper card. Swap in a name, add an emoji or mix two messages together to make it sound like you.</p>
      <p><strong>How to use a message:</strong> press "Use this message" under the one you like. The card maker opens with the text in the message box. Then add the recipient's name and your own name, pick a template and share your link. You can edit the message as much as you like before you send it.</p>

${groupsHtml}

      <div class="cta-panel center-box">
        <h2>Turn your message into a card 🎄</h2>
        <p>Pick a Christmas template, paste your favourite message and share one link. It takes less than a minute and costs nothing.</p>
        <div class="cta-row">
          <a class="btn btn-gold btn-lg" href="${esc(ctaUrl)}">Create Your Christmas Card 🎁</a>
          <a class="btn btn-ghost" href="${esc(href('templates'))}">See All Templates ✨</a>
        </div>
      </div>

      <p class="more-links">More holiday ideas: <a href="${esc(href('christmas-greeting-cards'))}">free Christmas greeting cards</a>, <a href="${esc(href('new-year-wishes'))}">New Year wishes 2027</a> and <a href="${esc(href('new-year-greeting-cards'))}">free New Year greeting cards</a>.</p>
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
    const groupsHtml = messageGroupsHtml(NEW_YEAR_GROUPS, { theme: 'newyear', template: 'midnight-countdown', emoji: '🥂' });

    const content = `
<section class="section page-head">
  <div class="container">
    <div class="center-box">
      ${breadcrumbsHtml([{ name: 'New Year Wishes 2027', path: 'new-year-wishes' }])}
      <p class="eyebrow">🥂 ${NEW_YEAR_TOTAL} original wishes for 2027</p>
      <h1>New Year Wishes 2027 for Friends &amp; Family</h1>
      <p class="lead">Start 2027 with the right words. Pick a wish for family, friends, coworkers or your whole group chat, then send it in a free animated New Year card with fireworks. Tap "Use this message" to open the card maker with the text ready to go. 🎆</p>
      <div class="cta-row">
        <a class="btn btn-primary btn-lg" href="${esc(ctaUrl)}">Create a New Year Card 🎆</a>
        <a class="btn btn-gold btn-lg" href="${esc(href('new-year-greeting-cards'))}">Free New Year E-Cards ✨</a>
      </div>
    </div>
  </div>
</section>

<section class="section section-tight">
  <div class="container">
    <div class="article">
      <p>The clock is counting down to 2027, and a short, thoughtful message is the easiest gift you can give. This page collects ${NEW_YEAR_TOTAL} original New Year wishes for 2027, grouped by who you are writing to. Every wish is free to use and fits inside a ChristmasToNewYear card. You can also paste one into a text, a social post or a paper card. Change a name, add an emoji or blend two wishes to make it your own.</p>
      <p><strong>How to use a wish:</strong> press "Use this message" under the one you like. The card maker opens with the text in the message box and the New Year style already selected. Add the recipient's name and your own name, choose a template and share your link before midnight.</p>

${groupsHtml}

      <div class="cta-panel center-box">
        <h2>Turn your wish into a card 🎆</h2>
        <p>Choose a navy-and-gold New Year template, paste your favourite wish and share one link. Fireworks included.</p>
        <div class="cta-row">
          <a class="btn btn-gold btn-lg" href="${esc(ctaUrl)}">Create Your New Year Card 🥂</a>
          <a class="btn btn-ghost" href="${esc(href('templates'))}">See All Templates ✨</a>
        </div>
      </div>

      <p class="more-links">More holiday ideas: <a href="${esc(href('new-year-greeting-cards'))}">free New Year greeting cards</a>, <a href="${esc(href('christmas-messages'))}">Christmas messages for friends and family</a> and <a href="${esc(href('christmas-greeting-cards'))}">free Christmas greeting cards</a>.</p>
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
    const sponsored = opts.partner === false ? '' : sponsoredInline('Special Offers', 'partner-inline-link');
    const sponsoredHtml = sponsored !== '' ? `\n        <span class="nf-sponsored">${sponsored}</span>` : '';
    return `<section class="section not-found-section"${opts.hidden ? ' hidden' : ''}${opts.id ? ` id="${esc(opts.id)}"` : ''}>
  <div class="container center-box not-found">
    <p class="nf-code" aria-hidden="true">404</p>
    <h1 class="not-found-heading">${esc(opts.heading)}</h1>
    <p class="not-found-text">${esc(opts.text)}</p>
    <div class="cta-row">
      <a class="btn btn-gold" href="${esc(href(''))}">🎄 Back to Home</a>
      <a class="btn btn-primary" href="${esc(href('create-greeting'))}">Create a Holiday Greeting 🎁</a>${sponsoredHtml}
    </div>
    <p class="nf-hint">✨ Good to know: every card link stays live for ${EXPIRY_DAYS} days. Expired or unknown links land here.</p>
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
      heading: '🎄🎆 This card has expired or never existed',
      text: 'The link may be mistyped, or the card has reached the end of its life. Greetings stay live for ' + EXPIRY_DAYS + ' days. Why not send a fresh one?'
  })}

  <div class="gift-gate card-part" id="gift-gate" hidden>
    <button type="button" class="gift-box" id="gift-box" aria-describedby="gift-hint">
      <span class="gift-art" aria-hidden="true">
        <span class="gift-body"><span class="gift-ribbon-v"></span></span>
        <span class="gift-lid"><span class="gift-lid-ribbon"></span><span class="gift-bow"></span></span>
      </span>
      <span class="gift-hint" id="gift-hint">Tap to open your gift</span>
    </button>
    <span class="gift-progress" aria-hidden="true"><span class="gift-dot"></span><span class="gift-dot"></span><span class="gift-dot"></span></span>
    <a class="gift-skip" id="gift-skip" href="#card-title">Skip and show my card</a>
  </div>
  <p class="sr-only" id="gift-status" role="status" aria-live="polite" aria-atomic="true"></p>

  <article class="greeting-card card-part" aria-labelledby="card-title" hidden>
    <p class="card-decor" id="card-decor" aria-hidden="true"></p>
    <p class="card-eyebrow" id="card-eyebrow"></p>
    <h1 class="card-title" id="card-title" tabindex="-1"><span id="card-greeting"></span>, <span class="card-recipient" id="card-recipient"></span>!</h1>
    <p class="card-message" id="card-message"></p>
    <p class="card-signoff" id="card-signoff"></p>
    ${countdownHtml('site', 'countdown-card')}
  </article>

  <div class="cta-row card-actions card-part" hidden>
    <a class="btn btn-gold" href="${esc(href('create-greeting'))}">Create your own card 🎁</a>
    <a class="btn btn-ghost" href="${esc(href(''))}">Back to home 🎄</a>
  </div>
</div>`;

    return layout({
        path: 'card',
        title: 'A holiday card for you 🎄 | ' + SITE_NAME,
        description: 'Open your personalized holiday card. Create and send your own free animated Christmas or New Year greeting card in under a minute.',
        robots: 'noindex, follow',
        ogType: 'article',
        minimalHeader: true,
        bodyClass: 'page-card',
        theme: 'christmas',
        schema: [schemaBreadcrumbs([{ name: 'A holiday card', path: 'card' }])],
        content
    });
}

/* ---------------------------- 404 page -------------------------------- */

function notFoundPage() {
    const content = `
${notFoundSectionHtml({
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
