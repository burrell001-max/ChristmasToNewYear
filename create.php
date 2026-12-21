<?php
declare(strict_types=1);

require_once __DIR__ . '/includes/bootstrap.php';

$siteName = (string) get_setting('site_name', 'ChristmasToNewYear');
$allTemplates = templates();
$expiryDays = card_expiry_days();

$errors = [];
$old = [
    'template'  => 'santa-letter',
    'recipient' => '',
    'sender'    => '',
    'message'   => '',
];

// Prefill from the gallery, landing pages and message library:
// /create-greeting/?template=slug&message=...
$prefillTemplate = get_string('template');
if (isset($allTemplates[$prefillTemplate])) {
    $old['template'] = $prefillTemplate;
}
$prefillMessage = clean_text(text_limit(get_string('message'), 600), true);
if ($prefillMessage !== '') {
    $old['message'] = $prefillMessage;
}

// Remember recent card creations in the session (simple abuse guard).
$now = time();
$recentCreations = array_values(array_filter(
    (array) ($_SESSION['card_times'] ?? []),
    static fn ($t): bool => is_int($t) && $t > $now - 600
));

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $old['template']  = post_string('template');
    $old['recipient'] = clean_text(post_string('recipient_name'));
    $old['sender']    = clean_text(post_string('sender_name'));
    $old['message']   = clean_text(post_string('message'), true);

    $honeypot = post_string('website');

    if ($honeypot !== '') {
        $errors['form'] = 'Something went wrong. Please try again.';
    } elseif (!csrf_check(post_string('csrf_token'))) {
        $errors['form'] = 'Your session expired. Please check the form and try again.';
    } else {
        if (!isset($allTemplates[$old['template']])) {
            $errors['template'] = 'Please pick a template.';
        }
        if ($old['recipient'] === '') {
            $errors['recipient_name'] = 'Please add the name of the person you are sending the card to.';
        } elseif (text_length($old['recipient']) > 40) {
            $errors['recipient_name'] = 'Please keep the name to 40 characters or fewer.';
        }
        if ($old['sender'] === '') {
            $errors['sender_name'] = 'Please add your name.';
        } elseif (text_length($old['sender']) > 40) {
            $errors['sender_name'] = 'Please keep your name to 40 characters or fewer.';
        }
        if ($old['message'] === '') {
            $errors['message'] = 'Please write a short holiday message.';
        } elseif (text_length($old['message']) < 5) {
            $errors['message'] = 'Please write at least 5 characters.';
        } elseif (text_length($old['message']) > 600) {
            $errors['message'] = 'Please keep your message to 600 characters or fewer.';
        }
        if ($errors === [] && count($recentCreations) >= 8) {
            $errors['form'] = 'You have created several cards in a short time. Please wait a few minutes and try again.';
        }

        if ($errors === []) {
            try {
                $token = create_card($old['template'], $old['sender'], $old['recipient'], $old['message']);
                $recentCreations[] = $now;
                $_SESSION['card_times'] = $recentCreations;
                redirect(url('card/' . $token, ['created' => 1]));
            } catch (Throwable $e) {
                error_log('ChristmasToNewYear card creation failed: ' . $e->getMessage());
                $errors['form'] = 'We could not create your card right now. Please try again in a moment.';
            }
        }
    }
}

// The mode tab to open first: template's mode, or ?theme=christmas|newyear.
if (isset($allTemplates[$old['template']])) {
    $initialMode = $allTemplates[$old['template']]['mode'];
    if ($initialMode === 'combined') {
        $initialMode = 'christmas';
    }
} else {
    $initialMode = 'christmas';
}
$prefillTheme = get_string('theme');
if ($prefillTheme === 'christmas' || $prefillTheme === 'newyear') {
    $initialMode = $prefillTheme;
}

$seoMeta = [
    'title'         => 'Free Christmas & New Year Card Maker | ' . $siteName,
    'description'   => 'Create a free personalized Christmas card online in under a minute. Pick a template, write a holiday message and share your card with one link. 🎄🎆',
    'robots'        => 'index, follow',
    'canonical'     => url('create-greeting'),
    'keywords_hint' => seo_keywords('create'),
    'schema'        => [
        schema_web_application(),
        schema_breadcrumbs([['name' => 'Create a Greeting Card', 'path' => 'create-greeting']]),
    ],
];
$activeNav = 'create';

require INCLUDES_PATH . '/header.php';
?>

<section class="section page-head">
  <div class="container">
    <div class="center-box">
      <?= breadcrumbs_html([['name' => 'Create a Greeting Card', 'path' => 'create-greeting']]) ?>
      <p class="eyebrow">🎁 Free • No sign-up</p>
      <h1>Create Your Holiday Greeting Card</h1>
      <p class="lead">Pick a template, write your message and get a unique link to share. It takes less than a minute. ✨</p>
    </div>
  </div>
</section>

<section class="section section-tight">
  <div class="container">
    <?php if ($errors !== []): ?>
      <div class="alert alert-error" role="alert">
        <strong>Almost there! Please fix the following:</strong>
        <ul>
          <?php foreach ($errors as $message): ?>
            <li><?= e($message) ?></li>
          <?php endforeach; ?>
        </ul>
      </div>
    <?php endif; ?>

    <form class="form-card" id="create-form" method="post" action="<?= e(url('create-greeting')) ?>#create-form" novalidate>
      <?= csrf_field() ?>
      <div class="hp-field" aria-hidden="true">
        <label for="website">Leave this field empty</label>
        <input type="text" id="website" name="website" tabindex="-1" autocomplete="off">
      </div>

      <fieldset class="form-field">
        <legend>1. Choose a template <span class="req" aria-hidden="true">*</span></legend>
        <div class="mode-tabs" data-mode-tabs="#template-picker" role="tablist" aria-label="Seasonal mode">
          <button type="button" class="mode-tab" data-mode-filter="christmas" role="tab" aria-selected="true">🎄 Christmas</button>
          <button type="button" class="mode-tab" data-mode-filter="newyear" role="tab" aria-selected="false">🎆 New Year</button>
        </div>
        <div class="template-picker" id="template-picker" data-initial-mode="<?= e($initialMode) ?>">
          <?php foreach ($allTemplates as $slug => $tpl): ?>
            <label class="pick-card tpl-<?= e($slug) ?>" data-mode="<?= e($tpl['mode']) ?>">
              <input type="radio" name="template" value="<?= e($slug) ?>" data-mode="<?= e($tpl['mode']) ?>"<?= $old['template'] === $slug ? ' checked' : '' ?>>
              <span class="pick-preview">
                <span class="pick-decor" aria-hidden="true"><?= implode(' ', array_map('e', $tpl['decor'])) ?></span>
                <span class="pick-greeting"><?= e(card_greeting($tpl['mode'])) ?></span>
              </span>
              <span class="pick-info">
                <strong><?= e($tpl['emoji'] . ' ' . $tpl['name']) ?></strong>
                <small><?= e($tpl['tagline']) ?></small>
                <span class="mode-badge"><?= e(mode_label($tpl['mode'])) ?></span>
              </span>
            </label>
          <?php endforeach; ?>
        </div>
        <?php if (isset($errors['template'])): ?>
          <p class="field-error"><?= e($errors['template']) ?></p>
        <?php endif; ?>
      </fieldset>

      <div class="form-grid">
        <div class="form-field">
          <label for="recipient_name">2. To (recipient's name) <span class="req" aria-hidden="true">*</span></label>
          <input type="text" id="recipient_name" name="recipient_name" value="<?= e($old['recipient']) ?>" maxlength="40" required autocomplete="off" placeholder="e.g. Mia"<?= isset($errors['recipient_name']) ? ' aria-invalid="true" aria-describedby="recipient_name-error"' : '' ?>>
          <?php if (isset($errors['recipient_name'])): ?>
            <p class="field-error" id="recipient_name-error"><?= e($errors['recipient_name']) ?></p>
          <?php endif; ?>
        </div>
        <div class="form-field">
          <label for="sender_name">3. From (your name) <span class="req" aria-hidden="true">*</span></label>
          <input type="text" id="sender_name" name="sender_name" value="<?= e($old['sender']) ?>" maxlength="40" required autocomplete="name" placeholder="e.g. Alex"<?= isset($errors['sender_name']) ? ' aria-invalid="true" aria-describedby="sender_name-error"' : '' ?>>
          <?php if (isset($errors['sender_name'])): ?>
            <p class="field-error" id="sender_name-error"><?= e($errors['sender_name']) ?></p>
          <?php endif; ?>
        </div>
      </div>

      <div class="form-field">
        <label for="message">4. Your holiday message <span class="req" aria-hidden="true">*</span></label>
        <textarea id="message" name="message" rows="6" maxlength="600" required data-counter-input="#message-counter" placeholder="Write something warm and personal... 🎄"<?= isset($errors['message']) ? ' aria-invalid="true" aria-describedby="message-error"' : '' ?>><?= e($old['message']) ?></textarea>
        <?php if (isset($errors['message'])): ?>
          <p class="field-error" id="message-error"><?= e($errors['message']) ?></p>
        <?php endif; ?>
        <div class="field-foot">
          <span class="field-hint">New lines are kept. Emoji are welcome! ✨</span>
          <span class="field-counter" id="message-counter" aria-live="polite"></span>
        </div>
      </div>

      <div class="cta-row form-actions">
        <button type="submit" class="btn btn-primary btn-lg">Create My Card 🎁</button>
      </div>
      <p class="form-note center-text">Your card link stays live for <?= (int) $expiryDays ?> days. Share it with anyone you like. 🔗</p>
    </form>

    <?php $createPartner = partner_link('Holiday deals', 'btn btn-gold btn-sm'); ?>
    <?php if ($createPartner !== ''): ?>
      <aside class="sponsored-box" aria-label="Sponsored offer">
        <?= sponsored_tag() ?>
        <p>Before you go: browse holiday deals from our partner.</p>
        <?= $createPartner ?>
      </aside>
    <?php endif; ?>
  </div>
</section>

<?php require INCLUDES_PATH . '/footer.php'; ?>
