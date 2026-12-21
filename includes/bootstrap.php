<?php
declare(strict_types=1);

/**
 * ChristmasToNewYear – bootstrap.
 * Every page starts with: require_once __DIR__ . '/includes/bootstrap.php';
 */

if (!defined('INCLUDES_PATH')) {
    define('INCLUDES_PATH', __DIR__);
}
if (!defined('ROOT_PATH')) {
    define('ROOT_PATH', dirname(__DIR__));
}

$configFile = ROOT_PATH . '/config.php';
if (!is_file($configFile)) {
    http_response_code(500);
    header('Content-Type: text/plain; charset=UTF-8');
    exit("ChristmasToNewYear is not set up yet.\nCopy config.sample.php to config.php and fill in your database details.\n");
}

$config = require $configFile;
if (!is_array($config)) {
    http_response_code(500);
    header('Content-Type: text/plain; charset=UTF-8');
    exit("config.php must return an array. See config.sample.php.\n");
}
$GLOBALS['config'] = $config;

date_default_timezone_set((string) ($config['timezone'] ?? 'UTC'));

$debug = (bool) ($config['debug'] ?? false);
error_reporting(E_ALL);
ini_set('display_errors', $debug ? '1' : '0');
ini_set('log_errors', '1');

if (session_status() !== PHP_SESSION_ACTIVE) {
    $secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => '/',
        'secure'   => $secure,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_name('ctny_session');
    session_start();
}

if (PHP_SAPI !== 'cli' && !headers_sent()) {
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: SAMEORIGIN');
    header('Referrer-Policy: strict-origin-when-cross-origin');
    header('Permissions-Policy: geolocation=(), microphone=(), camera=()');
}

require_once INCLUDES_PATH . '/db.php';
require_once INCLUDES_PATH . '/functions.php';
require_once INCLUDES_PATH . '/seo_keywords.php';
require_once INCLUDES_PATH . '/templates.php';
require_once INCLUDES_PATH . '/cards.php';
require_once INCLUDES_PATH . '/messages.php';
