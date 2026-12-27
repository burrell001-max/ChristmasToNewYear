/* ChristmasToNewYear – shared data for the static site.
 *
 * This file works in the browser (window.CTNY) and in Node (require), so the
 * build script in tools/build.js and the pages use the same data.
 *
 * Edit the values below, then run `node tools/build.js` to regenerate the
 * HTML pages, sitemap.xml and robots.txt.
 */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        root.CTNY = factory();
    }
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    /* ------------------------------------------------------------------ */
    /* Site settings                                                      */
    /* ------------------------------------------------------------------ */

    // Base path of the site on GitHub Pages (project sites live under /REPO/).
    // Every link and asset URL starts with this value.
    var BASE = '/ChristmasToNewYear/';

    // Full public URL of the home page, without a trailing slash. Used for
    // canonical links, Open Graph tags, sitemap.xml and robots.txt.
    var SITE_URL = 'https://burrell001-max.github.io/ChristmasToNewYear';

    // How many days a card link stays live. The expiry date is stored inside
    // the card link (expiresAt) and checked by the card page in the browser.
    var EXPIRY_DAYS = 45;

    var SITE = {
        name: 'ChristmasToNewYear',
        tagline: 'Send joy from Christmas to the New Year 🎄🎆',
        description: 'Create a free animated birthday, Christmas or New Year greeting card, get a unique shareable link and share the joy.',
        footerNote: 'Made with 🎄 and 🎆 for everyone you love.',

        // Contact: change this address to the mailbox that should receive
        // messages from the contact page.
        contactEmail: 'hello@christmastonewyear.com',

        // Optional: paste a Formspree form endpoint (for example
        // 'https://formspree.io/f/xxxxxxxx') to send the contact form by
        // fetch() instead of opening the visitor's email app. Leave '' to
        // use the mailto: link.
        formspreeEndpoint: '',

        // Sponsored partner link. This is the ONLY place the URL is stored.
        // It is shown with a visible "Sponsored" label on every page (footer),
        // once midway down some content pages, and in the header nav.
        // Set partnerEnabled to false to remove every sponsored link and the
        // footer disclosure from the whole site, then run `node tools/build.js`.
        partnerEnabled: true,
        partnerUrl: 'https://uplcm.com/4/12540977'
    };

    /* ------------------------------------------------------------------ */
    /* Template catalogue: 4 birthday, 4 Christmas, 4 New Year, 1 combined */
    /* Visual styling lives in assets/css/style.css under .tpl-{slug}.    */
    /* ------------------------------------------------------------------ */

    var templates = [
        {
            slug: 'balloon-party',
            name: 'Balloon Party',
            mode: 'birthday',
            emoji: '🎈',
            decor: ['🎈', '🎉', '🎈', '🎁'],
            tagline: 'Bright floating balloons for a happy, bouncy birthday.'
        },
        {
            slug: 'birthday-cake',
            name: 'Birthday Cake',
            mode: 'birthday',
            emoji: '🎂',
            decor: ['🎂', '✨', '🧁', '🎁'],
            tagline: 'A sweet cake with flickering candles to wish upon.'
        },
        {
            slug: 'confetti-burst',
            name: 'Confetti Burst',
            mode: 'birthday',
            emoji: '🎉',
            decor: ['🎉', '🎊', '✨', '🥳'],
            tagline: 'A shower of colorful confetti for a big celebration.'
        },
        {
            slug: 'elegant-gold',
            name: 'Elegant Gold',
            mode: 'birthday',
            emoji: '🥂',
            decor: ['✨', '🥂', '🌟', '✨'],
            tagline: 'Refined black and gold for a milestone birthday.'
        },
        {
            slug: 'santa-letter',
            name: "Santa's Letter",
            mode: 'christmas',
            emoji: '🎅',
            decor: ['🎅', '🎄', '⭐', '🎁'],
            tagline: 'A classic red-and-green letter straight from the North Pole.'
        },
        {
            slug: 'winter-wonderland',
            name: 'Winter Wonderland',
            mode: 'christmas',
            emoji: '❄️',
            decor: ['❄️', '⛄', '🌲', '✨'],
            tagline: 'Soft snow, pine trees and a frosty white glow.'
        },
        {
            slug: 'cozy-fireplace',
            name: 'Cozy Fireplace',
            mode: 'christmas',
            emoji: '🕯️',
            decor: ['🕯️', '🎄', '🧦', '🍪'],
            tagline: 'Warm candlelight, deep reds and a cup of cocoa by the fire.'
        },
        {
            slug: 'golden-bells',
            name: 'Golden Bells',
            mode: 'christmas',
            emoji: '🔔',
            decor: ['🔔', '🎄', '🌟', '🎁'],
            tagline: 'Pine green and gold with the joyful ring of bells.'
        },
        {
            slug: 'midnight-countdown',
            name: 'Midnight Countdown',
            mode: 'newyear',
            emoji: '🕛',
            decor: ['🕛', '🎆', '✨', '🥂'],
            tagline: 'The last seconds before midnight in navy and champagne gold.'
        },
        {
            slug: 'champagne-toast',
            name: 'Champagne Toast',
            mode: 'newyear',
            emoji: '🥂',
            decor: ['🥂', '🍾', '✨', '🎊'],
            tagline: 'Raise a glass in champagne gold and silver.'
        },
        {
            slug: 'firework-finale',
            name: 'Firework Finale',
            mode: 'newyear',
            emoji: '🎆',
            decor: ['🎆', '🎇', '✨', '🎉'],
            tagline: 'A sky full of fireworks to start the year with a bang.'
        },
        {
            slug: 'neon-midnight',
            name: 'Neon Midnight',
            mode: 'newyear',
            emoji: '💖',
            decor: ['💖', '🎆', '⚡', '✨'],
            tagline: 'Midnight navy with a bold hot pink neon accent.'
        },
        {
            slug: 'christmas-to-new-year',
            name: 'Christmas to New Year',
            mode: 'combined',
            emoji: '🎄🎆',
            decor: ['🎄', '🎁', '🥂', '🎆'],
            tagline: 'One card that carries joy from Christmas Day all the way to the New Year.'
        }
    ];

    /* ------------------------------------------------------------------ */
    /* Message library: 42 Christmas messages and 42 New Year 2027 wishes */
    /* Every message is original copy written for ChristmasToNewYear.     */
    /* ------------------------------------------------------------------ */

    var christmasMessages = {
        family: {
            label: 'For family',
            intro: 'Warm words for parents, siblings, grandparents and kids.',
            items: [
                'To the family that makes every Christmas feel like home: thank you for the laughter, the long dinners and the love that never runs out. Merry Christmas! 🎄❤️',
                'Christmas is the one day when the whole family fits around one table again. Save me a seat, a slice of cake and a second helping of stories. Merry Christmas, family! 🎁',
                'Wishing our family a Christmas full of warm kitchens, loud board games and quiet moments of gratitude. You are my favourite tradition. 🎄✨',
                'To Mum and Dad: thank you for a lifetime of magical Christmases. This year, let us spoil you for a change. We love you! 🎄❤️',
                'To my brothers and sisters: may your stockings be full, your leftovers be plenty and your arguments be short. Merry Christmas! 🎁😄',
                'To my grandparents: your stories are the best gift under our tree. Wishing you a Christmas of comfort, joy and all your favourite sweets. 🎄🍪',
                "For my little ones: may Santa's sleigh land softly, the cookies disappear magically and the morning be full of wonder. Merry Christmas! 🎅🎁"
            ]
        },
        friends: {
            label: 'For friends',
            intro: 'Wishes for the people who feel like family.',
            items: [
                'Another year of inside jokes, late-night calls and showing up for each other. Thank you for being my friend. Merry Christmas! 🎄🥂',
                'We may not see each other as often as we should, but you are never far from my thoughts. Wishing you a Christmas as bright as your smile. ✨',
                'May your Christmas be merry, your snacks be salty and your group chat be drama-free. Love you, friend! 🎄😄',
                'Here is to friends who feel like family: thank you for everything this year. Merry Christmas and a huge hug from me! 🎁❤️',
                'I hope your holidays are full of cozy blankets, good films and people who make you laugh until you cry. Merry Christmas! ❄️✨',
                'Distance cannot stop a good wish: Merry Christmas to one of my favourite people on the planet. 🎄🌍',
                'May your tree stay green, your lights stay twinkling and your new year start with a happy heart. Merry Christmas, friend! 🎄🎆'
            ]
        },
        coworkers: {
            label: 'For coworkers',
            intro: 'Festive notes for colleagues and teams.',
            items: [
                'Thank you for making the workdays brighter and the deadlines lighter. Wishing you a restful Christmas and a brilliant new year! 🎄💼',
                'To a wonderful team: may your holidays be calm, your inbox stay quiet and your coffee stay hot. Merry Christmas! ☕🎁',
                'It is a joy to work with people who help each other every day. Have a peaceful Christmas and a happy New Year! ✨',
                'May your Christmas break feel longer than a Friday afternoon and twice as sweet. Thank you for your great work this year! 🎄',
                'Wishing you a holiday full of rest, great food and zero spreadsheets. Merry Christmas! 😄🎁',
                'Thanks for the teamwork, the patience and the shared laughs this year. Have a lovely Christmas with your family! 🎄❤️',
                'Here is to a new year of good projects, kind colleagues and on-time finishes. Happy holidays from your teammate! 🎆'
            ]
        },
        religious: {
            label: 'Faith and blessings',
            intro: 'Gentle wishes that focus on hope, peace and grace.',
            items: [
                'May the peace and wonder of Christmas fill your heart and home. Wishing you a blessed and joyful celebration. 🎄✨',
                'For unto us a child is born, and with him comes hope, light and love. May your Christmas be filled with grace. 🙏🎄',
                'Let the light of Christmas shine on your path and bring calm to your days. Wishing you a blessed Christmas. ✨',
                'May the season remind us to give generously and love deeply, just as we were taught. Merry Christmas to you and your family. 🎄❤️',
                'Wishing you quiet moments of prayer, warm moments with loved ones and the deep joy of Christmas morning. 🕯️✨',
                'May hope be born again in your heart this Christmas, and may peace live in your home all year. 🎄🙏',
                'With gratitude for the year behind us and faith in the year ahead, I wish you a blessed Christmas. 🕊️✨'
            ]
        },
        funny: {
            label: 'Funny and light',
            intro: 'A little laughter to go with the mince pies.',
            items: [
                'Merry Christmas! I checked my list twice and you are getting the same thing as last year: my wonderful company. 🎅😄',
                'May your plate be full, your socks be warm and your relatives behave. That is a Christmas miracle I can get behind. 🎄🎁',
                'I am not saying I ate too many cookies, but I now qualify as a Christmas legend. Save one for me! 🍪😄',
                'Roses are red, the tree lights are bright, Merry Christmas to you, and please do not eat all the chocolate tonight. 🎄🍫',
                'My gift to you this year is zero spoilers about the holiday film and 100 percent enthusiasm for the snacks. Merry Christmas! 🎬🍿',
                'May Santa bring you everything you asked for, plus a charger for the thing you got last year. 😄🎁',
                'Merry Christmas! I would wrap myself in lights for you, but the electric bill is real. ✨🎄'
            ]
        },
        short: {
            label: 'Short and sweet',
            intro: 'Quick wishes for texts, tags and tiny cards.',
            items: [
                'Merry Christmas! 🎄',
                'Warmest Christmas wishes to you and yours. ❤️',
                'Snow much love this Christmas! ❄️',
                'Happy holidays, stay cozy! 🎁',
                'May your Christmas be bright and merry! ✨',
                'Sending a big Christmas hug! 🎄❤️',
                'Peace, joy and cookies. Merry Christmas! 🍪'
            ]
        }
    };

    var newYearWishes = {
        family: {
            label: 'For family',
            intro: 'New Year wishes for the people who know you best.',
            items: [
                'To my family: thank you for being my safe place in 2026. May 2027 bring us health, laughter and many more dinners around the same table. Happy New Year! 🎆❤️',
                'Wishing our family a 2027 full of small joys, big wins and plenty of reasons to celebrate. Happy New Year! 🥂✨',
                'New year, same family, even more love. May 2027 treat every one of us gently. 🎆🎄',
                'To Mum and Dad: thank you for everything you did this year. Let us make 2027 your best year yet. Happy New Year! ❤️',
                'May our family home be filled with laughter, good health and zero drama in 2027. Cheers to us! 🥂🎆',
                'A new calendar, the same wonderful family. Wishing you a bright and happy 2027! ✨',
                'Happy New Year 2027! May the year bring the kids more fun, the parents more rest and everyone more cake. 🎂🎆'
            ]
        },
        friends: {
            label: 'For friends',
            intro: 'Cheers for the friends who made 2026 brighter.',
            items: [
                '2026 was better because of you. Here is to more adventures, more laughs and more late-night talks in 2027. Happy New Year! 🥂🎆',
                'New year, same amazing friend. Wishing you love, luck and a year that finally gives you what you deserve. ✨',
                'May 2027 bring you the courage to chase big things and the time to enjoy small things. Cheers, friend! 🥂',
                'Another year of memories on the way. Thank you for being you. Happy New Year 2027! 🎆❤️',
                'I hope your 2027 is full of good news, great music and people who make you feel at home. 🥂✨',
                'New Year resolution: keep being the wonderful friend you are. Lucky for me, you have already mastered it. 🎆😄',
                'The countdown to 2027 is almost over, and so are my best wishes for you. Raise a glass and let us make this year unforgettable! 🥂🎇'
            ]
        },
        coworkers: {
            label: 'For coworkers',
            intro: 'New Year wishes for colleagues and teams.',
            items: [
                'Thank you for a year of great teamwork and shared coffee breaks. Wishing you a 2027 full of growth, balance and early finishes. 🥂',
                'Happy New Year to the best colleagues anyone could ask for. May 2027 bring you interesting projects and calm calendars! 🎆',
                'New year, new goals, same great team. Let us make 2027 our best one yet! ✨',
                'Wishing you a 2027 where your ideas get funded, your meetings run short and your holiday allowance gets used. 🥂🎆',
                'Thanks for everything you brought to the team in 2026. Have a restful break and an amazing 2027! 🎇',
                'May the new year bring you a promotion, a raise or at least a chair that does not squeak. Happy 2027! 😄🥂',
                'Here is to a bright 2027 of kindness at work and success for every one of us. Cheers! 🎆'
            ]
        },
        religious: {
            label: 'Faith and hope',
            intro: 'Humble wishes for a peaceful and blessed new year.',
            items: [
                'May 2027 be a year of grace, patience and renewed hope. Wishing you blessings in every season. 🕊️✨',
                'With a thankful heart for the year that ends, I wish you a New Year of peace, faith and quiet joy. 🙏🎆',
                'May the New Year bring light to your path, strength for the journey and love to share. Happy 2027! ✨',
                'Let us begin 2027 with grateful hearts and open hands. Wishing you health and blessings all year long. 🕯️',
                'May your home be filled with harmony, your days with purpose and your new year with hope. 🎆🙏',
                'Wishing you a peaceful New Year and the comfort of knowing you are never alone. 🕊️',
                'New year, new mercies. May 2027 be kind, gentle and abundant for you and the people you love. ✨'
            ]
        },
        funny: {
            label: 'Funny and light',
            intro: 'Resolutions are optional. Laughter is not.',
            items: [
                'My 2027 resolution: read more, move more and eat more cake. Two out of three is a win. Happy New Year! 🎂😄',
                'May your 2027 be better than your browser history and cleaner than your desk. Cheers! 🥂😄',
                'New year, new me, starting with not pressing snooze. Okay, starting with pressing it just once. Happy 2027! ⏰',
                'I wish you 365 days of good hair, fast Wi-Fi and snacks within reach. Happy New Year! 🎆',
                'Let us make 2027 the year we finally use the gym membership we bought in 2025. Or at least find the card. 😄🥂',
                'Happy New Year! May your phone battery always be full and your group chat always be funny. 🔋🎆',
                'Here is to a new year of big dreams and small portions. Have a great 2027! 🥂😄'
            ]
        },
        short: {
            label: 'Short and sweet',
            intro: 'Quick wishes for texts, tags and midnight posts.',
            items: [
                'Happy New Year 2027! 🎆',
                'Cheers to 2027! 🥂',
                'New year, bright start. ✨',
                'Wishing you a sparkling 2027! 🎇',
                'Hello 2027, be good! 💫',
                'Health, joy and good news in 2027. 🥂',
                'Let us make 2027 shine! ✨'
            ]
        }
    };

    /* ------------------------------------------------------------------ */
    /* Birthday message library: 42 original messages                     */
    /* ------------------------------------------------------------------ */

    var birthdayMessages = {
        family: {
            label: "For family",
            intro: "Birthday wishes for parents, siblings and grandparents.",
            items: [
                "Happy birthday to the heart of our family. Thank you for every hug, every meal and every bit of advice. 🎂❤️",
                "Another year of you, and our family is luckier for it. Have the happiest birthday! 🎉",
                "Mum, Dad or whoever taught me to be brave: today we celebrate you. Happy birthday! 🎈",
                "To my sibling and first best friend: I still want the bigger slice of cake. Happy birthday! 🍰",
                "Grandparents like you make childhood magic. Wishing you a birthday full of warmth and smiles. 🌷",
                "Home is wherever we are all singing off-key for you. Happy birthday, we love you! 🎶",
                "May your birthday be as generous and kind to you as you are to all of us. 🎁"
            ]
        },
        friends: {
            label: "For friends",
            intro: "Cheers for the friends who make life fun.",
            items: [
                "Happy birthday, friend! Here is to more adventures, inside jokes and late-night talks. 🥳",
                "You make ordinary days feel like a party, so today deserves a huge one. Happy birthday! 🎉",
                "Thank you for always showing up. Today it is my turn to cheer for you. 🎈",
                "Another trip around the sun and you still shine. Happy birthday! ☀️",
                "I hope your birthday is full of your favourite people, songs and snacks. 🎂",
                "Distance cannot stop this wish: happy birthday to one of my favourite humans. 🌍",
                "May this new year of your life bring the good news you have been waiting for. ✨"
            ]
        },
        coworkers: {
            label: "For coworkers",
            intro: "Friendly notes for colleagues and teams.",
            items: [
                "Happy birthday! Thank you for making work a better place to be. 🎉",
                "Wishing you a birthday with zero urgent emails and plenty of cake. 🍰",
                "The whole team is cheering for you today. Have a wonderful birthday! 🎈",
                "Here is to a great year of good ideas and well-earned breaks. Happy birthday! 🥂",
                "Your patience and good humour make the busy days easier. Enjoy your day! ☕",
                "May your meetings be short and your celebration long. Happy birthday! 😄",
                "It is a pleasure working with you. Wishing you health and success this year. ✨"
            ]
        },
        kids: {
            label: "For kids",
            intro: "Cheerful wishes for little ones.",
            items: [
                "Happy birthday, superstar! Today you are the boss of the balloons. 🎈",
                "You are one year bigger, braver and more brilliant. Hooray for you! 🌟",
                "May your day be full of cake, giggles and the best surprises. 🎂",
                "Roar like a dinosaur, it is your birthday! Have the most fun ever. 🦖",
                "Make a big wish and blow out those candles. Happy birthday! 🕯️",
                "Someone very special is celebrating today, and it is you! 🎉",
                "Happy birthday to our little explorer. Big adventures are waiting! 🚀"
            ]
        },
        funny: {
            label: "Funny and light",
            intro: "A giggle to go with the candles.",
            items: [
                "Happy birthday! You are not older, you are just a limited vintage edition. 🍷",
                "I would have counted your candles, but the fire brigade asked me not to. 🚒",
                "Congratulations on surviving another year of my jokes. Happy birthday! 😄",
                "Age is just a number. Yours is simply a very enthusiastic one. 🎂",
                "Calories do not count on birthdays. I checked with nobody. 🍰",
                "You still look great, especially with the lights dimmed. Happy birthday! 🕯️",
                "My present is my company. No returns, no refunds. 🎁"
            ]
        },
        short: {
            label: "Short and sweet",
            intro: "Quick wishes for texts and tags.",
            items: [
                "Happy birthday! 🎂",
                "Have the best day! 🎉",
                "Wishing you joy all year. ✨",
                "Cheers to you! 🥂",
                "Make a wish! 🕯️",
                "Party time, birthday star! 🌟",
                "Lots of love on your birthday. ❤️"
            ]
        }
    };

    /* ------------------------------------------------------------------ */
    /* Helpers                                                            */
    /* ------------------------------------------------------------------ */

    function templateBySlug(slug) {
        for (var i = 0; i < templates.length; i++) {
            if (templates[i].slug === slug) {
                return templates[i];
            }
        }
        return null;
    }

    function modeLabel(mode) {
        if (mode === 'birthday') {
            return '🎂 Birthday';
        }
        if (mode === 'newyear') {
            return '🎆 New Year';
        }
        if (mode === 'combined') {
            return '🎄🎆 Christmas → New Year';
        }
        return '🎄 Christmas';
    }

    function cardGreeting(theme) {
        if (theme === 'birthday') {
            return 'Happy Birthday';
        }
        if (theme === 'newyear') {
            return 'Happy New Year';
        }
        if (theme === 'combined') {
            return 'Merry Christmas & Happy New Year';
        }
        return 'Merry Christmas';
    }

    function themeFireworkColors(theme) {
        return theme === 'combined'
            ? '#ffd97a,#ff6b6b,#7ee0a8,#ff2d95,#e3c27c'
            : '#e3c27c,#c7ccd6,#ff2d95,#7dd3fc,#ffd97a';
    }

    function countMessages(groups) {
        var total = 0;
        Object.keys(groups).forEach(function (key) {
            total += groups[key].items.length;
        });
        return total;
    }

    /* ------------------------------------------------------------------ */
    /* Countdown (visitor's local time zone)                              */
    /* Rules:                                                             */
    /*  - site / combined: January = "Happy New Year!", before Dec 25 =   */
    /*    days until Christmas, Dec 25-31 = days until the New Year.      */
    /*  - christmas: on Dec 25 = "Merry Christmas!", else next Dec 25.    */
    /*  - newyear: on Jan 1 = "Happy New Year!", else next Jan 1.         */
    /* The heading and the days box always use the same remaining time.   */
    /* ------------------------------------------------------------------ */

    function countdownLabel(phase, total, t) {
        var isChristmas = phase === 'christmas';
        var prefix = isChristmas ? '🎄 ' : '🎆 ';
        var name = isChristmas ? 'Christmas' : 'the New Year';
        var keyBase = isChristmas ? 'christmas' : 'newyear';

        // t(key, {n}) comes from assets/js/i18n.js when a language is active.
        if (typeof t === 'function') {
            if (total >= 86400) {
                return t('countdown.' + keyBase + '.days', { n: Math.floor(total / 86400) });
            }
            if (total >= 3600) {
                return t('countdown.' + keyBase + '.hours', { n: Math.floor(total / 3600) });
            }
            if (total >= 60) {
                return t('countdown.' + keyBase + '.minutes', { n: Math.floor(total / 60) });
            }
            return t('countdown.' + keyBase + '.almost');
        }

        function unit(n, word) {
            return n + ' ' + word + (n === 1 ? '' : 's');
        }
        if (total >= 86400) {
            return prefix + unit(Math.floor(total / 86400), 'day') + ' until ' + name;
        }
        if (total >= 3600) {
            return prefix + unit(Math.floor(total / 3600), 'hour') + ' until ' + name;
        }
        if (total >= 60) {
            return prefix + unit(Math.floor(total / 60), 'minute') + ' until ' + name;
        }
        return prefix + (isChristmas ? 'Christmas is almost here!' : 'The New Year is almost here!');
    }

    function mkDate(y, month, day) {
        return new Date(y, month, day, 0, 0, 0, 0);
    }

    /* Birthday dates are stored as month and day only ("MM-DD"), never a year. */
    function isBirthday(value) {
        var m = /^(\d{2})-(\d{2})$/.exec(String(value || ''));
        if (!m) {
            return false;
        }
        var d = new Date(2000, Number(m[1]) - 1, Number(m[2])); // 2000 is a leap year
        return d.getMonth() === Number(m[1]) - 1 && d.getDate() === Number(m[2]);
    }

    /* Feb 29 is celebrated on Feb 28 in years without a leap day. */
    function birthdayIn(year, value) {
        var month = Number(value.slice(0, 2)) - 1;
        var day = Number(value.slice(3));
        var d = mkDate(year, month, day);
        return d.getMonth() === month ? d : mkDate(year, month + 1, 0);
    }

    function birthdayCountdown(value, now, t) {
        var y = now.getFullYear();
        var today = mkDate(y, now.getMonth(), now.getDate());
        var target = birthdayIn(y, value);
        if (target.getTime() === today.getTime()) {
            return {
                celebrate: true,
                label: typeof t === 'function' ? t('countdown.birthday.celebrate') : '🎂 Happy Birthday! ✨',
                parts: { days: 0, hours: 0, minutes: 0, seconds: 0 }
            };
        }
        if (target < today) {
            target = birthdayIn(y + 1, value);
        }
        var total = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
        var label;
        var unit = total >= 86400 ? ['days', 'day', 86400] : (total >= 3600 ? ['hours', 'hour', 3600] : ['minutes', 'minute', 60]);
        var n = Math.floor(total / unit[2]);
        if (total < 60) {
            label = typeof t === 'function' ? t('countdown.birthday.almost') : '🎂 The birthday is almost here!';
        } else if (typeof t === 'function') {
            label = t('countdown.birthday.' + unit[0], { n: n });
        } else {
            label = '🎂 ' + n + ' ' + unit[1] + (n === 1 ? '' : 's') + ' until the birthday';
        }
        return {
            celebrate: false,
            label: label,
            parts: {
                days: Math.floor(total / 86400),
                hours: Math.floor((total % 86400) / 3600),
                minutes: Math.floor((total % 3600) / 60),
                seconds: total % 60
            }
        };
    }

    function computeCountdown(mode, now, t, birthday) {
        now = now || new Date();
        if (mode === 'birthday' && isBirthday(birthday)) {
            return birthdayCountdown(birthday, now, t);
        }
        var y = now.getFullYear();
        var christmas = mkDate(y, 11, 25);
        var nextNewYear = mkDate(y + 1, 0, 1);
        var phase = 'christmas';
        var target = null;
        var celebrateLabel = null;
        var celebrateKey = 'newyear';

        if (mode === 'christmas') {
            if (now >= christmas && now < mkDate(y, 11, 26)) {
                phase = 'celebrate';
                celebrateLabel = '🎄 Merry Christmas! ✨';
                celebrateKey = 'christmas';
            } else if (now < christmas) {
                target = christmas;
            } else {
                target = mkDate(y + 1, 11, 25);
            }
        } else if (mode === 'newyear') {
            var janFirst = mkDate(y, 0, 1);
            if (now >= janFirst && now < mkDate(y, 0, 2)) {
                phase = 'celebrate';
                celebrateLabel = '🎆 Happy New Year! ✨';
            } else {
                phase = 'newyear';
                target = nextNewYear;
            }
        } else {
            // site or combined
            if (now.getMonth() === 0 && now < nextNewYear) {
                phase = 'celebrate';
                celebrateLabel = '🎆 Happy New Year! ✨';
            } else if (now < christmas) {
                phase = 'christmas';
                target = christmas;
            } else if (now < nextNewYear) {
                phase = 'newyear';
                target = nextNewYear;
            } else {
                phase = 'celebrate';
                celebrateLabel = '🎆 Happy New Year! ✨';
            }
        }

        if (phase === 'celebrate') {
            return {
                celebrate: true,
                label: typeof t === 'function' ? t('countdown.' + celebrateKey + '.celebrate') : celebrateLabel,
                parts: { days: 0, hours: 0, minutes: 0, seconds: 0 }
            };
        }

        var total = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));

        return {
            celebrate: false,
            label: countdownLabel(phase, total, t),
            parts: {
                days: Math.floor(total / 86400),
                hours: Math.floor((total % 86400) / 3600),
                minutes: Math.floor((total % 3600) / 60),
                seconds: total % 60
            }
        };
    }

    return {
        BASE: BASE,
        SITE_URL: SITE_URL,
        EXPIRY_DAYS: EXPIRY_DAYS,
        SITE: SITE,
        templates: templates,
        christmasMessages: christmasMessages,
        newYearWishes: newYearWishes,
        birthdayMessages: birthdayMessages,
        isBirthday: isBirthday,
        templateBySlug: templateBySlug,
        modeLabel: modeLabel,
        cardGreeting: cardGreeting,
        themeFireworkColors: themeFireworkColors,
        countMessages: countMessages,
        computeCountdown: computeCountdown
    };
});
