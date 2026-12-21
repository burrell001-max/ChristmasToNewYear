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
    <nav class="footer-nav" aria-label="Footer navigation">
      <p class="footer-heading">Create</p>
      <a href="<?= e(url('')) ?>">Home</a>
      <a href="<?= e(url('create-greeting')) ?>">Create a greeting card</a>
      <a href="<?= e(url('templates')) ?>">Template gallery</a>
    </nav>
    <nav class="footer-nav" aria-label="Site links">
      <p class="footer-heading">Site</p>
      <a href="<?= e(url('about')) ?>">About</a>
      <a href="<?= e(url('contact')) ?>">Contact</a>
      <a href="<?= e(url('privacy')) ?>">Privacy</a>
    </nav>
  </div>
  <div class="container footer-bottom">
    <p>© <?= date('Y') ?> <?= e($siteName) ?>. <?= e($footerNote) ?></p>
  </div>
</footer>

<script src="<?= e(asset('assets/js/main.js')) ?>" defer></script>
</body>
</html>
