<?php
declare(strict_types=1);

require_once __DIR__ . '/includes/bootstrap.php';

$siteName = (string) get_setting('site_name', 'ChristmasToNewYear');
$expiryDays = card_expiry_days();
$messagesTotal = count_messages(christmas_message_groups());

$faqs = [
    [
        'q' => 'Are these Christmas greeting cards really free?',
        'a' => 'Yes. You can create and send as many Christmas e-cards as you like at no cost. There is no account, no trial and no credit card. The site is supported by its own small team and has no ads.',
    ],
    [
        'q' => 'Do I need an account or an app to send a Christmas card?',
        'a' => 'No account and no app are needed. Fill in the short form in your web browser, get your link, and share it by text, email or chat. Your recipient only needs the link to open the card.',
    ],
    [
        'q' => 'How long does a Christmas card link stay live?',
        'a' => 'Each card stays live for ' . $expiryDays . ' days from the moment you create it. A card made in December therefore stays open through Christmas, New Year and most of January, so late readers do not miss it.',
    ],
    [
        'q' => 'Can I send a card on Christmas Eve or Christmas Day?',
        'a' => 'Yes. Cards are created instantly, so a last-minute Christmas card works even on the morning of December 24 or on Christmas Day itself. The animated card shows a countdown to the New Year once December 25 arrives.',
    ],
    [
        'q' => 'What does the recipient see when they open my card?',
        'a' => 'They see a full-screen animated card with their name, your message, your signature and a live countdown. Christmas cards have falling snow and a design such as Santa\'s Letter, Winter Wonderland, Cozy Fireplace or Golden Bells.',
    ],
    [
        'q' => 'Who can see the card I create?',
        'a' => 'Only people who have the link. Cards are not listed on the site and are marked noindex so search engines do not show them. The link is not password protected, so share it only with the people you wrote the card for.',
    ],
    [
        'q' => 'Can I write my own message in the card?',
        'a' => 'Of course. Every card carries your own words of up to 600 characters, including line breaks and emoji. If you need inspiration, our Christmas messages page has ' . $messagesTotal . ' original ideas you can load into the form with one tap.',
    ],
];

$seoMeta = [
    'title'         => 'Free Christmas Greeting Cards | ' . $siteName,
    'description'   => 'Send free Christmas greeting cards online with ChristmasToNewYear. Pick a festive template, add your message and share one link in under a minute. 🎄✨',
    'robots'        => 'index, follow',
    'canonical'     => url('christmas-greeting-cards'),
    'og_image'      => base_url('assets/img/og-christmas.png'),
    'keywords_hint' => seo_keywords('christmas-greeting-cards'),
    'schema'        => [
        schema_breadcrumbs([['name' => 'Christmas Greeting Cards', 'path' => 'christmas-greeting-cards']]),
        schema_faq($faqs),
    ],
];
$activeNav = 'christmas-greeting-cards';

require INCLUDES_PATH . '/header.php';
?>

<section class="section page-head">
  <div class="container">
    <div class="center-box">
      <?= breadcrumbs_html([['name' => 'Christmas Greeting Cards', 'path' => 'christmas-greeting-cards']]) ?>
      <p class="eyebrow">🎄 Christmas e-cards</p>
      <h1>Free Christmas Greeting Cards to Send Online</h1>
      <p class="lead">Send a personalized Christmas e-card with falling snow, your own message and one shareable link. No sign-up, no postage and no waiting for the postman. 🎁</p>
      <div class="cta-row">
        <a class="btn btn-primary btn-lg" href="<?= e(url('create-greeting', ['theme' => 'christmas', 'template' => 'santa-letter'])) ?>">Create a Christmas Card 🎄</a>
        <a class="btn btn-gold btn-lg" href="#faq">Read the FAQ ✨</a>
      </div>
    </div>
  </div>
</section>

<section class="section section-tight">
  <div class="container">
    <div class="article">
      <p>Christmas is the season for warm words, and a greeting card is still one of the kindest ways to say "I am thinking of you". A digital Christmas card is just as personal as paper, but it arrives in seconds, costs nothing and can carry a little animation: gentle snow, a glowing greeting and a live countdown to the big day. ChristmasToNewYear makes free Christmas greeting cards that look lovely on any phone, tablet or computer.</p>

      <h2>How to send a Christmas greeting card in three steps</h2>
      <ol>
        <li><strong>Pick a Christmas template.</strong> Choose Santa's Letter for a classic red-and-green look, Winter Wonderland for frosty whites and pines, Cozy Fireplace for candlelit warmth or Golden Bells for pine green and gold. You can also pick the combined <a href="<?= e(url('templates')) ?>">Christmas to New Year template</a> if you want one card to cover both holidays.</li>
        <li><strong>Write your message.</strong> Add the recipient's name, your name and up to 600 characters of your own words. Short and sweet works. Funny works. A line from the heart works best. Need help? Browse our <a href="<?= e(url('christmas-messages')) ?>">Christmas messages for friends and family</a> and tap "Use this message" to fill the form for you.</li>
        <li><strong>Share your link.</strong> Press the button and you land on your finished card with a share panel. Copy the link or send it in one tap to WhatsApp, Facebook, X or email. Your recipient opens the card and sees their name in lights.</li>
      </ol>

      <h2>Animated Christmas e-cards with falling snow</h2>
      <p>Every Christmas card on the site is animated. Snowflakes drift across the screen while the greeting appears in a design that matches the template you chose. The card also shows how many days are left until Christmas, counting down in days, hours, minutes and seconds. On December 25 the card says "Merry Christmas!" and then turns its attention to New Year. If a visitor prefers less motion, the animation switches off automatically for anyone whose device asks for reduced motion.</p>

      <h2>Christmas card ideas for everyone on your list</h2>
      <p>A Christmas card sounds better when it sounds like you. Here are a few directions to try:</p>
      <ul>
        <li><strong>For family:</strong> mention a tradition only you share, like the long dinner, the board game that always ends in laughter or Grandma's cookies.</li>
        <li><strong>For friends:</strong> thank them for a year of inside jokes and late-night talks, and wish them a cozy break.</li>
        <li><strong>For coworkers:</strong> keep it warm and simple: a calm holiday, a quiet inbox and a brilliant new year.</li>
        <li><strong>For a faithful or reflective tone:</strong> focus on hope, peace and light.</li>
        <li><strong>For a laugh:</strong> a playful one-liner about cookies, socks or Santa's list works every time.</li>
      </ul>
      <p>Our <a href="<?= e(url('christmas-messages')) ?>">Christmas message library</a> has ready-made examples for each of these ideas, grouped by recipient.</p>

      <h2>Why send a digital holiday card?</h2>
      <ul>
        <li><strong>It is a true last-minute Christmas card.</strong> Create it on Christmas Eve and the link works the moment you send it.</li>
        <li><strong>No postage, no printing, no stamps.</strong> One link reaches family across the country or across the world.</li>
        <li><strong>It stays live after the big day.</strong> Cards remain open for <?= (int) $expiryDays ?> days, so a Christmas card made in December keeps working through New Year and into early February.</li>
        <li><strong>No sign-up and no tracking.</strong> There are no accounts, no analytics scripts and no ads. One simple session cookie keeps the form safe.</li>
        <li><strong>Personalized Christmas cards online, made simple.</strong> Two names, one message and a template of your choice. That is all it takes.</li>
      </ul>

      <div class="cta-panel center-box">
        <h2>Send your Christmas greetings online 🎄</h2>
        <p>Write it, preview it, share it. Your free animated Christmas e-card is ready in under a minute.</p>
        <div class="cta-row">
          <a class="btn btn-gold btn-lg" href="<?= e(url('create-greeting', ['theme' => 'christmas', 'template' => 'santa-letter'])) ?>">Create Your Christmas Card 🎁</a>
          <a class="btn btn-ghost" href="<?= e(url('christmas-messages')) ?>">Browse Christmas Messages ✨</a>
        </div>
      </div>

      <h2 id="faq">Frequently asked questions about Christmas e-cards</h2>
      <div class="faq-list">
        <?php foreach ($faqs as $i => $faq): ?>
          <details class="faq-item"<?= $i === 0 ? ' open' : '' ?>>
            <summary><?= e($faq['q']) ?></summary>
            <div class="faq-answer"><p><?= e($faq['a']) ?></p></div>
          </details>
        <?php endforeach; ?>
      </div>

      <p class="more-links">Planning ahead for the new year? See our <a href="<?= e(url('new-year-greeting-cards')) ?>">free New Year greeting cards</a> and <a href="<?= e(url('new-year-wishes')) ?>">New Year wishes 2027</a>, or browse the full <a href="<?= e(url('templates')) ?>">template gallery</a>.</p>
    </div>
  </div>
</section>

<?php require INCLUDES_PATH . '/footer.php'; ?>
