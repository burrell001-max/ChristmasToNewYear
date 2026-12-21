<?php
declare(strict_types=1);

/**
 * Shared page header.
 * Expects $seoMeta = ['title', 'description', 'robots', 'canonical', 'og_image',
 * 'keywords_hint', 'schema'] before it is included.
 */
if (!defined('INCLUDES_PATH')) {
    http_response_code(403);
    exit;
}

$siteName = (string) get_setting('site_name', 'ChristmasToNewYear');
$siteTagline = (string) get_setting('site_tagline', '');

$seoMeta = array_merge([
    'title'         => $siteName,
    'description'   => (string) get_setting('site_description', ''),
    'robots'        => 'index, follow',
    'canonical'     => null,
    'og_image'      => base_url('assets/img/og-default.png'),
    'og_type'       => 'website',
    'keywords_hint' => [],
    'schema'        => [],
], is_array($seoMeta ?? null) ? $seoMeta : []);

$bodyClass = trim((string) ($bodyClass ?? ''));
$pageTheme = (string) ($pageTheme ?? site_theme());
$headerMinimal = !empty($headerMinimal);
$activeNav = (string) ($activeNav ?? '');
$siteNameEsc = e($siteName);
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= e((string) $seoMeta['title']) ?></title>
<meta name="description" content="<?= e((string) $seoMeta['description']) ?>">
<meta name="robots" content="<?= e((string) $seoMeta['robots']) ?>">
<?php if (!empty($seoMeta['canonical'])): ?>
<link rel="canonical" href="<?= e((string) $seoMeta['canonical']) ?>">
<?php endif; ?>
<meta property="og:site_name" content="<?= $siteNameEsc ?>">
<meta property="og:type" content="<?= e((string) $seoMeta['og_type']) ?>">
<meta property="og:title" content="<?= e((string) $seoMeta['title']) ?>">
<meta property="og:description" content="<?= e((string) $seoMeta['description']) ?>">
<?php if (!empty($seoMeta['canonical'])): ?>
<meta property="og:url" content="<?= e((string) $seoMeta['canonical']) ?>">
<?php endif; ?>
<meta property="og:image" content="<?= e((string) $seoMeta['og_image']) ?>">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="<?= e((string) $seoMeta['title']) ?>">
<meta name="twitter:description" content="<?= e((string) $seoMeta['description']) ?>">
<meta name="twitter:image" content="<?= e((string) $seoMeta['og_image']) ?>">
<meta name="theme-color" content="<?= $pageTheme === 'christmas' ? '#0d2818' : '#070b1f' ?>">
<link rel="icon" href="<?= e(asset('assets/favicon.svg')) ?>" type="image/svg+xml">
<link rel="stylesheet" href="<?= e(asset('assets/css/style.css')) ?>">
<?= jsonld_script($seoMeta['schema']) ?>
</head>
<body class="<?= e($bodyClass) ?>" data-theme="<?= e($pageTheme) ?>">
<a class="skip-link" href="#main">Skip to content</a>

<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="<?= e(url('')) ?>" aria-label="<?= $siteNameEsc ?> home">
      <span class="brand-emoji" aria-hidden="true">🎄</span>
      <span class="brand-text"><?= $siteNameEsc ?></span>
      <span class="brand-emoji" aria-hidden="true">🎆</span>
    </a>

    <?php if ($headerMinimal): ?>
      <a class="btn btn-primary btn-sm" href="<?= e(url('create-greeting')) ?>">Create your own card 🎁</a>
    <?php else: ?>
      <nav class="site-nav" aria-label="Main navigation">
        <a href="<?= e(url('')) ?>"<?= $activeNav === 'home' ? ' class="is-active" aria-current="page"' : '' ?>>Home</a>
        <a href="<?= e(url('christmas-greeting-cards')) ?>"<?= $activeNav === 'christmas-greeting-cards' ? ' class="is-active" aria-current="page"' : '' ?>>Christmas Cards</a>
        <a href="<?= e(url('new-year-greeting-cards')) ?>"<?= $activeNav === 'new-year-greeting-cards' ? ' class="is-active" aria-current="page"' : '' ?>>New Year Cards</a>
        <a href="<?= e(url('christmas-messages')) ?>"<?= $activeNav === 'christmas-messages' ? ' class="is-active" aria-current="page"' : '' ?>>Christmas Messages</a>
        <a href="<?= e(url('new-year-wishes')) ?>"<?= $activeNav === 'new-year-wishes' ? ' class="is-active" aria-current="page"' : '' ?>>New Year Wishes</a>
        <a href="<?= e(url('templates')) ?>"<?= $activeNav === 'templates' ? ' class="is-active" aria-current="page"' : '' ?>>Templates</a>
        <a href="<?= e(url('about')) ?>"<?= $activeNav === 'about' ? ' class="is-active" aria-current="page"' : '' ?>>About</a>
        <a href="<?= e(url('contact')) ?>"<?= $activeNav === 'contact' ? ' class="is-active" aria-current="page"' : '' ?>>Contact</a>
        <?php $partnerNavLink = partner_link('🎁 Special Offers', 'partner-nav-link'); ?>
        <?php if ($partnerNavLink !== ''): ?>
          <span class="nav-sponsored"><?= sponsored_tag('Ad') ?> <?= $partnerNavLink ?></span>
        <?php endif; ?>
        <a class="btn btn-primary btn-sm<?= $activeNav === 'create' ? ' is-active' : '' ?>" href="<?= e(url('create-greeting')) ?>">Create a Card 🎁</a>
      </nav>
    <?php endif; ?>
  </div>
</header>

<main id="main">
