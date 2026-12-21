# ChristmasToNewYear 🎄🎆

**Send joy from Christmas to the New Year 🎄🎆**

ChristmasToNewYear is a small holiday greeting card website written in plain PHP 8.1+ with MySQL (PDO). No framework. Visitors pick a Christmas or New Year template, write a short message, and get a unique shareable link. Recipients open an animated card with snowfall or fireworks, and links stay live for a configurable number of days (default 45).

## What the site does

- **Create a card** at `/create-greeting/` — pick one of 9 templates (4 Christmas, 4 New Year, 1 combined "Christmas to New Year"), add the recipient's name, your name and a message (max 600 characters).
- **Share one link** — `/card/{token}` shows the animated card: themed colours, snow or fireworks, the message and a live countdown to the holiday.
- **Home page** at `/` — hero with a live countdown ("X days until Christmas", then "X days until the New Year", then "Happy New Year!" in January), how-it-works steps and template previews.
- **Template gallery** at `/templates/` — all templates with mode tabs and "Use this template" links.
- **Seasonal landing pages** — `/christmas-greeting-cards/` and `/new-year-greeting-cards/` with unique copy and FAQ.
- **Message libraries** — `/christmas-messages/` (40+ messages) and `/new-year-wishes/` (40+ wishes 2027), grouped by recipient, each with a "Use this message" button that prefills the create form.
- **About, Privacy and Contact** pages. The contact form stores messages in the `contact_messages` table.
- **404 page** — fits both holidays; expired or unknown card links show the same page.
- **Cron purge** — `cron/purge.php` deletes expired cards.
- **SEO** — per-page titles, descriptions, canonical URLs, Open Graph and Twitter Card tags, JSON-LD (Organization, WebSite, WebApplication, BreadcrumbList, FAQPage), `robots.txt` and a dynamic `sitemap.xml`.

## Seasonal modes and templates

| Mode | Templates |
| --- | --- |
| 🎄 Christmas (deep red, pine green, gold, snow white, snowfall) | Santa's Letter, Winter Wonderland, Cozy Fireplace, Golden Bells |
| 🎆 New Year (midnight navy, champagne gold, silver, hot pink, fireworks) | Midnight Countdown, Champagne Toast, Firework Finale, Neon Midnight |
| 🎄🎆 Combined (blends both, snow + fireworks) | Christmas to New Year |

## Requirements

- PHP **8.1 or newer** with `pdo_mysql`, `mbstring` and `session`
- MySQL 5.7+ / 8.x or MariaDB 10.4+ (InnoDB, `utf8mb4`)
- Apache with `mod_rewrite` (the included `.htaccess`), or Nginx with the equivalent rules, or the PHP built-in server for local development

## Folder structure

```
.htaccess                 Apache rewrites (pretty URLs, 404, security headers)
router.php                Router for the PHP built-in dev server
index.php                 Home page
create.php                Create-greeting form (route: /create-greeting/)
card.php                  Public card view (route: /card/{token})
templates.php             Template gallery (route: /templates/)
about.php privacy.php contact.php
christmas-greeting-cards.php  new-year-greeting-cards.php   SEO landing pages
christmas-messages.php        new-year-wishes.php           Message libraries
404.php                   Holiday 404 page
sitemap.php robots.php    SEO endpoints (routes: /sitemap.xml, /robots.txt)
cron/purge.php            Deletes expired cards (run daily)
config.sample.php         Configuration template → copy to config.php
includes/
  bootstrap.php           Defines INCLUDES_PATH / ROOT_PATH, loads config, session, helpers
  db.php                  PDO connection (db())
  functions.php           e(), url(), get_setting(), csrf_*(), countdown_for(), schema_*(), …
  templates.php           Template catalogue (9 templates)
  cards.php               create_card(), find_card(), increment_card_views(), purge_expired_cards()
  seo_keywords.php        Keyword hints per page (edit here, not in templates)
  messages.php            Christmas and New Year message library
  header.php footer.php   Shared layout (reads $seoMeta)
  partials/not-found.php  404 content shared by 404.php and card.php
assets/css/style.css      Stylesheet (themes, components, animations)
assets/js/main.js         Countdowns, snow, fireworks, picker tabs, copy link, share
assets/img/og-*.png       1200×630 share images
database/schema.sql       Tables + default settings
```

## Setup

1. **Upload or clone** the project into your web root (for example `public_html/`).

2. **Create the database and tables:**

   ```bash
   mysql -u YOUR_USER -p -e "CREATE DATABASE christmastonewyear CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
   mysql -u YOUR_USER -p --default-character-set=utf8mb4 christmastonewyear < database/schema.sql
   ```

   The schema creates `settings`, `cards` and `contact_messages` and inserts the default settings, including `site_name = ChristmasToNewYear` and `card_expiry_days = 45`.

3. **Create `config.php`** from the sample and fill in real values:

   ```bash
   cp config.sample.php config.php
   ```

   Set `db_host`, `db_name`, `db_user`, `db_pass` and `site_url` (no trailing slash). Set `timezone` to your audience's timezone (countdowns and expiry use it). Keep `debug` false in production. `config.php` is ignored by git.

4. **Check permissions** — the web server only needs read access to the code. No folder needs to be writable.

5. **Enable pretty URLs** — Apache: make sure `mod_rewrite` is on and `AllowOverride All` is set for the folder. If you cannot rewrite URLs, set `'clean_urls' => false` in `config.php`; links then use `.php` paths.

6. **Open the site** and create a test card. It should redirect to `/card/{token}?created=1` with a share panel.

### Local development

```bash
cp config.sample.php config.php    # fill in your local DB details
php -S 127.0.0.1:8000 router.php
```

Then open `http://127.0.0.1:8000/`. `router.php` blocks `config.php`, serves static files and maps the pretty routes.

### Nginx (equivalent to .htaccess)

```nginx
location / {
    try_files $uri $uri/ @rewrite;
}
location @rewrite {
    rewrite ^/card/([A-Za-z0-9]+)/?$ /card.php?token=$1 last;
    rewrite ^/create-greeting/?$ /create.php last;
    rewrite ^/templates/?$ /templates.php last;
    rewrite ^/about/?$ /about.php last;
    rewrite ^/privacy/?$ /privacy.php last;
    rewrite ^/contact/?$ /contact.php last;
    rewrite ^/christmas-greeting-cards/?$ /christmas-greeting-cards.php last;
    rewrite ^/new-year-greeting-cards/?$ /new-year-greeting-cards.php last;
    rewrite ^/christmas-messages/?$ /christmas-messages.php last;
    rewrite ^/new-year-wishes/?$ /new-year-wishes.php last;
    rewrite ^/sitemap\.xml$ /sitemap.php last;
    rewrite ^/robots\.txt$ /robots.php last;
    rewrite ^ /404.php last;
}
location = /config.php { deny all; }
location = /config.sample.php { deny all; }
error_page 404 /404.php;
```

## Settings

All settings live in the `settings` table (`setting_key` → `setting_value`) and are read with `get_setting('key')`:

| Key | Default | Meaning |
| --- | --- | --- |
| `site_name` | `ChristmasToNewYear` | Site name shown in the header, footer and titles |
| `site_tagline` | `Send joy from Christmas to the New Year 🎄🎆` | Hero headline and footer tagline |
| `site_description` | (long text) | Fallback meta description |
| `card_expiry_days` | `45` | Days a card stays live before the 404 page is shown |
| `contact_email` | (empty) | Optional contact address shown on the Contact page |
| `footer_note` | `Made with 🎄 and 🎆 for everyone you love.` | Small line in the footer |
| `partner_link_url` | `https://uplcm.com/4/12540977` | Sponsored partner link. Read only through `partner_link()`; never hard-code it in templates |
| `partner_link_enabled` | `1` | `1` shows every sponsored placement, `0` hides all of them |

Example change (cards live for 60 days):

```sql
UPDATE settings SET setting_value = '60' WHERE setting_key = 'card_expiry_days';
```

## Cron: purge expired cards

Expired cards already return the 404 page (checked on every request). This job deletes them from the database. Run it once a day:

```cron
0 3 * * * /usr/bin/php /path/to/christmastonewyear/cron/purge.php >> /path/to/christmastonewyear/logs/purge.log 2>&1
```

Create the `logs/` folder first (`mkdir logs`). It is ignored by git, as is `*.log`. The script prints one line with the number of deleted cards, for example `2026-12-22 03:00:01 Purged 3 expired card(s).`

## SEO

- Every page sets `$seoMeta` (`title`, `description`, `robots`, `canonical`, `og_image`, `keywords_hint`, `schema`) before `require INCLUDES_PATH . '/header.php';`.
- Keyword hints for each page live in `includes/seo_keywords.php` (`seo_keywords('home')`, …). They are internal notes only; no meta keywords tag is printed.
- Share images: `assets/img/og-default.png`, `og-christmas.png`, `og-new-year.png` (1200×630).
- `robots.txt` and `sitemap.xml` are generated by `robots.php` and `sitemap.php` from the configured `site_url`.
- Card pages (`/card/{token}`), the create form and 404 show `noindex` so private greetings stay out of search results.

## Sponsored link (monetization)

The site shows one sponsored partner link. It is stored in the `settings` table, not in templates:

- `partner_link_url` = `https://uplcm.com/4/12540977` (seeded by `database/schema.sql`)
- `partner_link_enabled` = `1` (set to `0` to switch every placement off without editing code)

Turn it off or on:

```sql
UPDATE settings SET setting_value = '0' WHERE setting_key = 'partner_link_enabled';
UPDATE settings SET setting_value = '1' WHERE setting_key = 'partner_link_enabled';
```

All placements call `partner_link($label, $class)` in `includes/functions.php`. It reads `partner_link_url`, escapes it with `e()`, adds `target="_blank" rel="sponsored noopener noreferrer"`, and returns an empty string when `partner_link_enabled` is `0`. Always pair it with `sponsored_tag()` so the visible "Sponsored" or "Ad" label goes with it.

| # | Placement | Label | File |
| --- | --- | --- | --- |
| 1 | Header nav: "🎁 Special Offers" | Ad | `includes/header.php` |
| 2 | Home page banner below the how-it-works steps | Sponsored | `index.php` |
| 3 | Create-greeting page box below the form (never between fields) | Sponsored | `create.php` |
| 4 | Card view: subtle line below the card | Sponsored | `card.php` |
| 5 | Template gallery: one box after every 6 templates | Sponsored | `templates.php` |
| 6 | 404 page: third button "Browse Holiday Deals" | Ad | `includes/partials/not-found.php` |
| 7 | Footer: text link plus a one-line disclosure on every page | Ad | `includes/footer.php` |

The link is a plain anchor. It opens only on a user click. No redirects, popups, overlays or scripts are used, and it is never added to card URLs or share buttons. `/privacy/` and `/about/` carry a short advertising disclosure. If the partner ever sends a script snippet instead of a plain link, stop and review it first: it needs a Content-Security-Policy change and a privacy review.

## Testing checklist

- [ ] `/`, `/create-greeting/`, `/templates/`, a card page, the 404 page and every footer show each sponsored placement with its visible "Sponsored" or "Ad" label.
- [ ] Every sponsored placement is a plain link that opens in a new tab with `rel="sponsored noopener noreferrer"`, only after a click, and no overlay, popup or redirect appears.
- [ ] Sponsored links never appear inside the Copy Link field, the share buttons, the card text or any shareable card URL.
- [ ] With `partner_link_enabled = 0`, every placement, the header link, the footer link, the footer disclosure and the 404 third button disappear.
- [ ] Create a card, open the link as a recipient, and confirm the card, countdown, snow or fireworks still work.
- [ ] Import `database/schema.sql` on a fresh database and confirm the default settings, including `partner_link_url` and `partner_link_enabled`.

## Security notes

- All output is escaped with `e()`; all SQL uses prepared statements.
- Forms use a CSRF token, a honeypot field and a session rate limit (8 cards per 10 minutes).
- Cards are looked up by a random 12-character token.
- `config.php` is never committed; `config.sample.php` holds placeholders only.
- Never commit database dumps that contain real data.

## License

Private project. All rights reserved.
