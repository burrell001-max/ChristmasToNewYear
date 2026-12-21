<?php
declare(strict_types=1);

require_once __DIR__ . '/includes/bootstrap.php';

$siteName = (string) get_setting('site_name', 'ChristmasToNewYear');
$contactEmail = (string) get_setting('contact_email', '');

$errors = [];
$old = ['name' => '', 'email' => '', 'subject' => '', 'message' => ''];

$now = time();
$recentMessages = array_values(array_filter(
    (array) ($_SESSION['contact_times'] ?? []),
    static fn ($t): bool => is_int($t) && $t > $now - 600
));

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $old['name']    = clean_text(post_string('name'));
    $old['email']   = clean_text(post_string('email'));
    $old['subject'] = clean_text(post_string('subject'));
    $old['message'] = clean_text(post_string('message'), true);

    $honeypot = post_string('website');

    if ($honeypot !== '') {
        $errors['form'] = 'Something went wrong. Please try again.';
    } elseif (!csrf_check(post_string('csrf_token'))) {
        $errors['form'] = 'Your session expired. Please check the form and try again.';
    } else {
        if ($old['name'] === '') {
            $errors['name'] = 'Please add your name.';
        } elseif (text_length($old['name']) > 80) {
            $errors['name'] = 'Please keep your name to 80 characters or fewer.';
        }
        if ($old['email'] === '') {
            $errors['email'] = 'Please add your email address.';
        } elseif (filter_var($old['email'], FILTER_VALIDATE_EMAIL) === false || text_length($old['email']) > 190) {
            $errors['email'] = 'Please enter a valid email address.';
        }
        if ($old['subject'] === '') {
            $errors['subject'] = 'Please add a subject.';
        } elseif (text_length($old['subject']) > 120) {
            $errors['subject'] = 'Please keep the subject to 120 characters or fewer.';
        }
        if ($old['message'] === '') {
            $errors['message'] = 'Please write a message.';
        } elseif (text_length($old['message']) < 5) {
            $errors['message'] = 'Please write at least 5 characters.';
        } elseif (text_length($old['message']) > 3000) {
            $errors['message'] = 'Please keep your message to 3000 characters or fewer.';
        }
        if ($errors === [] && count($recentMessages) >= 5) {
            $errors['form'] = 'You have sent several messages in a short time. Please wait a few minutes and try again.';
        }

        if ($errors === []) {
            try {
                $stmt = db()->prepare(
                    'INSERT INTO contact_messages (name, email, subject, message, created_at)
                     VALUES (:name, :email, :subject, :message, :created_at)'
                );
                $stmt->execute([
                    'name'       => $old['name'],
                    'email'      => $old['email'],
                    'subject'    => $old['subject'],
                    'message'    => $old['message'],
                    'created_at' => (new DateTimeImmutable('now'))->format('Y-m-d H:i:s'),
                ]);
                $recentMessages[] = $now;
                $_SESSION['contact_times'] = $recentMessages;
                redirect(url('contact', ['sent' => 1]) . '#contact-form');
            } catch (Throwable $e) {
                error_log('ChristmasToNewYear contact form failed: ' . $e->getMessage());
                $errors['form'] = 'We could not send your message right now. Please try again in a moment.';
            }
        }
    }
}

$sent = get_string('sent') === '1' && $errors === [];

$seoMeta = [
    'title'         => 'Contact Us | Free Holiday Cards | ' . $siteName,
    'description'   => 'Questions, ideas or a problem with a greeting card link? Send the ChristmasToNewYear team a message and we will get back to you as soon as we can. 🎄',
    'robots'        => 'index, follow',
    'canonical'     => url('contact'),
    'keywords_hint' => seo_keywords('contact'),
    'schema'        => [
        schema_breadcrumbs([['name' => 'Contact', 'path' => 'contact']]),
    ],
];
$activeNav = 'contact';

require INCLUDES_PATH . '/header.php';
?>

<section class="section page-head">
  <div class="container center-box">
    <?= breadcrumbs_html([['name' => 'Contact', 'path' => 'contact']]) ?>
    <p class="eyebrow">💌 Contact</p>
    <h1>Contact ChristmasToNewYear</h1>
    <p class="lead">Found a bug, have an idea for a template, or need help with a card link? Send us a note and we will reply as soon as we can.</p>
  </div>
</section>

<section class="section section-tight">
  <div class="container">
    <?php if ($sent): ?>
      <div class="alert alert-success" role="status">
        <p><strong>✅ Thank you! Your message is on its way.</strong> We will get back to you at the email address you gave us.</p>
      </div>
    <?php endif; ?>

    <?php if ($errors !== []): ?>
      <div class="alert alert-error" role="alert">
        <strong>Please check the form:</strong>
        <ul>
          <?php foreach ($errors as $message): ?>
            <li><?= e($message) ?></li>
          <?php endforeach; ?>
        </ul>
      </div>
    <?php endif; ?>

    <form class="form-card" id="contact-form" method="post" action="<?= e(url('contact')) ?>#contact-form" novalidate>
      <?= csrf_field() ?>
      <div class="hp-field" aria-hidden="true">
        <label for="website">Leave this field empty</label>
        <input type="text" id="website" name="website" tabindex="-1" autocomplete="off">
      </div>

      <div class="form-grid">
        <div class="form-field">
          <label for="name">Your name <span class="req" aria-hidden="true">*</span></label>
          <input type="text" id="name" name="name" value="<?= e($old['name']) ?>" maxlength="80" required autocomplete="name"<?= isset($errors['name']) ? ' aria-invalid="true"' : '' ?>>
          <?php if (isset($errors['name'])): ?><p class="field-error"><?= e($errors['name']) ?></p><?php endif; ?>
        </div>
        <div class="form-field">
          <label for="email">Your email <span class="req" aria-hidden="true">*</span></label>
          <input type="email" id="email" name="email" value="<?= e($old['email']) ?>" maxlength="190" required autocomplete="email"<?= isset($errors['email']) ? ' aria-invalid="true"' : '' ?>>
          <?php if (isset($errors['email'])): ?><p class="field-error"><?= e($errors['email']) ?></p><?php endif; ?>
        </div>
      </div>

      <div class="form-field">
        <label for="subject">Subject <span class="req" aria-hidden="true">*</span></label>
        <input type="text" id="subject" name="subject" value="<?= e($old['subject']) ?>" maxlength="120" required<?= isset($errors['subject']) ? ' aria-invalid="true"' : '' ?>>
        <?php if (isset($errors['subject'])): ?><p class="field-error"><?= e($errors['subject']) ?></p><?php endif; ?>
      </div>

      <div class="form-field">
        <label for="message">Message <span class="req" aria-hidden="true">*</span></label>
        <textarea id="message" name="message" rows="6" maxlength="3000" required data-counter-input="#contact-counter"<?= isset($errors['message']) ? ' aria-invalid="true"' : '' ?>><?= e($old['message']) ?></textarea>
        <?php if (isset($errors['message'])): ?><p class="field-error"><?= e($errors['message']) ?></p><?php endif; ?>
        <div class="field-foot">
          <span class="field-hint">We only use your email to reply to this message.</span>
          <span class="field-counter" id="contact-counter" aria-live="polite"></span>
        </div>
      </div>

      <div class="cta-row form-actions">
        <button type="submit" class="btn btn-primary btn-lg">Send Message 💌</button>
      </div>
    </form>

    <?php if ($contactEmail !== ''): ?>
      <p class="form-note center-text">Prefer email? Write to <a href="mailto:<?= e($contactEmail) ?>"><?= e($contactEmail) ?></a>.</p>
    <?php endif; ?>
  </div>
</section>

<?php require INCLUDES_PATH . '/footer.php'; ?>
