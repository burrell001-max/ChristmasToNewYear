<?php
declare(strict_types=1);

/**
 * Router for the PHP built-in server (local development only):
 *   php -S 127.0.0.1:8000 router.php
 *
 * Apache with mod_rewrite uses .htaccess instead.
 */

$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
$path = is_string($path) ? rawurldecode($path) : '/';
$root = __DIR__;

// Block configuration files.
if (preg_match('#^/config(\.sample)?\.php$#', $path) === 1) {
    http_response_code(404);
    $_SERVER['SCRIPT_NAME'] = '/404.php';
    require $root . '/404.php';
    return true;
}

// Route map: regex => [script, extra query params].
$routes = [
    '#^/$#'                                   => ['index.php', []],
    '#^/(create-greeting|create)/?$#'         => ['create.php', []],
    '#^/templates/?$#'                        => ['templates.php', []],
    '#^/about/?$#'                            => ['about.php', []],
    '#^/privacy/?$#'                          => ['privacy.php', []],
    '#^/contact/?$#'                          => ['contact.php', []],
    '#^/christmas-greeting-cards/?$#'         => ['christmas-greeting-cards.php', []],
    '#^/new-year-greeting-cards/?$#'          => ['new-year-greeting-cards.php', []],
    '#^/christmas-messages/?$#'               => ['christmas-messages.php', []],
    '#^/new-year-wishes/?$#'                  => ['new-year-wishes.php', []],
    '#^/sitemap\.xml$#'                       => ['sitemap.php', []],
    '#^/robots\.txt$#'                        => ['robots.php', []],
    '#^/card/([A-Za-z0-9]+)/?$#'              => ['card.php', ['token' => 1]],
];

$_SERVER['SCRIPT_NAME'] = '/index.php';

foreach ($routes as $pattern => [$script, $params]) {
    if (preg_match($pattern, $path, $m) === 1) {
        if (!is_file($root . '/' . $script)) {
            continue;
        }
        foreach ($params as $key => $group) {
            $_GET[$key] = $m[$group];
        }
        require $root . '/' . $script;
        return true;
    }
}

// Real files (CSS, JS, images, .php pages) are served by the built-in server.
$file = realpath($root . $path);
if ($file !== false && is_file($file) && str_starts_with($file, $root) && $path !== '/router.php') {
    if (str_ends_with($file, '.php')) {
        $_SERVER['SCRIPT_NAME'] = $path;
        require $file;
        return true;
    }
    return false;
}

http_response_code(404);
$_SERVER['SCRIPT_NAME'] = '/404.php';
require $root . '/404.php';
return true;
