<?php
declare(strict_types=1);

/**
 * Keyword hints per page.
 *
 * These are internal notes for editing copy and titles. They are stored in
 * $seoMeta['keywords_hint'] and are NEVER printed as a meta keywords tag.
 * Edit this file only; no template changes are needed.
 */
function seo_keyword_map(): array
{
    return [
        'home' => [
            'free Christmas greeting cards',
            'free New Year greeting cards',
            'Christmas e-cards',
            'New Year e-cards',
            'digital holiday card',
            'Christmas to New Year greeting',
        ],
        'create' => [
            'personalized Christmas cards online',
            'free Christmas greeting cards',
            'free New Year greeting cards',
            'animated Christmas card',
            'last-minute Christmas card',
            'Christmas card maker',
        ],
        'templates' => [
            'Christmas e-cards',
            'New Year e-cards',
            'animated Christmas card',
            'Christmas card templates',
            'New Year card templates',
            'digital holiday card',
        ],
        'christmas-greeting-cards' => [
            'free Christmas greeting cards',
            'Christmas e-cards',
            'personalized Christmas cards online',
            'send Christmas greetings online',
            'animated Christmas card',
            'last-minute Christmas card',
            'Christmas messages for friends and family',
            'Christmas to New Year greeting',
        ],
        'new-year-greeting-cards' => [
            'free New Year greeting cards',
            'New Year e-cards',
            'Happy New Year 2027 cards',
            'New Year wishes 2027',
            'send New Year greetings online',
            'digital holiday card',
            'Christmas to New Year greeting',
        ],
        'christmas-messages' => [
            'Christmas messages for friends and family',
            'Christmas wishes',
            'Merry Christmas messages',
            'short Christmas wishes',
            'funny Christmas messages',
            'free Christmas greeting cards',
        ],
        'new-year-wishes' => [
            'New Year wishes 2027',
            'Happy New Year 2027 wishes',
            'Happy New Year 2027 cards',
            'New Year messages for friends and family',
            'short New Year wishes',
            'funny New Year wishes',
            'free New Year greeting cards',
        ],
        'about' => [
            'ChristmasToNewYear',
            'free Christmas greeting cards',
            'free New Year greeting cards',
            'digital holiday card',
        ],
        'contact' => [
            'ChristmasToNewYear contact',
            'Christmas e-cards help',
        ],
        'privacy' => [
            'ChristmasToNewYear privacy',
            'digital holiday card privacy',
        ],
        'card' => [
            'Christmas e-cards',
            'New Year e-cards',
            'Christmas to New Year greeting',
        ],
        'not-found' => [],
    ];
}

/** Keyword hints for one page. Returns an empty array for unknown keys. */
function seo_keywords(string $page): array
{
    $map = seo_keyword_map();
    return $map[$page] ?? [];
}
