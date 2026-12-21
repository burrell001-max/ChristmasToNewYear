<?php
declare(strict_types=1);

require_once __DIR__ . '/includes/bootstrap.php';

http_response_code(404);

$siteName = (string) get_setting('site_name', 'ChristmasToNewYear');
$seoMeta = [
    'title'         => 'Page Not Found 🎄🎆 | ' . $siteName,
    'description'   => "Santa's sleigh and the New Year countdown both took a detour! Head back home or create a holiday greeting card in under a minute.",
    'robots'        => 'noindex, follow',
    'keywords_hint' => seo_keywords('not-found'),
];

require INCLUDES_PATH . '/header.php';
require INCLUDES_PATH . '/partials/not-found.php';
require INCLUDES_PATH . '/footer.php';
