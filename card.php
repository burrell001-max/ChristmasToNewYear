<?php
declare(strict_types=1);

require_once __DIR__ . '/includes/bootstrap.php';

$siteName = (string) get_setting('site_name', 'ChristmasToNewYear');
$token = get_string('token');
$card = find_card($token);

// Unknown or expired link → holiday 404 page.
if ($card === null) {
    http_response_code(404);
    $notFoundHeading = '🎄🎆 This card has expired or never existed';
    $notFoundText = 'The link may be mistyped, or the card has reached the end of its life. Greetings stay live for ' . card_expiry_days() . ' days. Why not send a fresh one?';
    $seoMeta = [
        'title'       => 'Card Not Found | ' . $siteName,
        'description' => 'This greeting card link is unknown or has expired. Create a free Christmas or New Year greeting card in under a minute.',
        'robots'      => 'noindex, follow',
    ];
    require INCLUDES_PATH . '/header.php';
    require INCLUDES_PATH . '/partials/not-found.php';
    require INCLUDES_PATH . '/footer.php';
    exit;
}

$template = template_by_slug((string) $card['template']) ?? template_by_slug('santa-letter');
$theme = in_array($card['theme'], ['christmas', 'newyear', 'combined'], true) ? (string) $card['theme'] : 'christmas';
$justCreated = get_string('created') === '1';

// Count one view per visitor session. The creator's own visit never counts.
if ($justCreated) {
    $_SESSION['viewed'][(string) $card['token']] = true;
} elseif (empty($_SESSION['viewed'][(string) $card['token']])) {
    increment_card_views((int) $card['id']);
    $_SESSION['viewed'][(string) $card['token']] = true;
}

$recipient = (string) $card['recipient_name'];
$sender = (string) $card['sender_name'];
$message = (string) $card['message'];
$cardUrl = url('card/' . $card['token']);
$greeting = card_greeting($theme);
$countdown = countdown_for($theme);
$hasSnow = $theme === 'christmas' || $theme === 'combined';
$hasFireworks = $theme === 'newyear' || $theme === 'combined';
$fxColors = theme_firework_colors($theme);
$expiresAt = new DateTimeImmutable((string) $card['expires_at']);

$pageTheme = $theme;
$bodyClass = 'page-card tpl-' . $template['slug'];
$headerMinimal = true;
$seoMeta = [
    'title'         => 'A holiday card for ' . $recipient . ' from ' . $sender . ' 🎄 | ' . $siteName,
    'description'   => 'Open your personalized ' . ($theme === 'newyear' ? 'New Year' : ($theme === 'combined' ? 'Christmas and New Year' : 'Christmas')) . ' card from ' . $sender . '. Create and send your own free animated card in under a minute.',
    'robots'        => 'noindex, follow',
    'og_type'       => 'article',
    'keywords_hint' => seo_keywords('card'),
];

require INCLUDES_PATH . '/header.php';
?>

<div class="card-stage">
  <?php if ($hasSnow): ?>
    <canvas class="fx-canvas" data-fx="snow" aria-hidden="true"></canvas>
  <?php endif; ?>
  <?php if ($hasFireworks): ?>
    <canvas class="fx-canvas" data-fx="fireworks" data-colors="<?= e($fxColors) ?>" aria-hidden="true"></canvas>
  <?php endif; ?>

  <?php if ($justCreated): ?>
    <section class="share-panel" aria-label="Share your card">
      <p class="share-title">🎉 Your card is ready! Share this link:</p>
      <div class="share-link-row">
        <label class="sr-only" for="card-url">Your card link</label>
        <input type="text" id="card-url" class="share-url" value="<?= e($cardUrl) ?>" readonly>
        <button type="button" class="btn btn-gold btn-sm" data-copy="#card-url">Copy link</button>
      </div>
      <p class="share-label">Or send it with one tap:</p>
      <?= share_buttons_html($cardUrl, 'I made you a holiday card! 🎄🎆', '#card-url', $greeting . ', ' . $recipient . '!') ?>
      <p class="share-hint">This card stays live until <?= e($expiresAt->format('F j, Y')) ?>. 🔗</p>
    </section>
  <?php else: ?>
    <input type="hidden" id="card-url" value="<?= e($cardUrl) ?>">
  <?php endif; ?>

  <article class="greeting-card" aria-labelledby="card-title">
    <p class="card-decor" aria-hidden="true"><?= implode(' ', array_map('e', $template['decor'])) ?></p>
    <p class="card-eyebrow"><?= e($template['name']) ?> <?= e($template['emoji']) ?></p>
    <h1 class="card-title" id="card-title"><?= e($greeting) ?>, <span class="card-recipient"><?= e($recipient) ?></span>!</h1>
    <p class="card-message"><?= e($message) ?></p>
    <p class="card-signoff">— <?= e($sender) ?></p>
    <?= countdown_html($countdown, 'countdown-card') ?>
  </article>

  <div class="cta-row card-actions">
    <a class="btn btn-gold" href="<?= e(url('create-greeting')) ?>">Create your own card 🎁</a>
    <a class="btn btn-ghost" href="<?= e(url('')) ?>">Back to home 🎄</a>
  </div>

  <?php $cardPartner = partner_link('🎁 Find holiday deals', 'partner-inline-link'); ?>
  <?php if ($cardPartner !== ''): ?>
    <p class="card-sponsored"><?= sponsored_tag() ?> <?= $cardPartner ?></p>
  <?php endif; ?>

  <?php if (!$justCreated): ?>
    <section class="share-panel" aria-label="Share this card">
      <p class="share-title">Share this card 💌</p>
      <?= share_buttons_html($cardUrl, 'A holiday card from ' . $sender . ' for you 💌', '#card-url', $greeting . ', ' . $recipient . '!') ?>
    </section>
  <?php endif; ?>
</div>

<?php require INCLUDES_PATH . '/footer.php'; ?>
