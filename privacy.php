<?php
declare(strict_types=1);

require_once __DIR__ . '/includes/bootstrap.php';

$siteName = (string) get_setting('site_name', 'ChristmasToNewYear');
$expiryDays = card_expiry_days();
$contactEmail = (string) get_setting('contact_email', '');

$seoMeta = [
    'title'         => 'Privacy Policy for Free Holiday E-Cards | ' . $siteName,
    'description'   => 'How ChristmasToNewYear handles your data: no accounts, no analytics, no ads. Cards are public to anyone with the link and are deleted after they expire. 🎄',
    'robots'        => 'index, follow',
    'canonical'     => url('privacy'),
    'keywords_hint' => seo_keywords('privacy'),
    'schema'        => [
        schema_breadcrumbs([['name' => 'Privacy', 'path' => 'privacy']]),
    ],
];
$activeNav = 'privacy';

require INCLUDES_PATH . '/header.php';
?>

<section class="section page-head">
  <div class="container center-box">
    <?= breadcrumbs_html([['name' => 'Privacy', 'path' => 'privacy']]) ?>
    <p class="eyebrow">🔒 Privacy</p>
    <h1>Privacy Policy</h1>
    <p class="lead">Short version: we collect only what a greeting card needs, and every card deletes itself after it expires.</p>
  </div>
</section>

<section class="section section-tight">
  <div class="container">
    <div class="article">
      <p><em>Last updated: December 21, 2026</em></p>

      <h2>What we store when you create a card</h2>
      <p>When you create a greeting card, we save the recipient's name, your name, your message, the chosen template and a few technical facts: a random card link token, the creation time, the expiry time and a view counter. That is all.</p>

      <h2>Who can see a card</h2>
      <p>A card is not indexed by search engines and has no password. Anyone who has the link can open it. Treat the link like you would treat the message itself, and do not write anything private or sensitive in a card.</p>

      <h2>How long we keep data</h2>
      <ul>
        <li><strong>Cards:</strong> expire <?= (int) $expiryDays ?> days after creation. Expired cards show the 404 page and are deleted from the database by a daily cleanup job.</li>
        <li><strong>Contact messages:</strong> kept only as long as needed to answer you.</li>
        <li><strong>Session cookie:</strong> one cookie named <code>ctny_session</code> that keeps your form security token and stops accidental double submissions. It expires when you close your browser.</li>
      </ul>

      <h2>What we do not do</h2>
      <ul>
        <li>No user accounts and no passwords.</li>
        <li>No analytics, tracking pixels or ad networks on our pages.</li>
        <li>No third-party fonts, scripts or embeds. Everything on our pages loads from this site.</li>
        <li>No selling or sharing of personal data.</li>
      </ul>

      <h2>Advertising and sponsored links</h2>
      <p>Some pages include sponsored links to offers from a partner. Every one is clearly marked "Sponsored" or "Ad". These links are plain links: they open the partner site in a new tab only when you click them. They never open by themselves and are never added to the card links or share buttons you send to other people.</p>
      <p>We do not send your card data, names or messages to partners. If you click a sponsored link, the partner site may use its own cookies or tracking under its own privacy policy. We may earn a commission when someone buys through a sponsored link, at no extra cost to you.</p>

      <h2>Server logs</h2>
      <p>Like almost every website, the web server records standard request logs (IP address, time, requested page and browser type) for security and troubleshooting. Ask your host about the retention period that applies to these logs.</p>

      <h2>Children</h2>
      <p>The site is not directed at children under 13, and we do not knowingly collect personal information from them.</p>

      <h2>Your choices</h2>
      <p>You can ask us to delete a card or a contact message early. Include the card link or the name and email you used, and send the request <?php if ($contactEmail !== ''): ?>by email to <a href="mailto:<?= e($contactEmail) ?>"><?= e($contactEmail) ?></a> or <?php endif; ?>through the <a href="<?= e(url('contact')) ?>">contact page</a>. Cards also disappear on their own when they expire.</p>

      <h2>Changes to this policy</h2>
      <p>If this policy changes, we will update the date at the top of this page.</p>
    </div>
  </div>
</section>

<?php require INCLUDES_PATH . '/footer.php'; ?>
