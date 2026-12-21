<?php
declare(strict_types=1);

/**
 * Template catalogue: 4 Christmas, 4 New Year and 1 combined
 * "Christmas to New Year" design. Visual styling lives in assets/css/style.css
 * under the .tpl-{slug} classes.
 */
function templates(): array
{
    static $templates = null;
    if ($templates !== null) {
        return $templates;
    }

    $templates = [
        // ---------- Christmas 🎄 ----------
        'santa-letter' => [
            'name'    => "Santa's Letter",
            'mode'    => 'christmas',
            'emoji'   => '🎅',
            'decor'   => ['🎅', '🎄', '⭐', '🎁'],
            'tagline' => 'A classic red-and-green letter straight from the North Pole.',
        ],
        'winter-wonderland' => [
            'name'    => 'Winter Wonderland',
            'mode'    => 'christmas',
            'emoji'   => '❄️',
            'decor'   => ['❄️', '⛄', '🌲', '✨'],
            'tagline' => 'Soft snow, pine trees and a frosty white glow.',
        ],
        'cozy-fireplace' => [
            'name'    => 'Cozy Fireplace',
            'mode'    => 'christmas',
            'emoji'   => '🕯️',
            'decor'   => ['🕯️', '🎄', '🧦', '🍪'],
            'tagline' => 'Warm candlelight, deep reds and a cup of cocoa by the fire.',
        ],
        'golden-bells' => [
            'name'    => 'Golden Bells',
            'mode'    => 'christmas',
            'emoji'   => '🔔',
            'decor'   => ['🔔', '🎄', '🌟', '🎁'],
            'tagline' => 'Pine green and gold with the joyful ring of bells.',
        ],

        // ---------- New Year 🎆 ----------
        'midnight-countdown' => [
            'name'    => 'Midnight Countdown',
            'mode'    => 'newyear',
            'emoji'   => '🕛',
            'decor'   => ['🕛', '🎆', '✨', '🥂'],
            'tagline' => 'The last seconds before midnight in navy and champagne gold.',
        ],
        'champagne-toast' => [
            'name'    => 'Champagne Toast',
            'mode'    => 'newyear',
            'emoji'   => '🥂',
            'decor'   => ['🥂', '🍾', '✨', '🎊'],
            'tagline' => 'Raise a glass in champagne gold and silver.',
        ],
        'firework-finale' => [
            'name'    => 'Firework Finale',
            'mode'    => 'newyear',
            'emoji'   => '🎆',
            'decor'   => ['🎆', '🎇', '✨', '🎉'],
            'tagline' => 'A sky full of fireworks to start the year with a bang.',
        ],
        'neon-midnight' => [
            'name'    => 'Neon Midnight',
            'mode'    => 'newyear',
            'emoji'   => '💖',
            'decor'   => ['💖', '🎆', '⚡', '✨'],
            'tagline' => 'Midnight navy with a bold hot pink neon accent.',
        ],

        // ---------- Combined 🎄🎆 ----------
        'christmas-to-new-year' => [
            'name'    => 'Christmas to New Year',
            'mode'    => 'combined',
            'emoji'   => '🎄🎆',
            'decor'   => ['🎄', '🎁', '🥂', '🎆'],
            'tagline' => 'One card that carries joy from Christmas Day all the way to the New Year.',
        ],
    ];

    return $templates;
}

/** Slugs of the templates in catalogue order. */
function template_slugs(): array
{
    return array_keys(templates());
}

/** One template by slug, or null when the slug is unknown. */
function template_by_slug(string $slug): ?array
{
    $templates = templates();
    return isset($templates[$slug]) ? ['slug' => $slug] + $templates[$slug] : null;
}

/** Templates filtered by seasonal mode. */
function templates_by_mode(string $mode): array
{
    $result = [];
    foreach (templates() as $slug => $template) {
        if ($template['mode'] === $mode) {
            $result[$slug] = ['slug' => $slug] + $template;
        }
    }
    return $result;
}

/** All templates as a list with their slug included. */
function template_list(): array
{
    $result = [];
    foreach (templates() as $slug => $template) {
        $result[] = ['slug' => $slug] + $template;
    }
    return $result;
}

/** Human label for a seasonal mode. */
function mode_label(string $mode): string
{
    return match ($mode) {
        'newyear'  => '🎆 New Year',
        'combined' => '🎄🎆 Christmas → New Year',
        default    => '🎄 Christmas',
    };
}

/** The greeting line for a card theme. */
function card_greeting(string $theme): string
{
    return match ($theme) {
        'newyear'  => 'Happy New Year',
        'combined' => 'Merry Christmas & Happy New Year',
        default    => 'Merry Christmas',
    };
}

/** Firework colours for each theme (used by the canvas animation). */
function theme_firework_colors(string $theme): string
{
    return $theme === 'combined'
        ? '#ffd97a,#ff6b6b,#7ee0a8,#ff2d95,#e3c27c'
        : '#e3c27c,#c7ccd6,#ff2d95,#7dd3fc,#ffd97a';
}
