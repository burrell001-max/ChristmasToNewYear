<?php
declare(strict_types=1);

require_once __DIR__ . '/includes/bootstrap.php';

header('Content-Type: text/plain; charset=UTF-8');

$lines = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /card/',
    'Disallow: /cron/',
    'Disallow: /includes/',
    'Disallow: /config.php',
    'Disallow: /config.sample.php',
    '',
    'Sitemap: ' . url('sitemap.xml'),
];

echo implode("\n", $lines) . "\n";
