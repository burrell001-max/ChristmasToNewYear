<?php
declare(strict_types=1);

require_once __DIR__ . '/includes/bootstrap.php';

$siteName = (string) get_setting('site_name', 'ChristmasToNewYear');
$expiryDays = card_expiry_days();

$seoMeta = [
    'title'         => 'About ChristmasToNewYear | Free Animated Holiday Cards',
    'description'   => 'Learn how ChristmasToNewYear helps you send free animated Christmas and New Year greeting cards with one private link. No sign-up, no apps, no clutter. 🎄🎆',
    'robots'        => 'index, follow',
    'canonical'     => url('about'),
    'keywords_hint' => seo_keywords('about'),
    'schema'        => [
        schema_breadcrumbs([['name' => 'About', 'path' => 'about']]),
    ],
];
$activeNav = 'about';

require INCLUDES_PATH . '/header.php';
?>

<section class="section page-head">
  <div class="container center-box">
    <?= breadcrumbs_html([['name' => 'About', 'path' => 'about']]) ?>
    <p class="eyebrow">🎄🎆 About us</p>
    <h1>About ChristmasToNewYear</h1>
    <p class="lead">A tiny, free tool for one big feeling: letting the people you love know you are thinking of them at Christmas and the New Year.</p>
  </div>
</section>

<section class="section section-tight">
  <div class="container">
    <div class="article">
      <h2>Why we built it</h2>
      <p>Paper cards are lovely, but stamps cost money and time. Big greeting apps want an account, an app install or a subscription. We wanted something simpler: write a short message, pick a pretty template, and share one link in a text, an email or a group chat. That is the whole idea behind <?= e($siteName) ?>.</p>

      <h2>How it works</h2>
      <ol>
        <li><strong>Pick a template.</strong> Choose one of four Christmas designs, four New Year designs, or the combined "Christmas to New Year" card.</li>
        <li><strong>Write your message.</strong> Add the recipient's name, your name and up to 600 characters of holiday cheer. Emoji are welcome.</li>
        <li><strong>Share your link.</strong> You get a private link such as <code>/card/Ab3dEf7hJk9m</code>. Anyone who opens it sees an animated card with snow or fireworks and a live countdown to the holiday.</li>
      </ol>

      <h2>Made for both holidays</h2>
      <p>Christmas and New Year sit side by side on the calendar, so the site has two seasonal modes. Christmas cards use deep red, pine green and gold with gentle falling snow. New Year cards use midnight navy, champagne gold and a hot pink accent with fireworks. The combined template blends the two, so one card can carry your wishes from Christmas Day all the way to the ball drop.</p>

      <h2>Simple on purpose</h2>
      <ul>
        <li><strong>Free and no sign-up.</strong> You do not need an account to create or open a card.</li>
        <li><strong>Cards expire automatically.</strong> Every card stays live for <?= (int) $expiryDays ?> days, then it is removed from the site. A Christmas card made in December stays live into February, covering both holidays.</li>
        <li><strong>No tracking, no ads.</strong> The site uses one session cookie for form security. There are no analytics scripts, ad networks or third-party fonts.</li>
        <li><strong>Fast on any phone.</strong> The pages are light, the animations are optional and everything works with a screen reader.</li>
      </ul>

      <h2>How the site stays free</h2>
      <p>Some pages include clearly marked sponsored links to partner offers, labeled "Sponsored" or "Ad". They help keep <?= e($siteName) ?> free for everyone. Sponsored links are plain links that open in a new tab only when you click them. They never change the card experience, never cover a card and are never added to the card links you share.</p>

      <h2>Say hello</h2>
      <p>Questions, ideas or a template you would love to see? Use the <a href="<?= e(url('contact')) ?>">contact page</a> to send us a note. 🎁</p>

      <div class="cta-row">
        <a class="btn btn-primary" href="<?= e(url('create-greeting')) ?>">Create a Holiday Greeting 🎁</a>
        <a class="btn btn-gold" href="<?= e(url('templates')) ?>">Browse Templates ✨</a>
      </div>
    </div>
  </div>
</section>

<?php require INCLUDES_PATH . '/footer.php'; ?>
