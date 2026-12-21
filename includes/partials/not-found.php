<?php
declare(strict_types=1);

/**
 * 404 content shared by 404.php and expired/unknown card links.
 * Optional: $notFoundHeading, $notFoundText.
 */
if (!defined('INCLUDES_PATH')) {
    http_response_code(403);
    exit;
}

$notFoundHeading = $notFoundHeading ?? "🎄🎆 Oops! Lost in the holiday rush";
$notFoundText = $notFoundText ?? "Santa's sleigh and the New Year countdown both took a detour! The page you are looking for does not exist, or the card link has expired.";
$expiryDays = card_expiry_days();
?>
<section class="section not-found-section">
  <div class="container center-box not-found">
    <p class="nf-code" aria-hidden="true">404</p>
    <h1 class="not-found-heading"><?= e($notFoundHeading) ?></h1>
    <p class="not-found-text"><?= e($notFoundText) ?></p>
    <div class="cta-row">
      <a class="btn btn-gold" href="<?= e(url('')) ?>">🎄 Back to Home</a>
      <a class="btn btn-primary" href="<?= e(url('create-greeting')) ?>">Create a Holiday Greeting 🎁</a>
      <?php $notFoundPartner = partner_link('Browse Holiday Deals', 'btn btn-gold'); ?>
      <?php if ($notFoundPartner !== ''): ?>
        <span class="nf-sponsored"><?= sponsored_tag('Ad') ?> <?= $notFoundPartner ?></span>
      <?php endif; ?>
    </div>
    <p class="nf-hint">✨ Good to know: every card link stays live for <?= (int) $expiryDays ?> days. Expired or unknown links land here.</p>
  </div>
</section>
