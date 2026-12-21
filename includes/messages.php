<?php
declare(strict_types=1);

/**
 * Original message library.
 * 42 Christmas messages and 42 New Year 2027 wishes, grouped by recipient.
 * Every message is original copy written for ChristmasToNewYear.
 */

function christmas_message_groups(): array
{
    return [
        'family' => [
            'label' => 'For family',
            'intro' => 'Warm words for parents, siblings, grandparents and kids.',
            'items' => [
                'To the family that makes every Christmas feel like home: thank you for the laughter, the long dinners and the love that never runs out. Merry Christmas! 🎄❤️',
                'Christmas is the one day when the whole family fits around one table again. Save me a seat, a slice of cake and a second helping of stories. Merry Christmas, family! 🎁',
                'Wishing our family a Christmas full of warm kitchens, loud board games and quiet moments of gratitude. You are my favourite tradition. 🎄✨',
                'To Mum and Dad: thank you for a lifetime of magical Christmases. This year, let us spoil you for a change. We love you! 🎄❤️',
                'To my brothers and sisters: may your stockings be full, your leftovers be plenty and your arguments be short. Merry Christmas! 🎁😄',
                'To my grandparents: your stories are the best gift under our tree. Wishing you a Christmas of comfort, joy and all your favourite sweets. 🎄🍪',
                "For my little ones: may Santa's sleigh land softly, the cookies disappear magically and the morning be full of wonder. Merry Christmas! 🎅🎁",
            ],
        ],
        'friends' => [
            'label' => 'For friends',
            'intro' => 'Wishes for the people who feel like family.',
            'items' => [
                'Another year of inside jokes, late-night calls and showing up for each other. Thank you for being my friend. Merry Christmas! 🎄🥂',
                'We may not see each other as often as we should, but you are never far from my thoughts. Wishing you a Christmas as bright as your smile. ✨',
                'May your Christmas be merry, your snacks be salty and your group chat be drama-free. Love you, friend! 🎄😄',
                'Here is to friends who feel like family: thank you for everything this year. Merry Christmas and a huge hug from me! 🎁❤️',
                'I hope your holidays are full of cozy blankets, good films and people who make you laugh until you cry. Merry Christmas! ❄️✨',
                'Distance cannot stop a good wish: Merry Christmas to one of my favourite people on the planet. 🎄🌍',
                'May your tree stay green, your lights stay twinkling and your new year start with a happy heart. Merry Christmas, friend! 🎄🎆',
            ],
        ],
        'coworkers' => [
            'label' => 'For coworkers',
            'intro' => 'Festive notes for colleagues and teams.',
            'items' => [
                'Thank you for making the workdays brighter and the deadlines lighter. Wishing you a restful Christmas and a brilliant new year! 🎄💼',
                'To a wonderful team: may your holidays be calm, your inbox stay quiet and your coffee stay hot. Merry Christmas! ☕🎁',
                'It is a joy to work with people who help each other every day. Have a peaceful Christmas and a happy New Year! ✨',
                'May your Christmas break feel longer than a Friday afternoon and twice as sweet. Thank you for your great work this year! 🎄',
                'Wishing you a holiday full of rest, great food and zero spreadsheets. Merry Christmas! 😄🎁',
                'Thanks for the teamwork, the patience and the shared laughs this year. Have a lovely Christmas with your family! 🎄❤️',
                'Here is to a new year of good projects, kind colleagues and on-time finishes. Happy holidays from your teammate! 🎆',
            ],
        ],
        'religious' => [
            'label' => 'Faith and blessings',
            'intro' => 'Gentle wishes that focus on hope, peace and grace.',
            'items' => [
                'May the peace and wonder of Christmas fill your heart and home. Wishing you a blessed and joyful celebration. 🎄✨',
                'For unto us a child is born, and with him comes hope, light and love. May your Christmas be filled with grace. 🙏🎄',
                'Let the light of Christmas shine on your path and bring calm to your days. Wishing you a blessed Christmas. ✨',
                'May the season remind us to give generously and love deeply, just as we were taught. Merry Christmas to you and your family. 🎄❤️',
                'Wishing you quiet moments of prayer, warm moments with loved ones and the deep joy of Christmas morning. 🕯️✨',
                'May hope be born again in your heart this Christmas, and may peace live in your home all year. 🎄🙏',
                'With gratitude for the year behind us and faith in the year ahead, I wish you a blessed Christmas. 🕊️✨',
            ],
        ],
        'funny' => [
            'label' => 'Funny and light',
            'intro' => 'A little laughter to go with the mince pies.',
            'items' => [
                'Merry Christmas! I checked my list twice and you are getting the same thing as last year: my wonderful company. 🎅😄',
                'May your plate be full, your socks be warm and your relatives behave. That is a Christmas miracle I can get behind. 🎄🎁',
                'I am not saying I ate too many cookies, but I now qualify as a Christmas legend. Save one for me! 🍪😄',
                'Roses are red, the tree lights are bright, Merry Christmas to you, and please do not eat all the chocolate tonight. 🎄🍫',
                'My gift to you this year is zero spoilers about the holiday film and 100 percent enthusiasm for the snacks. Merry Christmas! 🎬🍿',
                'May Santa bring you everything you asked for, plus a charger for the thing you got last year. 😄🎁',
                'Merry Christmas! I would wrap myself in lights for you, but the electric bill is real. ✨🎄',
            ],
        ],
        'short' => [
            'label' => 'Short and sweet',
            'intro' => 'Quick wishes for texts, tags and tiny cards.',
            'items' => [
                'Merry Christmas! 🎄',
                'Warmest Christmas wishes to you and yours. ❤️',
                'Snow much love this Christmas! ❄️',
                'Happy holidays, stay cozy! 🎁',
                'May your Christmas be bright and merry! ✨',
                'Sending a big Christmas hug! 🎄❤️',
                'Peace, joy and cookies. Merry Christmas! 🍪',
            ],
        ],
    ];
}

function new_year_wish_groups(): array
{
    return [
        'family' => [
            'label' => 'For family',
            'intro' => 'New Year wishes for the people who know you best.',
            'items' => [
                'To my family: thank you for being my safe place in 2026. May 2027 bring us health, laughter and many more dinners around the same table. Happy New Year! 🎆❤️',
                'Wishing our family a 2027 full of small joys, big wins and plenty of reasons to celebrate. Happy New Year! 🥂✨',
                'New year, same family, even more love. May 2027 treat every one of us gently. 🎆🎄',
                'To Mum and Dad: thank you for everything you did this year. Let us make 2027 your best year yet. Happy New Year! ❤️',
                'May our family home be filled with laughter, good health and zero drama in 2027. Cheers to us! 🥂🎆',
                'A new calendar, the same wonderful family. Wishing you a bright and happy 2027! ✨',
                'Happy New Year 2027! May the year bring the kids more fun, the parents more rest and everyone more cake. 🎂🎆',
            ],
        ],
        'friends' => [
            'label' => 'For friends',
            'intro' => 'Cheers for the friends who made 2026 brighter.',
            'items' => [
                '2026 was better because of you. Here is to more adventures, more laughs and more late-night talks in 2027. Happy New Year! 🥂🎆',
                'New year, same amazing friend. Wishing you love, luck and a year that finally gives you what you deserve. ✨',
                'May 2027 bring you the courage to chase big things and the time to enjoy small things. Cheers, friend! 🥂',
                'Another year of memories on the way. Thank you for being you. Happy New Year 2027! 🎆❤️',
                'I hope your 2027 is full of good news, great music and people who make you feel at home. 🥂✨',
                'New Year resolution: keep being the wonderful friend you are. Lucky for me, you have already mastered it. 🎆😄',
                'The countdown to 2027 is almost over, and so are my best wishes for you. Raise a glass and let us make this year unforgettable! 🥂🎇',
            ],
        ],
        'coworkers' => [
            'label' => 'For coworkers',
            'intro' => 'New Year wishes for colleagues and teams.',
            'items' => [
                'Thank you for a year of great teamwork and shared coffee breaks. Wishing you a 2027 full of growth, balance and early finishes. 🥂',
                'Happy New Year to the best colleagues anyone could ask for. May 2027 bring you interesting projects and calm calendars! 🎆',
                'New year, new goals, same great team. Let us make 2027 our best one yet! ✨',
                'Wishing you a 2027 where your ideas get funded, your meetings run short and your holiday allowance gets used. 🥂🎆',
                'Thanks for everything you brought to the team in 2026. Have a restful break and an amazing 2027! 🎇',
                'May the new year bring you a promotion, a raise or at least a chair that does not squeak. Happy 2027! 😄🥂',
                'Here is to a bright 2027 of kindness at work and success for every one of us. Cheers! 🎆',
            ],
        ],
        'religious' => [
            'label' => 'Faith and hope',
            'intro' => 'Humble wishes for a peaceful and blessed new year.',
            'items' => [
                'May 2027 be a year of grace, patience and renewed hope. Wishing you blessings in every season. 🕊️✨',
                'With a thankful heart for the year that ends, I wish you a New Year of peace, faith and quiet joy. 🙏🎆',
                'May the New Year bring light to your path, strength for the journey and love to share. Happy 2027! ✨',
                'Let us begin 2027 with grateful hearts and open hands. Wishing you health and blessings all year long. 🕯️',
                'May your home be filled with harmony, your days with purpose and your new year with hope. 🎆🙏',
                'Wishing you a peaceful New Year and the comfort of knowing you are never alone. 🕊️',
                'New year, new mercies. May 2027 be kind, gentle and abundant for you and the people you love. ✨',
            ],
        ],
        'funny' => [
            'label' => 'Funny and light',
            'intro' => 'Resolutions are optional. Laughter is not.',
            'items' => [
                'My 2027 resolution: read more, move more and eat more cake. Two out of three is a win. Happy New Year! 🎂😄',
                'May your 2027 be better than your browser history and cleaner than your desk. Cheers! 🥂😄',
                'New year, new me, starting with not pressing snooze. Okay, starting with pressing it just once. Happy 2027! ⏰',
                'I wish you 365 days of good hair, fast Wi-Fi and snacks within reach. Happy New Year! 🎆',
                'Let us make 2027 the year we finally use the gym membership we bought in 2025. Or at least find the card. 😄🥂',
                'Happy New Year! May your phone battery always be full and your group chat always be funny. 🔋🎆',
                'Here is to a new year of big dreams and small portions. Have a great 2027! 🥂😄',
            ],
        ],
        'short' => [
            'label' => 'Short and sweet',
            'intro' => 'Quick wishes for texts, tags and midnight posts.',
            'items' => [
                'Happy New Year 2027! 🎆',
                'Cheers to 2027! 🥂',
                'New year, bright start. ✨',
                'Wishing you a sparkling 2027! 🎇',
                'Hello 2027, be good! 💫',
                'Health, joy and good news in 2027. 🥂',
                'Let us make 2027 shine! ✨',
            ],
        ],
    ];
}

/** Total number of messages in a library. */
function count_messages(array $groups): int
{
    $total = 0;
    foreach ($groups as $group) {
        $total += count($group['items']);
    }
    return $total;
}
