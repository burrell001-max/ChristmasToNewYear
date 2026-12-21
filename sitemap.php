<?php
declare(strict_types=1);

require_once __DIR__ . '/includes/bootstrap.php';

header('Content-Type: application/xml; charset=UTF-8');

$lastmod = date('Y-m-d');

// path => [changefreq, priority]
$pages = [
    ''                          => ['daily', '1.0'],
    'christmas-greeting-cards'  => ['daily', '0.9'],
    'new-year-greeting-cards'   => ['daily', '0.9'],
    'create-greeting'           => ['weekly', '0.9'],
    'christmas-messages'        => ['weekly', '0.8'],
    'new-year-wishes'           => ['weekly', '0.8'],
    'templates'                 => ['weekly', '0.7'],
    'about'                     => ['monthly', '0.4'],
    'contact'                   => ['monthly', '0.3'],
    'privacy'                   => ['yearly', '0.2'],
];

echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
foreach ($pages as $path => [$changefreq, $priority]) {
    echo "  <url>\n";
    echo '    <loc>' . e(url($path)) . "</loc>\n";
    echo '    <lastmod>' . e($lastmod) . "</lastmod>\n";
    echo '    <changefreq>' . $changefreq . "</changefreq>\n";
    echo '    <priority>' . $priority . "</priority>\n";
    echo "  </url>\n";
}
echo "</urlset>\n";
