<?php
declare(strict_types=1);

/**
 * Delete expired greeting cards.
 *
 * Run once a day from cron:
 *   0 3 * * * /usr/bin/php /path/to/christmastonewyear/cron/purge.php >> /path/to/christmastonewyear/logs/purge.log 2>&1
 *
 * Expired cards already show the 404 page on every request; this job keeps
 * the database tidy.
 */

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    header('Content-Type: text/plain; charset=UTF-8');
    exit("This script runs from the command line only.\n");
}

require_once dirname(__DIR__) . '/includes/bootstrap.php';

try {
    $deleted = purge_expired_cards();
    echo date('Y-m-d H:i:s') . " Purged {$deleted} expired card(s).\n";
    exit(0);
} catch (Throwable $e) {
    fwrite(STDERR, date('Y-m-d H:i:s') . ' Purge failed: ' . $e->getMessage() . "\n");
    exit(1);
}
