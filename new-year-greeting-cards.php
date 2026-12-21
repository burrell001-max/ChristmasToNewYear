<?php
declare(strict_types=1);

require_once __DIR__ . '/includes/bootstrap.php';

$siteName = (string) get_setting('site_name', 'ChristmasToNewYear');
$expiryDays = card_expiry_days();
$wishesTotal = count_messages(new_year_wish_groups());

$faqs = [
    [
        'q' => 'Are the New Year greeting cards free?',
        'a' => 'Yes. Every New Year e-card on ChristmasToNewYear is free to create and free to send. There is no sign-up, no app and no payment.',
    ],
    [
        'q' => 'Can I send a Happy New Year 2027 card before midnight?',
        'a' => 'Yes. You can create and share your 2027 card at any time. The card shows a live countdown to midnight on January 1, 2027, and on New Year\'s Day it switches to "Happy New Year!" so it works before, during and after the celebration.',
    ],
    [
        'q' => 'What do the New Year cards look like?',
        'a' => 'New Year cards use midnight navy, champagne gold, silver and a hot pink accent, with fireworks on the screen. There are four designs: Midnight Countdown, Champagne Toast, Firework Finale and Neon Midnight. The combined Christmas to New Year template adds snow as well.',
    ],
    [
        'q' => 'How long does a New Year card link stay live?',
        'a' => 'Each card stays live for ' . $expiryDays . ' days after you create it. A card made on December 31 stays open through January and well into February, so friends who are slow to check messages will still see it.',
    ],
    [
        'q' => 'Can I include my New Year resolutions or a personal message?',
        'a' => 'Yes. Add up to 600 characters of your own text, including line breaks and emoji. If you want inspiration, our New Year wishes page has ' . $wishesTotal . ' original messages for 2027 and the "Use this message" button loads any of them straight into the card maker.',
    ],
    [
        'q' => 'Who can open my card?',
        'a' => 'Anyone with the link. Cards are not listed anywhere and are marked noindex for search engines. There is no password, so send the link only to the people the card is meant for.',
    ],
    [
        'q' => 'Will the card stop working after New Year\'s Day?',
        'a' => 'No. The link keeps working for the full ' . $expiryDays . ' days. After New Year\'s Day the card keeps its greeting and simply shows the countdown to the next New Year.',
    ],
];

$seoMeta = [
    'title'         => 'Free New Year Greeting Cards 2027 | ' . $siteName,
    'description'   => 'Send free New Year greeting cards for 2027 online. Choose a navy-and-gold template with fireworks, add your wishes and share one link in a minute. 🎆🥂',
    'robots'        => 'index, follow',
    'canonical'     => url('new-year-greeting-cards'),
    'og_image'      => base_url('assets/img/og-new-year.png'),
    'keywords_hint' => seo_keywords('new-year-greeting-cards'),
    'schema'        => [
        schema_breadcrumbs([['name' => 'New Year Greeting Cards', 'path' => 'new-year-greeting-cards']]),
        schema_faq($faqs),
    ],
];
$activeNav = 'new-year-greeting-cards';

require INCLUDES_PATH . '/header.php';
?>

<section class="section page-head">
  <div class="container">
    <div class="center-box">
      <?= breadcrumbs_html([['name' => 'New Year Greeting Cards', 'path' => 'new-year-greeting-cards']]) ?>
      <p class="eyebrow">🎆 New Year e-cards</p>
      <h1>Free New Year Greeting Cards for 2027</h1>
      <p class="lead">Count down to midnight with a personalized New Year e-card. Fireworks, champagne gold, your wishes for 2027 and one link to share with everyone you love. 🥂</p>
      <div class="cta-row">
        <a class="btn btn-primary btn-lg" href="<?= e(url('create-greeting', ['theme' => 'newyear', 'template' => 'midnight-countdown'])) ?>">Create a New Year Card 🎆</a>
        <a class="btn btn-gold btn-lg" href="#faq">Read the FAQ ✨</a>
      </div>
    </div>
  </div>
</section>

<section class="section section-tight">
  <div class="container">
    <div class="article">
      <p>New Year's Eve is loud, bright and over in a blink. A greeting card lets you hold on to the feeling a little longer and tell someone how much you hope for their year ahead. ChristmasToNewYear makes free New Year greeting cards for 2027 that arrive instantly, cost nothing and look like a little celebration on the screen: midnight navy, champagne gold and fireworks that burst above your message.</p>

      <h2>How to send a Happy New Year 2027 card</h2>
      <ol>
        <li><strong>Choose a New Year template.</strong> Midnight Countdown keeps it classic with navy and gold, Champagne Toast adds silver sparkle, Firework Finale fills the sky with bursts of pink and gold, and Neon Midnight brings a bold hot pink glow. The combined <a href="<?= e(url('templates')) ?>">Christmas to New Year template</a> blends snow and fireworks for one card that covers both holidays.</li>
        <li><strong>Write your New Year wishes.</strong> Add the recipient's name, your name and up to 600 characters for 2027. A short wish is perfect. A funny resolution or a heartfelt thank-you for the past year works even better. Our <a href="<?= e(url('new-year-wishes')) ?>">New Year wishes 2027 page</a> has ready-to-use messages you can drop into the form in one tap.</li>
        <li><strong>Share the link.</strong> Copy your card link or send it straight to WhatsApp, Facebook, X or email. Send it before midnight as a countdown, or on January 1 as the first hello of the year.</li>
      </ol>

      <h2>Fireworks, gold and a live countdown to midnight</h2>
      <p>Every New Year card is animated. Fireworks launch and bloom across the screen in champagne gold, silver and hot pink while the card counts down to January 1 in days, hours, minutes and seconds. On New Year's Day the countdown gives way to "Happy New Year!" and the celebration stays on screen. Visitors who prefer less motion get a calm, still version automatically, and the card works without JavaScript too.</p>

      <h2>New Year card ideas for 2027</h2>
      <ul>
        <li><strong>For family:</strong> thank them for the year that is ending and wish for health, laughter and more dinners together in 2027.</li>
        <li><strong>For friends:</strong> raise a glass to the memories you made in 2026 and to the adventures waiting in 2027.</li>
        <li><strong>For coworkers:</strong> keep it kind and upbeat: calm calendars, great projects and early finishes.</li>
        <li><strong>For a hopeful, reflective tone:</strong> wish for peace, grace and quiet joy in the new year.</li>
        <li><strong>For a laugh:</strong> a playful line about resolutions, snooze buttons or the gym membership you never use.</li>
      </ul>
      <p>Find a ready-made message for each idea in our <a href="<?= e(url('new-year-wishes')) ?>">New Year wishes 2027 library</a>.</p>

      <h2>Why send a digital New Year e-card?</h2>
      <ul>
        <li><strong>Perfect at midnight.</strong> Create it in seconds and send it the moment the clock strikes twelve.</li>
        <li><strong>No postage and no printing.</strong> One link reaches friends and family anywhere in the world.</li>
        <li><strong>It stays open after the party.</strong> Every card remains live for <?= (int) $expiryDays ?> days, so a New Year card made on December 31 works all through January.</li>
        <li><strong>No sign-up, no ads, no tracking.</strong> Just a simple form and one session cookie that keeps it secure.</li>
        <li><strong>Personal and private.</strong> Your card lives on its own link, is not listed on the site and is kept out of search results.</li>
      </ul>

      <div class="cta-panel center-box">
        <h2>Send your New Year greetings online 🎆</h2>
        <p>Three steps, one link and a sky full of fireworks for someone you love. Your free 2027 e-card is a minute away.</p>
        <div class="cta-row">
          <a class="btn btn-gold btn-lg" href="<?= e(url('create-greeting', ['theme' => 'newyear', 'template' => 'midnight-countdown'])) ?>">Create Your New Year Card 🥂</a>
          <a class="btn btn-ghost" href="<?= e(url('new-year-wishes')) ?>">Browse New Year Wishes ✨</a>
        </div>
      </div>

      <h2 id="faq">Frequently asked questions about New Year e-cards</h2>
      <div class="faq-list">
        <?php foreach ($faqs as $i => $faq): ?>
          <details class="faq-item"<?= $i === 0 ? ' open' : '' ?>>
            <summary><?= e($faq['q']) ?></summary>
            <div class="faq-answer"><p><?= e($faq['a']) ?></p></div>
          </details>
        <?php endforeach; ?>
      </div>

      <p class="more-links">Still sending Christmas cards too? Visit our <a href="<?= e(url('christmas-greeting-cards')) ?>">free Christmas greeting cards</a> page and <a href="<?= e(url('christmas-messages')) ?>">Christmas messages</a> library, or see all designs in the <a href="<?= e(url('templates')) ?>">template gallery</a>.</p>
    </div>
  </div>
</section>

<?php require INCLUDES_PATH . '/footer.php'; ?>
