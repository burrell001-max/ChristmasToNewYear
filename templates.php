<?php
declare(strict_types=1);

require_once __DIR__ . '/includes/bootstrap.php';

$siteName = (string) get_setting('site_name', 'ChristmasToNewYear');
$list = template_list();

$seoMeta = [
    'title'         => 'Christmas & New Year Card Templates | ' . $siteName,
    'description'   => 'Browse 9 free animated greeting card templates: 4 Christmas, 4 New Year and a combined Christmas to New Year design. Pick one and send joy in a minute. 🎄🎆',
    'robots'        => 'index, follow',
    'canonical'     => url('templates'),
    'keywords_hint' => seo_keywords('templates'),
    'schema'        => [
        schema_breadcrumbs([['name' => 'Card Templates', 'path' => 'templates']]),
    ],
];
$activeNav = 'templates';

require INCLUDES_PATH . '/header.php';
?>

<section class="section page-head">
  <div class="container center-box">
    <?= breadcrumbs_html([['name' => 'Card Templates', 'path' => 'templates']]) ?>
    <p class="eyebrow">✨ 9 animated designs</p>
    <h1>Christmas &amp; New Year Card Templates</h1>
    <p class="lead">Four Christmas designs with falling snow, four New Year designs with fireworks, and one combined "Christmas to New Year" card that celebrates both holidays. Every template is free and works on phones and computers.</p>
  </div>
</section>

<section class="section section-tight">
  <div class="container">
    <div class="gallery-toolbar">
      <div class="mode-tabs" data-mode-tabs="#gallery-grid" role="tablist" aria-label="Filter templates by seasonal mode">
        <button type="button" class="mode-tab" data-mode-filter="christmas" role="tab" aria-selected="true">🎄 Christmas</button>
        <button type="button" class="mode-tab" data-mode-filter="newyear" role="tab" aria-selected="false">🎆 New Year</button>
      </div>
      <p class="field-hint">The combined 🎄🎆 design appears in both tabs.</p>
    </div>

    <div class="template-grid" id="gallery-grid">
      <?php $templateIndex = 0; ?>
      <?php foreach ($list as $tpl): $templateIndex++; ?>
        <article class="tpl-item" data-mode="<?= e($tpl['mode']) ?>">
          <?= preview_card_html($tpl) ?>
          <div class="tpl-info">
            <h3><?= e($tpl['emoji'] . ' ' . $tpl['name']) ?></h3>
            <p><?= e($tpl['tagline']) ?></p>
            <span class="mode-badge"><?= e(mode_label($tpl['mode'])) ?></span>
          </div>
          <div class="tpl-actions">
            <a class="btn btn-primary btn-sm" href="<?= e(url('create-greeting', ['template' => $tpl['slug']])) ?>">Use this template 🎁</a>
          </div>
        </article>
        <?php if ($templateIndex % 6 === 0): ?>
          <?php $galleryPartner = partner_link('Holiday deals', 'btn btn-gold btn-sm'); ?>
          <?php if ($galleryPartner !== ''): ?>
            <aside class="sponsored-box sponsored-grid-row" aria-label="Sponsored offer">
              <?= sponsored_tag() ?>
              <p>Browse holiday deals from our partner.</p>
              <?= $galleryPartner ?>
            </aside>
          <?php endif; ?>
        <?php endif; ?>
      <?php endforeach; ?>
    </div>

    <div class="cta-row section-cta">
      <a class="btn btn-gold btn-lg" href="<?= e(url('create-greeting')) ?>">Create Your Greeting Card 🎁</a>
    </div>
  </div>
</section>

<?php require INCLUDES_PATH . '/footer.php'; ?>
