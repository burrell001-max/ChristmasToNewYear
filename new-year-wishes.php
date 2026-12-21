<?php
declare(strict_types=1);

require_once __DIR__ . '/includes/bootstrap.php';

$siteName = (string) get_setting('site_name', 'ChristmasToNewYear');
$groups = new_year_wish_groups();
$total = count_messages($groups);
$ctaUrl = url('create-greeting', ['theme' => 'newyear', 'template' => 'midnight-countdown']);

$seoMeta = [
    'title'         => $total . ' Best New Year Wishes for 2027 | ' . $siteName,
    'description'   => $total . ' original New Year wishes for 2027: warm, funny and short messages for family, friends and coworkers. Send yours in a free animated e-card. 🎆🥂',
    'robots'        => 'index, follow',
    'canonical'     => url('new-year-wishes'),
    'og_image'      => base_url('assets/img/og-new-year.png'),
    'keywords_hint' => seo_keywords('new-year-wishes'),
    'schema'        => [
        schema_breadcrumbs([['name' => 'New Year Wishes 2027', 'path' => 'new-year-wishes']]),
    ],
];
$activeNav = 'new-year-wishes';

require INCLUDES_PATH . '/header.php';
?>

<section class="section page-head">
  <div class="container">
    <div class="center-box">
      <?= breadcrumbs_html([['name' => 'New Year Wishes 2027', 'path' => 'new-year-wishes']]) ?>
      <p class="eyebrow">🥂 <?= (int) $total ?> original wishes for 2027</p>
      <h1>New Year Wishes 2027 for Friends &amp; Family</h1>
      <p class="lead">Start 2027 with the right words. Pick a wish for family, friends, coworkers or your whole group chat, then send it in a free animated New Year card with fireworks. Tap "Use this message" to open the card maker with the text ready to go. 🎆</p>
      <div class="cta-row">
        <a class="btn btn-primary btn-lg" href="<?= e($ctaUrl) ?>">Create a New Year Card 🎆</a>
        <a class="btn btn-gold btn-lg" href="<?= e(url('new-year-greeting-cards')) ?>">Free New Year E-Cards ✨</a>
      </div>
    </div>
  </div>
</section>

<section class="section section-tight">
  <div class="container">
    <div class="article">
      <p>The clock is counting down to 2027, and a short, thoughtful message is the easiest gift you can give. This page collects <?= (int) $total ?> original New Year wishes for 2027, grouped by who you are writing to. Every wish is free to use and fits inside a ChristmasToNewYear card. You can also paste one into a text, a social post or a paper card. Change a name, add an emoji or blend two wishes to make it your own.</p>
      <p><strong>How to use a wish:</strong> press "Use this message" under the one you like. The card maker opens with the text in the message box and the New Year style already selected. Add the recipient's name and your own name, choose a template and share your link before midnight.</p>

      <?php foreach ($groups as $key => $group): ?>
        <section class="message-group" id="group-<?= e((string) $key) ?>">
          <h2><?= e($group['label']) ?></h2>
          <p><?= e($group['intro']) ?></p>
          <div class="message-grid">
            <?php foreach ($group['items'] as $text): ?>
              <article class="message-card">
                <blockquote><?= e($text) ?></blockquote>
                <a class="btn btn-gold btn-sm" href="<?= e(url('create-greeting', ['theme' => 'newyear', 'template' => 'midnight-countdown', 'message' => $text])) ?>">Use this message<span class="sr-only"> (<?= e($group['label']) ?>)</span> 🥂</a>
              </article>
            <?php endforeach; ?>
          </div>
        </section>
      <?php endforeach; ?>

      <div class="cta-panel center-box">
        <h2>Turn your wish into a card 🎆</h2>
        <p>Choose a navy-and-gold New Year template, paste your favourite wish and share one link. Fireworks included.</p>
        <div class="cta-row">
          <a class="btn btn-gold btn-lg" href="<?= e($ctaUrl) ?>">Create Your New Year Card 🥂</a>
          <a class="btn btn-ghost" href="<?= e(url('templates')) ?>">See All Templates ✨</a>
        </div>
      </div>

      <p class="more-links">More holiday ideas: <a href="<?= e(url('new-year-greeting-cards')) ?>">free New Year greeting cards</a>, <a href="<?= e(url('christmas-messages')) ?>">Christmas messages for friends and family</a> and <a href="<?= e(url('christmas-greeting-cards')) ?>">free Christmas greeting cards</a>.</p>
    </div>
  </div>
</section>

<?php require INCLUDES_PATH . '/footer.php'; ?>
