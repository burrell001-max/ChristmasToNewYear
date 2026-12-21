<?php
declare(strict_types=1);

/**
 * Shared PDO connection to MySQL.
 */
function db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $c = config();
    $dsn = sprintf(
        'mysql:host=%s;port=%d;dbname=%s;charset=%s',
        (string) ($c['db_host'] ?? 'localhost'),
        (int) ($c['db_port'] ?? 3306),
        (string) ($c['db_name'] ?? ''),
        (string) ($c['db_charset'] ?? 'utf8mb4')
    );

    try {
        $pdo = new PDO($dsn, (string) ($c['db_user'] ?? ''), (string) ($c['db_pass'] ?? ''), [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ]);
    } catch (PDOException $e) {
        error_log('ChristmasToNewYear database connection failed: ' . $e->getMessage());
        http_response_code(500);
        header('Content-Type: text/plain; charset=UTF-8');
        exit("We could not reach the database. Please try again in a moment.\n");
    }

    return $pdo;
}
