# ChristmasToNewYear 🎄🎆

Free animated birthday, Christmas and New Year greeting cards. Write a message, pick a template and share one link.

This is a **static site**: plain HTML, CSS and JavaScript. There is no server code, no database and no framework. It runs on GitHub Pages as a project site under `/ChristmasToNewYear/`.

- Live site: https://burrell001-max.github.io/ChristmasToNewYear/
- Repository: https://github.com/burrell001-max/christmastonewyear

## How it works

| Part | What it does |
| --- | --- |
| `index.html`, `<page>/index.html` | One static HTML page per route. Each page has its own title, description, canonical URL, Open Graph and Twitter tags, and JSON-LD. |
| `assets/css/style.css` | The whole design: theme tokens (`[data-theme]`), template tokens (`.tpl-{slug}`), layouts and animations. |
| `assets/js/data.js` | Single source of truth: `BASE`, `SITE_URL`, `EXPIRY_DAYS`, `SITE` settings, the 13 templates, the 42 birthday messages, the 42 Christmas messages, the 42 New Year wishes and the countdown logic. Works in the browser (`window.CTNY`) and in Node. |
| `assets/js/main.js` | Countdown, snow and firework canvas effects, template picker tabs, card maker, card page, contact form, copy link, native share, SMS sharing and QR code drawing. |
| `assets/js/qr.js` | Small QR code generator (Kazuhiko Arase, MIT licence, licence header kept). It draws the card link as a QR code on the desktop card page. Loaded only on the card page. |
| `tools/build.js` | Small Node script (no dependencies) that writes the HTML pages, `sitemap.xml`, `robots.txt` and `.nojekyll` from the data in `data.js`. Not needed to host the site. |
| `404.html` | Not-found page. GitHub Pages serves it for unknown paths. |
| `.nojekyll` | Tells GitHub Pages to publish the files as they are, without Jekyll. |

### Links and paths

- The site is a **project site**, so every link and asset URL starts with `/ChristmasToNewYear/`. The single source for that path is `BASE` in `assets/js/data.js`; HTML links are generated with it by `tools/build.js`. Nothing points to the domain root.
- The public host name and repository path are in `SITE_URL` (used for canonical links, Open Graph URLs, `sitemap.xml` and `robots.txt`).
- Asset URLs get a short content hash (`?v=…`) so browsers pick up changes after a deploy.

### Cards without a database

The card maker builds the card in the browser and puts the whole card into the link:

1. On `create-greeting/`, the form validates the fields and builds a JSON payload:
   `{ "template": "santa-letter", "theme": "christmas", "recipient": "Mia", "sender": "Alex", "message": "…", "expiresAt": 1790000000000 }`
   (`message` is at most 600 characters, `expiresAt` is a Unix time in milliseconds.)
2. The payload is encoded as UTF-8-safe base64url and the browser opens `/ChristmasToNewYear/card/#d=PAYLOAD`.
3. `card/index.html` reads the `#d=` part, decodes it, checks the fields and the expiry date, and draws the animated card (template colours, snow or fireworks, message, countdown) with the existing CSS and JS.

Notes:

- The part after `#` never leaves the browser, so there is no server, no database and no view counter. That is why the share link is long; the share panel says so.
- All user text is written with `textContent`, never `innerHTML`.
- `EXPIRY_DAYS` (45) lives in `data.js`. Old links are checked against `expiresAt` in the browser and show the friendly "This card has expired or never existed" page. Malformed or unknown payloads show the same page.
- After creating a card, a share panel at the top of the card page shows the link, **Copy link** (Clipboard API with a fallback), the native share button and WhatsApp, Facebook, X and email buttons. Visitors who open a card in a new tab see the same share buttons below the card.
- **Text this card** (SMS): on phones, the share panel shows a **💬 Text this card** button and an optional field for the recipient's phone number (`type="tel"`). The button opens the visitor's messaging app with the card link ready to send (`sms:` link with an `&body=` part on iOS and iPadOS, `?body=` on Android and other devices). The phone number is only used to open the messaging app. It is never stored, never sent to a server and never put into the card link.
- **Desktop QR code**: on computers, the share panel shows **📱 Send to your phone** with the card link as a QR code on a canvas. The visitor scans it with a phone camera and then texts the card from the phone. If the link is too long for a QR code, the panel shows a note that asks the visitor to use **Copy link** instead.
- **Long link warning**: when the full card link is longer than about 1,800 characters, a gentle warning under the share buttons suggests a shorter message, because a shorter message makes a shorter link.
- The phone number is not saved in any form, cookie or storage. All SMS sharing works in the browser with a plain `sms:` link.
- The card page and `404.html` are marked `noindex, follow`. `robots.txt` also keeps crawlers out of `/ChristmasToNewYear/card/`.

### Birthday cards

Birthday templates use `theme: "birthday"`. The payload may also hold `age` (1–120) and `birthday` (`"MM-DD"`, never a year). With a date, the card counts down to the next birthday; February 29 is celebrated on February 28 in other years. Cards still expire after `EXPIRY_DAYS`.

### Countdown

The countdown on the home page and the card page uses the visitor's local time zone. December 25: "Merry Christmas!", then counts to January 1; January: "Happy New Year!"; otherwise it counts down to Christmas. The heading and the days box always use the same remaining time. The logic lives in `computeCountdown()` in `assets/js/data.js` and is shared by the browser and the build script.

### Languages

The site has a language dropdown in the header of every page, including the card page. Languages: English (default), Español, Français, Deutsch, Português, Italiano and Nederlands.

- First visit: a small script in the page head reads the browser's language list (`navigator.languages`), picks the first supported language (for example `es-MX` → `es`) and saves it in `localStorage` (`ctny_lang`). If no language matches, it saves `en`. A saved choice is never replaced. The same script adds `html.i18n-pending` for a non-English language, so the English page stays hidden until the language file applies (3-second fallback to English on a slow or failed load).
- `assets/js/i18n.js` — reads the saved language from `localStorage` (`ctny_lang`), loads that language file on demand (`assets/js/lang/<code>.js`), swaps text for the matching dictionary with `textContent`, updates `placeholder`, `aria-label` and `title` attributes, sets `<html lang>`, and fires a `ctny:langchange` event. Pages load only `en.js` with the HTML; the selected language file is added when the visitor picks a language. A missing key or a failed file load falls back to English. English text stays in the HTML, so the site still works when JavaScript is off.
- `assets/js/lang/{en,es,fr,de,pt,it,nl}.js` — one dictionary per language. Every non-English file has the same keys as `en.js`.
- Markup uses `data-i18n="key"` for text, and `data-i18n-placeholder`, `data-i18n-aria`, `data-i18n-title` for attributes.
- Countdown text and card greetings use `CTNY_I18N.t()` with `Intl.PluralRules` for plural forms.
- Message libraries: English shows all 42 messages on each page. Each other language translates the first 3 messages of every group (18 per library) in `msg.christmas.<group>.items` and `msg.newyear.<group>.items`; the message page shows those translated cards and hides the rest.

To edit translations, change the matching file in `assets/js/lang/`, then rebuild so the `?v=` hashes refresh. To check that every page key exists in all 7 dictionaries and that each language has at least 15 messages per library:

```bash
node tools/build.js
node tools/check-i18n.js
```

### Contact form

The contact page does not store anything. Set one value in `assets/js/data.js`:

- `SITE.contactEmail` — the mailbox shown on the contact page. Leave `SITE.formspreeEndpoint` empty to open the visitor's email app with the message ready to send (`mailto:`), or paste a Formspree endpoint (for example `https://formspree.io/f/xxxxxxxx`) to post the form with `fetch()` instead.

### Sponsored link

The partner link is switched on with `SITE.partnerEnabled` and its URL is `SITE.partnerUrl` in `assets/js/data.js`. Placements: header nav, home banner, create page box, card page line, gallery after every 6 templates, 404 page third button, footer. Every placement shows a visible "Sponsored" or "Ad" label. They are plain links (`target="_blank" rel="sponsored noopener noreferrer"`), never inside card, share or copy-link buttons. `/privacy/` and `/about/` explain them, and the footer shows a disclosure.

## Build

The generated HTML is committed, so you can edit it directly or change the data and rebuild:

```bash
node tools/build.js
```

The build script needs Node 18 or newer and no packages. Run it after editing `assets/js/data.js` or `tools/build.js`. After editing CSS or JS, rebuild so the `?v=` cache-busting hash is refreshed.

To preview locally, serve the folder one level above the repository under the name `ChristmasToNewYear`, for example:

```bash
# from the parent folder, if the repo folder is called ChristmasToNewYear
python -m http.server 8000
# open http://127.0.0.1:8000/ChristmasToNewYear/
```

Any static server works as long as the site is reachable under `/ChristmasToNewYear/`.

## Deploy to GitHub Pages

1. Commit the static files (see below) and push to `main`.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`, then save.
4. Wait a minute for the deploy. The site appears at https://burrell001-max.github.io/ChristmasToNewYear/.

The `.nojekyll` file must stay in the repository so GitHub Pages serves the files unchanged.

If you rename the repository or add a custom domain, update `BASE` and `SITE_URL` in `assets/js/data.js`, then run `node tools/build.js`.

## Project files

```text
index.html                     home page
create-greeting/index.html     card maker
templates/index.html           template gallery
about/index.html               about page
privacy/index.html             privacy policy
contact/index.html             contact page (mailto / Formspree)
birthday-greeting-cards/index.html
birthday-messages/index.html   42 birthday messages
christmas-greeting-cards/index.html
new-year-greeting-cards/index.html
christmas-messages/index.html  42 Christmas messages
new-year-wishes/index.html     42 New Year wishes for 2027
card/index.html                animated card page (reads #d=PAYLOAD)
404.html                       not-found page
sitemap.xml, robots.txt        static SEO files
.nojekyll                     GitHub Pages marker
assets/css/style.css           stylesheet
assets/js/data.js              data, settings and countdown logic
assets/js/main.js              page behaviour
assets/js/qr.js                QR code generator (card page only)
assets/js/i18n.js              language switcher and translation engine
assets/js/lang/*.js            dictionaries: en, es, fr, de, pt, it, nl
assets/favicon.svg             favicon
assets/img/og-*.png            share images (1200×630)
tools/build.js                 static site generator (Node, no packages)
tools/check-i18n.js            i18n key and message count checker
```

## Testing checklist

- [ ] Home page loads, the countdown ticks and the heading days match the days box.
- [ ] `/create-greeting/`: the Christmas and New Year tabs filter the templates and the combined template shows in both.
- [ ] Create a card with emoji and a 600-character message. The browser opens `/card/#d=…`, the card shows the text, the theme colours, snow or fireworks, and the share panel at the top.
- [ ] Open the card link in a fresh tab: the card and the share buttons below it show, and the link contains the whole card (long link note visible).
- [ ] Copy link copies the link (Clipboard API or fallback); WhatsApp, Facebook, X and email buttons contain the card link.
- [ ] On a phone: the **💬 Text this card** button opens the messaging app with the card link. An empty phone field opens the app with no recipient. The number is not stored anywhere.
- [ ] On a computer: the QR code draws for a normal card, and a very long card link shows the "too long for a QR code" note.
- [ ] A card link over about 1,800 characters shows the long link warning under the share buttons.
- [ ] An invalid hash (`/card/#d=bad`) shows the "expired or never existed" page. A payload with `expiresAt` in the past shows the same page.
- [ ] "Use this message" on a message page opens the card maker with the message filled in and the matching tab selected.
- [ ] Contact form: pressing send opens the email app with the message (or posts to Formspree when `SITE.formspreeEndpoint` is set).
- [ ] Mobile width (390 px): the header is compact (brand + Create button, one line of links), the card is visible without scrolling and nothing scrolls sideways.
- [ ] No console errors and no 404 responses for assets on any page.
- [ ] All links and assets start with `/ChristmasToNewYear/`; nothing points to the domain root.
