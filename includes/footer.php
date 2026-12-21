<?php
declare(strict_types=1);

if (!defined('INCLUDES_PATH')) {
    http_response_code(403);
    exit;
}

$siteName = (string) get_setting('site_name', 'ChristmasToNewYear');
$siteTagline = (string) get_setting('site_tagline', '');
$footerNote = (string) get_setting('footer_note', '');
?>
</main>

<footer class="site-footer">
  <div class="container footer-inner">
    <div class="footer-brand">
      <p class="footer-logo"><span aria-hidden="true">🎄</span> <?= e($siteName) ?> <span aria-hidden="true">🎆</span></p>
      <p class="footer-tagline"><?= e($siteTagline) ?></p>
    </div>
    <nav class="footer-nav" aria-label="Create a card">
      <p class="footer-heading">Create</p>
      <a href="<?= e(url('create-greeting')) ?>">Create a greeting card</a>
      <a href="<?= e(url('templates')) ?>">Template gallery</a>
      <a href="<?= e(url('christmas-greeting-cards')) ?>">Christmas greeting cards</a>
      <a href="<?= e(url('new-year-greeting-cards')) ?>">New Year greeting cards</a>
    </nav>
    <nav class="footer-nav" aria-label="Greeting ideas">
      <p class="footer-heading">Ideas</p>
      <a href="<?= e(url('christmas-messages')) ?>">Christmas messages</a>
      <a href="<?= e(url('new-year-wishes')) ?>">New Year wishes 2027</a>
    </nav>
    <nav class="footer-nav" aria-label="Site links">
      <p class="footer-heading">Site</p>
      <a href="<?= e(url('')) ?>">Home</a>
      <a href="<?= e(url('about')) ?>">About</a>
      <a href="<?= e(url('contact')) ?>">Contact</a>
      <a href="<?= e(url('privacy')) ?>">Privacy</a>
    </nav>
    <?php $footerPartner = partner_link('🎁 Special Offers', 'partner-text-link'); ?>
    <?php if ($footerPartner !== ''): ?>
      <nav class="footer-nav" aria-label="Sponsored offers">
        <p class="footer-heading">Offers</p>
        <span class="footer-sponsored"><?= sponsored_tag('Ad') ?> <?= $footerPartner ?></span>
      </nav>
    <?php endif; ?>
  </div>
  <div class="container footer-bottom">
    <p>© <?= date('Y') ?> <?= e($siteName) ?>. <?= e($footerNote) ?></p>
    <?php if (partner_link_enabled()): ?>
      <p class="footer-disclosure">Some links on this site are sponsored. We may earn a commission at no extra cost to you.</p>
    <?php endif; ?>
  </div>
</footer>

<script src="<?= e(asset('assets/js/main.js')) ?>" defer></script>
</body>
</html>
