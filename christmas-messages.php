<?php
declare(strict_types=1);

require_once __DIR__ . '/includes/bootstrap.php';

$siteName = (string) get_setting('site_name', 'ChristmasToNewYear');
$groups = christmas_message_groups();
$total = count_messages($groups);
$ctaUrl = url('create-greeting', ['theme' => 'christmas', 'template' => 'santa-letter']);

$seoMeta = [
    'title'         => 'Christmas Messages for Friends & Family | ' . $siteName,
    'description'   => $total . ' original Christmas messages for family, friends, coworkers and more. Find the right words, then send them in a free animated Christmas card. 🎄',
    'robots'        => 'index, follow',
    'canonical'     => url('christmas-messages'),
    'og_image'      => base_url('assets/img/og-christmas.png'),
    'keywords_hint' => seo_keywords('christmas-messages'),
    'schema'        => [
        schema_breadcrumbs([['name' => 'Christmas Messages', 'path' => 'christmas-messages']]),
    ],
];
$activeNav = 'christmas-messages';

require INCLUDES_PATH . '/header.php';
?>

<section class="section page-head">
  <div class="container">
    <div class="center-box">
      <?= breadcrumbs_html([['name' => 'Christmas Messages', 'path' => 'christmas-messages']]) ?>
      <p class="eyebrow">💌 <?= (int) $total ?> original messages</p>
      <h1>Christmas Messages for Friends &amp; Family</h1>
      <p class="lead">Find the right words for your Christmas card, then send them in a free animated card with falling snow. Tap "Use this message" and the card maker opens with your chosen words already filled in. 🎁</p>
      <div class="cta-row">
        <a class="btn btn-primary btn-lg" href="<?= e($ctaUrl) ?>">Create a Christmas Card 🎄</a>
        <a class="btn btn-gold btn-lg" href="<?= e(url('christmas-greeting-cards')) ?>">Free Christmas E-Cards ✨</a>
      </div>
    </div>
  </div>
</section>

<section class="section section-tight">
  <div class="container">
    <div class="article">
      <p>Sometimes the hardest part of sending a Christmas card is knowing what to write. This page gives you <?= (int) $total ?> original Christmas messages for family, friends, coworkers and everyone in between. Each one is free to use and fits inside a ChristmasToNewYear card. They work just as well in a text message, an email or a paper card. Swap in a name, add an emoji or mix two messages together to make it sound like you.</p>
      <p><strong>How to use a message:</strong> press "Use this message" under the one you like. The card maker opens with the text in the message box. Then add the recipient's name and your own name, pick a template and share your link. You can edit the message as much as you like before you send it.</p>

      <?php foreach ($groups as $key => $group): ?>
        <section class="message-group" id="group-<?= e((string) $key) ?>">
          <h2><?= e($group['label']) ?></h2>
          <p><?= e($group['intro']) ?></p>
          <div class="message-grid">
            <?php foreach ($group['items'] as $text): ?>
              <article class="message-card">
                <blockquote><?= e($text) ?></blockquote>
                <a class="btn btn-gold btn-sm" href="<?= e(url('create-greeting', ['theme' => 'christmas', 'template' => 'santa-letter', 'message' => $text])) ?>">Use this message<span class="sr-only"> (<?= e($group['label']) ?>)</span> 🎁</a>
              </article>
            <?php endforeach; ?>
          </div>
        </section>
      <?php endforeach; ?>

      <div class="cta-panel center-box">
        <h2>Turn your message into a card 🎄</h2>
        <p>Pick a Christmas template, paste your favourite message and share one link. It takes less than a minute and costs nothing.</p>
        <div class="cta-row">
          <a class="btn btn-gold btn-lg" href="<?= e($ctaUrl) ?>">Create Your Christmas Card 🎁</a>
          <a class="btn btn-ghost" href="<?= e(url('templates')) ?>">See All Templates ✨</a>
        </div>
      </div>

      <p class="more-links">More holiday ideas: <a href="<?= e(url('christmas-greeting-cards')) ?>">free Christmas greeting cards</a>, <a href="<?= e(url('new-year-wishes')) ?>">New Year wishes 2027</a> and <a href="<?= e(url('new-year-greeting-cards')) ?>">free New Year greeting cards</a>.</p>
    </div>
  </div>
</section>

<?php require INCLUDES_PATH . '/footer.php'; ?>
