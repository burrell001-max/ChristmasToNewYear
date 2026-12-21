<?php
declare(strict_types=1);

/* -------------------------------------------------------------------------
 * Output & configuration helpers
 * ---------------------------------------------------------------------- */

/** Escape text for safe HTML output. */
function e(?string $value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/** Read a value from config.php. Call with no key to get the whole array. */
function config(?string $key = null, mixed $default = null): mixed
{
    $config = $GLOBALS['config'] ?? [];
    if ($key === null) {
        return $config;
    }
    return $config[$key] ?? $default;
}

/** Site base URL without a trailing slash. Auto-detects when site_url is empty. */
function base_url(string $path = ''): string
{
    static $base = null;
    if ($base === null) {
        $configured = trim((string) config('site_url', ''));
        if ($configured !== '') {
            $base = rtrim($configured, '/');
        } else {
            $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
                || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
            $host = (string) ($_SERVER['HTTP_HOST'] ?? 'localhost');
            $dir = str_replace('\\', '/', dirname((string) ($_SERVER['SCRIPT_NAME'] ?? '/')));
            $base = ($https ? 'https' : 'http') . '://' . $host . rtrim($dir, '/');
        }
    }
    $path = ltrim($path, '/');
    return $path === '' ? $base . '/' : $base . '/' . $path;
}

/**
 * Build a public site URL. Pass a route such as '', 'create-greeting',
 * 'templates', 'about' or 'card/TOKEN'.
 */
function url(string $path = '', array $query = []): string
{
    $path = trim($path, '/');

    if (!(bool) config('clean_urls', true)) {
        $map = [
            ''          => 'index.php',
            'create-greeting' => 'create.php',
            'create'          => 'create.php',
        ];
        if (isset($map[$path])) {
            $path = $map[$path];
        } elseif (preg_match('#^card/([A-Za-z0-9]+)$#', $path, $m) === 1) {
            $path = 'card.php';
            $query = ['token' => $m[1]] + $query;
        } else {
            $path .= '.php';
        }
    }

    $result = base_url($path);
    if ($query !== []) {
        $result .= '?' . http_build_query($query);
    }
    return $result;
}

/** URL of a file in /assets, with a cache-busting version stamp. */
function asset(string $path): string
{
    $path = ltrim($path, '/');
    $file = ROOT_PATH . '/' . $path;
    $built = base_url($path);
    if (is_file($file)) {
        $built .= '?v=' . filemtime($file);
    }
    return $built;
}

/* -------------------------------------------------------------------------
 * Settings (settings table, with code defaults as fallback)
 * ---------------------------------------------------------------------- */

function settings_defaults(): array
{
    return [
        'site_name'        => 'ChristmasToNewYear',
        'site_tagline'     => 'Send joy from Christmas to the New Year 🎄🎆',
        'site_description' => 'Create a free animated Christmas or New Year greeting card, get a unique shareable link and send joy from Christmas to the New Year.',
        'card_expiry_days' => '45',
        'contact_email'    => '',
        'footer_note'      => 'Made with 🎄 and 🎆 for everyone you love.',
        'partner_link_url' => 'https://uplcm.com/4/12540977',
        'partner_link_enabled' => '1',
    ];
}

/** Read one setting from the settings table. Cached per request. */
function get_setting(string $key, ?string $default = null): ?string
{
    static $cache = null;
    if ($cache === null) {
        $cache = [];
        $rows = db()->query('SELECT setting_key, setting_value FROM settings')->fetchAll();
        foreach ($rows as $row) {
            $cache[(string) $row['setting_key']] = (string) $row['setting_value'];
        }
    }

    if (array_key_exists($key, $cache) && $cache[$key] !== '') {
        return $cache[$key];
    }
    if ($default !== null) {
        return $default;
    }
    $defaults = settings_defaults();
    return $defaults[$key] ?? null;
}

/** Create or update one setting. */
function set_setting(string $key, string $value): void
{
    $stmt = db()->prepare(
        'INSERT INTO settings (setting_key, setting_value) VALUES (:k, :v)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)'
    );
    $stmt->execute(['k' => $key, 'v' => $value]);
}

/* -------------------------------------------------------------------------
 * Session, CSRF, input & redirects
 * ---------------------------------------------------------------------- */

function csrf_token(): string
{
    if (empty($_SESSION['csrf_token']) || !is_string($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function csrf_field(): string
{
    return '<input type="hidden" name="csrf_token" value="' . e(csrf_token()) . '">';
}

function csrf_check(?string $token): bool
{
    return is_string($token)
        && !empty($_SESSION['csrf_token'])
        && is_string($_SESSION['csrf_token'])
        && hash_equals($_SESSION['csrf_token'], $token);
}

function redirect(string $url): never
{
    header('Location: ' . $url, true, 302);
    exit;
}

/** Trimmed string from $_POST (or '' when missing). */
function post_string(string $key): string
{
    $value = $_POST[$key] ?? '';
    return is_string($value) ? trim($value) : '';
}

/** Trimmed string from $_GET (or '' when missing). */
function get_string(string $key): string
{
    $value = $_GET[$key] ?? '';
    return is_string($value) ? trim($value) : '';
}

/** Remove control characters and tidy whitespace. */
function clean_text(string $value, bool $multiline = false): string
{
    $value = str_replace(["\r\n", "\r"], "\n", $value);
    $pattern = $multiline ? '/[^\P{C}\n\t]/u' : '/[^\P{C}]/u';
    $value = preg_replace($pattern, '', $value) ?? '';
    if ($multiline) {
        $value = preg_replace("/[ \t]+\n/", "\n", $value) ?? $value;
        $value = preg_replace("/\n{3,}/", "\n\n", $value) ?? $value;
    } else {
        $value = preg_replace('/\s+/u', ' ', $value) ?? $value;
    }
    return trim($value);
}

/** Character length that is safe for UTF-8 text (emoji included). */
function text_length(string $value): int
{
    return function_exists('mb_strlen') ? mb_strlen($value, 'UTF-8') : strlen($value);
}

/** Cut text to a maximum character length. */
function text_limit(string $value, int $max): string
{
    if (text_length($value) <= $max) {
        return $value;
    }
    $cut = function_exists('mb_substr') ? mb_substr($value, 0, $max, 'UTF-8') : substr($value, 0, $max);
    return rtrim($cut);
}

function client_ip(): string
{
    return (string) ($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0');
}

/* -------------------------------------------------------------------------
 * Countdown logic
 *
 * Rules (mirrored in assets/js/main.js):
 *  - site / combined: January = "Happy New Year!", before Dec 25 = days until
 *    Christmas, Dec 25-31 = days until the New Year, otherwise days until the
 *    next Christmas.
 *  - christmas: on Dec 25 = "Merry Christmas!", otherwise days until the next
 *    Dec 25.
 *  - newyear: on Jan 1 = "Happy New Year!", otherwise days until the next Jan 1.
 * ---------------------------------------------------------------------- */

function calendar_days_between(DateTimeImmutable $from, DateTimeImmutable $to): int
{
    $a = strtotime($from->format('Y-m-d') . ' 00:00:00 UTC');
    $b = strtotime($to->format('Y-m-d') . ' 00:00:00 UTC');
    return (int) round(($b - $a) / 86400);
}

function day_word(int $days): string
{
    return $days === 1 ? '1 day' : $days . ' days';
}

/**
 * Countdown data for a mode: 'site', 'christmas', 'newyear' or 'combined'.
 * Returns mode, phase (christmas|newyear|celebrate), celebrate (bool),
 * label (text), target (unix timestamp or null) and parts (d/h/m/s).
 */
function countdown_for(string $mode = 'site', ?DateTimeImmutable $now = null): array
{
    $now = $now ?? new DateTimeImmutable('now');
    $y = (int) $now->format('Y');
    $christmas = new DateTimeImmutable(sprintf('%d-12-25 00:00:00', $y));
    $nextNewYear = new DateTimeImmutable(sprintf('%d-01-01 00:00:00', $y + 1));

    $phase = 'christmas';
    $target = null;
    $celebrateLabel = null;

    if ($mode === 'christmas') {
        if ($now >= $christmas && $now < $christmas->modify('+1 day')) {
            $phase = 'celebrate';
            $celebrateLabel = '🎄 Merry Christmas! ✨';
        } elseif ($now < $christmas) {
            $target = $christmas;
        } else {
            $target = new DateTimeImmutable(sprintf('%d-12-25 00:00:00', $y + 1));
        }
    } elseif ($mode === 'newyear') {
        $janFirst = new DateTimeImmutable(sprintf('%d-01-01 00:00:00', $y));
        if ($now >= $janFirst && $now < $janFirst->modify('+1 day')) {
            $phase = 'celebrate';
            $celebrateLabel = '🎆 Happy New Year! ✨';
        } else {
            $phase = 'newyear';
            $target = $nextNewYear;
        }
    } else { // site or combined
        if ((int) $now->format('n') === 1 && $now < $nextNewYear) {
            $phase = 'celebrate';
            $celebrateLabel = '🎆 Happy New Year! ✨';
        } elseif ($now < $christmas) {
            $phase = 'christmas';
            $target = $christmas;
        } elseif ($now < $nextNewYear) {
            $phase = 'newyear';
            $target = $nextNewYear;
        } else {
            $phase = 'celebrate';
            $celebrateLabel = '🎆 Happy New Year! ✨';
        }
    }

    if ($phase === 'celebrate') {
        return [
            'mode'      => $mode,
            'phase'     => 'celebrate',
            'celebrate' => true,
            'label'     => (string) $celebrateLabel,
            'target'    => null,
            'parts'     => ['days' => 0, 'hours' => 0, 'minutes' => 0, 'seconds' => 0],
        ];
    }

    /** @var DateTimeImmutable $target */
    $days = calendar_days_between($now, $target);
    $label = $phase === 'christmas'
        ? '🎄 ' . day_word($days) . ' until Christmas'
        : '🎆 ' . day_word($days) . ' until the New Year';

    $secs = max(0, $target->getTimestamp() - $now->getTimestamp());

    return [
        'mode'      => $mode,
        'phase'     => $phase,
        'celebrate' => false,
        'label'     => $label,
        'target'    => $target->getTimestamp(),
        'parts'     => [
            'days'    => intdiv($secs, 86400),
            'hours'   => intdiv($secs % 86400, 3600),
            'minutes' => intdiv($secs % 3600, 60),
            'seconds' => $secs % 60,
        ],
    ];
}

/** Theme used by the site layout for the current date. */
function site_theme(): string
{
    $cd = countdown_for('site');
    return $cd['phase'] === 'christmas' ? 'christmas' : 'newyear';
}

/** Countdown markup. JavaScript keeps the numbers and label live. */
function countdown_html(array $cd, string $extraClass = ''): string
{
    $classes = trim('countdown ' . $extraClass);
    $html = '<div class="' . e($classes) . '" data-countdown data-mode="' . e((string) $cd['mode']) . '"';
    if ($cd['target'] !== null) {
        $html .= ' data-target="' . (int) $cd['target'] . '"';
    }
    $html .= ' role="timer" aria-live="off">';
    $html .= '<p class="countdown-label" data-countdown-label>' . e((string) $cd['label']) . '</p>';
    $html .= '<div class="countdown-units" data-countdown-units' . ($cd['celebrate'] ? ' hidden' : '') . '>';

    $units = ['days' => 'days', 'hours' => 'hours', 'minutes' => 'mins', 'seconds' => 'secs'];
    foreach ($units as $key => $name) {
        $value = $key === 'days' ? (string) $cd['parts'][$key] : str_pad((string) $cd['parts'][$key], 2, '0', STR_PAD_LEFT);
        $html .= '<span class="countdown-unit"><strong data-unit="' . $key . '">' . e($value) . '</strong><small>' . $name . '</small></span>';
    }

    $html .= '</div></div>';
    return $html;
}

/** Preview card markup for the home page, gallery and pickers. */
function preview_card_html(array $template, string $wrapperClass = 'tpl-preview'): string
{
    $slug = (string) $template['slug'];
    $theme = (string) $template['mode'];
    $decor = implode(' ', array_map('e', $template['decor'] ?? []));
    $greeting = card_greeting($theme);

    return '<div class="' . e($wrapperClass . ' tpl-' . $slug) . '">'
        . '<div class="preview-card">'
        . '<p class="preview-decor" aria-hidden="true">' . $decor . '</p>'
        . '<p class="preview-greeting">' . e($greeting) . '</p>'
        . '<p class="preview-names">To someone special, from you ✨</p>'
        . '</div>'
        . '</div>';
}

/**
 * Share buttons for a card link: WhatsApp, Facebook, X, Email, native share and copy.
 * $copySelector is the CSS selector of the element that holds the link text.
 */
function share_buttons_html(string $shareUrl, string $shareText, string $copySelector = '#card-url', string $title = ''): string
{
    $u = rawurlencode($shareUrl);
    $t = rawurlencode($shareText);
    $subject = rawurlencode($title !== '' ? $title : $shareText);
    $body = rawurlencode($shareText . "\n\n" . $shareUrl);

    $html = '<div class="share-buttons">';
    $html .= '<button type="button" class="share-btn" data-share-native data-title="' . e($title) . '" data-text="' . e($shareText) . '" data-url="' . e($shareUrl) . '">📲 Share</button>';
    $html .= '<a class="share-btn" href="https://wa.me/?text=' . $t . '%20' . $u . '" target="_blank" rel="noopener noreferrer">💬 WhatsApp</a>';
    $html .= '<a class="share-btn" href="https://www.facebook.com/sharer/sharer.php?u=' . $u . '" target="_blank" rel="noopener noreferrer">👍 Facebook</a>';
    $html .= '<a class="share-btn" href="https://twitter.com/intent/tweet?text=' . $t . '&amp;url=' . $u . '" target="_blank" rel="noopener noreferrer">𝕏 Post</a>';
    $html .= '<a class="share-btn" href="mailto:?subject=' . $subject . '&amp;body=' . $body . '">✉️ Email</a>';
    if ($copySelector !== '') {
        $html .= '<button type="button" class="share-btn" data-copy="' . e($copySelector) . '">🔗 Copy link</button>';
    }
    $html .= '</div>';

    return $html;
}

/* -------------------------------------------------------------------------
 * Sponsored / partner link
 * ---------------------------------------------------------------------- */

/** True when the sponsored partner link is switched on (setting: partner_link_enabled = 1). */
function partner_link_enabled(): bool
{
    return (string) get_setting('partner_link_enabled', '1') === '1';
}

/**
 * Sponsored partner link. The URL comes from get_setting('partner_link_url');
 * never hard-code it in templates. Returns '' when the link is disabled.
 *
 * The link is a plain anchor that opens in a new tab on an explicit click.
 * Label it visibly with "Sponsored" or "Ad" at every placement.
 */
function partner_link(string $label, string $class = 'btn btn-gold'): string
{
    if (!partner_link_enabled()) {
        return '';
    }

    $url = trim((string) get_setting('partner_link_url', ''));
    if ($url === '' || preg_match('#^https?://#i', $url) !== 1) {
        return '';
    }

    $classes = trim($class);
    $classAttr = $classes === '' ? '' : ' class="' . e($classes) . '"';

    return '<a' . $classAttr . ' href="' . e($url) . '" target="_blank" rel="sponsored noopener noreferrer">' . e($label) . '</a>';
}

/** Visible "Sponsored" label that sits next to every partner link. */
function sponsored_tag(string $text = 'Sponsored'): string
{
    return '<span class="sponsored-tag">' . e($text) . '</span>';
}

/* -------------------------------------------------------------------------
 * Structured data helpers (JSON-LD)
 * ---------------------------------------------------------------------- */

function schema_organization(): array
{
    $siteName = (string) get_setting('site_name', 'ChristmasToNewYear');
    return [
        '@context' => 'https://schema.org',
        '@type'    => 'Organization',
        '@id'      => url('') . '#organization',
        'name'     => $siteName,
        'url'      => url(''),
        'logo'     => base_url('assets/img/og-default.png'),
    ];
}

function schema_website(): array
{
    $siteName = (string) get_setting('site_name', 'ChristmasToNewYear');
    return [
        '@context'   => 'https://schema.org',
        '@type'      => 'WebSite',
        '@id'        => url('') . '#website',
        'name'       => $siteName,
        'url'        => url(''),
        'description' => (string) get_setting('site_description', ''),
        'inLanguage' => 'en',
    ];
}

function schema_web_application(): array
{
    $siteName = (string) get_setting('site_name', 'ChristmasToNewYear');
    return [
        '@context'            => 'https://schema.org',
        '@type'               => 'WebApplication',
        'name'                => $siteName . ' Greeting Card Creator',
        'url'                 => url('create-greeting'),
        'description'         => 'Create a free animated Christmas or New Year greeting card, get a unique shareable link and send it to friends and family.',
        'applicationCategory' => 'MultimediaApplication',
        'operatingSystem'     => 'Any',
        'browserRequirements' => 'Requires JavaScript',
        'inLanguage'          => 'en',
        'offers'              => [
            '@type'         => 'Offer',
            'price'         => '0',
            'priceCurrency' => 'USD',
        ],
        'isPartOf'            => ['@id' => url('') . '#website'],
        'publisher'           => ['@id' => url('') . '#organization'],
    ];
}

/** BreadcrumbList from a list of [name, path] pairs (home is added first). */
function schema_breadcrumbs(array $trail): array
{
    $items = [['name' => 'Home', 'path' => '']];
    foreach ($trail as $item) {
        $items[] = $item;
    }

    $list = [];
    foreach ($items as $i => $item) {
        $list[] = [
            '@type'    => 'ListItem',
            'position' => $i + 1,
            'name'     => $item['name'],
            'item'     => url($item['path']),
        ];
    }

    return [
        '@context'        => 'https://schema.org',
        '@type'           => 'BreadcrumbList',
        'itemListElement' => $list,
    ];
}

/** FAQPage from a list of ['q' => question, 'a' => answer] pairs. */
function schema_faq(array $faqs): array
{
    $questions = [];
    foreach ($faqs as $faq) {
        $questions[] = [
            '@type'          => 'Question',
            'name'           => $faq['q'],
            'acceptedAnswer' => [
                '@type' => 'Answer',
                'text'  => $faq['a'],
            ],
        ];
    }
    return [
        '@context'   => 'https://schema.org',
        '@type'      => 'FAQPage',
        'mainEntity' => $questions,
    ];
}

/** Visible breadcrumb trail. Each item is ['name' => ..., 'path' => ...]; the last item is the current page. */
function breadcrumbs_html(array $trail): string
{
    $items = [['name' => 'Home', 'path' => '']];
    foreach ($trail as $item) {
        $items[] = $item;
    }
    $last = count($items) - 1;

    $html = '<nav class="breadcrumbs" aria-label="Breadcrumb"><ol>';
    foreach ($items as $i => $item) {
        if ($i === $last) {
            $html .= '<li aria-current="page">' . e($item['name']) . '</li>';
        } else {
            $html .= '<li><a href="' . e(url($item['path'])) . '">' . e($item['name']) . '</a></li>';
        }
    }
    $html .= '</ol></nav>';
    return $html;
}

/** Render one or more JSON-LD blocks for the page head. */
function jsonld_script(array|string $schemas): string
{
    $out = '';
    foreach ((array) $schemas as $schema) {
        $json = json_encode($schema, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG);
        if ($json !== false) {
            $out .= '<script type="application/ld+json">' . $json . '</script>' . "\n";
        }
    }
    return $out;
}
