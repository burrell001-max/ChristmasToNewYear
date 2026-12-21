<?php
declare(strict_types=1);

/**
 * ChristmasToNewYear – sample configuration.
 *
 * On the server: copy this file to config.php and fill in real values.
 * config.php is ignored by git and must never be committed.
 */
return [
    // Database (MySQL / MariaDB)
    'db_host'    => 'localhost',
    'db_port'    => 3306,
    'db_name'    => 'christmastonewyear',
    'db_user'    => 'your_db_user',
    'db_pass'    => 'your_db_password',
    'db_charset' => 'utf8mb4',

    // Public site URL, without a trailing slash.
    // Example: 'https://christmastonewyear.com'
    'site_url'   => 'https://christmastonewyear.example.com',

    // Timezone used for countdowns and card expiry.
    'timezone'   => 'UTC',

    // Pretty URLs (/create, /card/TOKEN) need Apache mod_rewrite or router.php.
    // Set to false if your host cannot rewrite URLs; links then use .php paths.
    'clean_urls' => true,

    // Set to true only while debugging. Keep false in production.
    'debug'      => false,
];
