<?php
declare(strict_types=1);

require_once __DIR__ . '/includes/bootstrap.php';

$siteName = (string) get_setting('site_name', 'ChristmasToNewYear');
$tagline = (string) get_setting('site_tagline', 'Send joy from Christmas to the New Year 🎄🎆');
$expiryDays = card_expiry_days();
$countdown = countdown_for('site');
$showcaseSlugs = ['santa-letter', 'winter-wonderland', 'midnight-countdown', 'christmas-to-new-year'];
$christmasTotal = count_messages(christmas_message_groups());
$newYearTotal = count_messages(new_year_wish_groups());

$seoMeta = [
    'title'         => 'Free Christmas & New Year E-Cards | ' . $siteName,
    'description'   => 'Create a free animated Christmas or New Year greeting card online. Add your message, get a unique link and send joy in under a minute. Free! 🎄🎆✨',
    'robots'        => 'index, follow',
    'canonical'     => url(''),
    'keywords_hint' => seo_keywords('home'),
    'schema'        => [schema_website(), schema_organization()],
];
$activeNav = 'home';

require INCLUDES_PATH . '/header.php';
?>

<section class="section hero">
  <div class="container hero-inner">
    <p class="hero-badge">🎄 Christmas → 🎆 New Year</p>
    <h1 class="hero-title"><?= e($tagline) ?></h1>
    <p class="hero-lead">Create a personalized, animated holiday card in under a minute. Pick a festive template, write your message and share one link with everyone you love. 🎁✨</p>
    <div class="hero-countdown">
      <?= countdown_html($countdown, 'countdown-hero') ?>
    </div>
    <div class="cta-row">
      <a class="btn btn-primary btn-lg" href="<?= e(url('create-greeting')) ?>">Create Your Greeting Card 🎁</a>
      <a class="btn btn-gold btn-lg" href="<?= e(url('templates')) ?>">See the Templates ✨</a>
    </div>
    <p class="hero-note">Free • No sign-up • Your card link stays live for <?= (int) $expiryDays ?> days</p>
  </div>
</section>

<section class="section" id="how-it-works">
  <div class="container">
    <div class="section-head center-box">
      <h2>How it works</h2>
      <p class="section-lead">Three little steps and your holiday greeting is on its way. ✨</p>
    </div>
    <div class="steps">
      <article class="step-card">
        <span class="step-num">1</span>
        <h3>Pick a template &amp; write 🎁</h3>
        <p>Choose a Christmas, New Year or combined "Christmas to New Year" design. Add the recipient's name, your name and your message.</p>
      </article>
      <article class="step-card">
        <span class="step-num">2</span>
        <h3>Get your unique link 🔗</h3>
        <p>We create a private link for your card. It stays live for <?= (int) $expiryDays ?> days, so Christmas cards keep working right into February.</p>
      </article>
      <article class="step-card">
        <span class="step-num">3</span>
        <h3>Share the joy 🎆</h3>
        <p>Send the link by text, email or chat. Your recipient opens an animated card with snow or fireworks and a countdown to the big day.</p>
      </article>
    </div>
  </div>
</section>

<?php $homePartner = partner_link('Holiday deals', 'btn btn-gold'); ?>
<?php if ($homePartner !== ''): ?>
<section class="section-tight" aria-label="Sponsored offer">
  <div class="container">
    <div class="sponsored-box sponsored-banner">
      <?= sponsored_tag() ?>
      <p>Looking for seasonal bargains? Explore holiday deals from our partner.</p>
      <?= $homePartner ?>
    </div>
  </div>
</section>
<?php endif; ?>

<section class="section" id="templates">
  <div class="container">
    <div class="section-head center-box">
      <h2>A template for every wish</h2>
      <p class="section-lead">Four Christmas designs, four New Year designs and one that blends both holidays. Every card is animated and mobile-friendly.</p>
    </div>
    <div class="template-grid">
      <?php foreach ($showcaseSlugs as $slug): ?>
        <?php $tpl = template_by_slug($slug); ?>
        <?php if ($tpl === null) { continue; } ?>
        <article class="tpl-item">
          <?= preview_card_html($tpl) ?>
          <div class="tpl-info">
            <h3><?= e($tpl['emoji'] . ' ' . $tpl['name']) ?></h3>
            <p><?= e($tpl['tagline']) ?></p>
            <span class="mode-badge"><?= e(mode_label($tpl['mode'])) ?></span>
          </div>
          <div class="tpl-actions">
            <a class="btn btn-primary btn-sm" href="<?= e(url('create-greeting', ['template' => $slug])) ?>">Use this template 🎁</a>
          </div>
        </article>
      <?php endforeach; ?>
    </div>
    <div class="cta-row section-cta">
      <a class="btn btn-ghost" href="<?= e(url('templates')) ?>">Browse all 9 templates ✨</a>
      <a class="btn btn-gold" href="<?= e(url('create-greeting')) ?>">Start Your Card Now 🎁</a>
    </div>
  </div>
</section>

<section class="section" id="ideas">
  <div class="container">
    <div class="section-head center-box">
      <h2>Holiday cards, messages and wishes</h2>
      <p class="section-lead">Everything you need to send a thoughtful greeting, from a blank card to ready-made words.</p>
    </div>
    <div class="template-grid">
      <article class="tpl-item">
        <div class="tpl-info">
          <h3>🎄 Free Christmas greeting cards</h3>
          <p>How animated Christmas e-cards work, ideas for everyone on your list and answers to common questions.</p>
        </div>
        <div class="tpl-actions"><a class="btn btn-gold btn-sm" href="<?= e(url('christmas-greeting-cards')) ?>">Christmas e-cards</a></div>
      </article>
      <article class="tpl-item">
        <div class="tpl-info">
          <h3>🎆 Free New Year greeting cards</h3>
          <p>Send a Happy New Year 2027 card with fireworks, champagne gold and a live countdown to midnight.</p>
        </div>
        <div class="tpl-actions"><a class="btn btn-gold btn-sm" href="<?= e(url('new-year-greeting-cards')) ?>">New Year e-cards</a></div>
      </article>
      <article class="tpl-item">
        <div class="tpl-info">
          <h3>💌 <?= (int) $christmasTotal ?> Christmas messages</h3>
          <p>Original Christmas messages for family, friends, coworkers and more. Tap once to add one to your card.</p>
        </div>
        <div class="tpl-actions"><a class="btn btn-gold btn-sm" href="<?= e(url('christmas-messages')) ?>">Christmas messages</a></div>
      </article>
      <article class="tpl-item">
        <div class="tpl-info">
          <h3>🥂 <?= (int) $newYearTotal ?> New Year wishes 2027</h3>
          <p>Warm, funny and short New Year wishes for 2027, grouped by recipient and ready to send.</p>
        </div>
        <div class="tpl-actions"><a class="btn btn-gold btn-sm" href="<?= e(url('new-year-wishes')) ?>">New Year wishes 2027</a></div>
      </article>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="cta-panel center-box">
      <h2>Ready to make someone smile? 🎄</h2>
      <p>It takes less than a minute. Write your message, share the link and let the snow fall or the fireworks fly. 🎆</p>
      <div class="cta-row">
        <a class="btn btn-gold btn-lg" href="<?= e(url('create-greeting')) ?>">Create Your Greeting Card 🎁</a>
      </div>
    </div>
  </div>
</section>

<?php require INCLUDES_PATH . '/footer.php'; ?>
