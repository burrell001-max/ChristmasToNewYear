<?php
declare(strict_types=1);

/** Length of the public card token. */
const CARD_TOKEN_LENGTH = 12;

/** How many days a new card stays live (setting: card_expiry_days, default 45). */
function card_expiry_days(): int
{
    $days = (int) get_setting('card_expiry_days', '45');
    return ($days >= 1 && $days <= 3650) ? $days : 45;
}

/** Make a random URL-safe token. Avoids look-alike characters. */
function make_card_token(int $length = CARD_TOKEN_LENGTH): string
{
    $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
    $max = strlen($alphabet) - 1;
    $token = '';
    for ($i = 0; $i < $length; $i++) {
        $token .= $alphabet[random_int(0, $max)];
    }
    return $token;
}

/**
 * Store a new card and return its token.
 * The theme comes from the template mode: christmas, newyear or combined.
 */
function create_card(string $templateSlug, string $sender, string $recipient, string $message): string
{
    $template = template_by_slug($templateSlug);
    if ($template === null) {
        throw new InvalidArgumentException('Unknown template.');
    }

    $now = new DateTimeImmutable('now');
    $expires = $now->modify('+' . card_expiry_days() . ' days');

    $stmt = db()->prepare(
        'INSERT INTO cards (token, template, theme, sender_name, recipient_name, message, created_at, expires_at)
         VALUES (:token, :template, :theme, :sender, :recipient, :message, :created_at, :expires_at)'
    );

    for ($attempt = 0; $attempt < 5; $attempt++) {
        $token = make_card_token();
        try {
            $stmt->execute([
                'token'     => $token,
                'template'  => $template['slug'],
                'theme'     => $template['mode'],
                'sender'    => $sender,
                'recipient' => $recipient,
                'message'   => $message,
                'created_at' => $now->format('Y-m-d H:i:s'),
                'expires_at' => $expires->format('Y-m-d H:i:s'),
            ]);
            return $token;
        } catch (PDOException $e) {
            // 23000 = integrity constraint violation (duplicate token). Try another token.
            if ((string) $e->getCode() !== '23000') {
                throw $e;
            }
        }
    }

    throw new RuntimeException('Could not generate a unique card token.');
}

/** Find a live (not expired) card by token. Returns null for unknown or expired links. */
function find_card(string $token): ?array
{
    if (preg_match('/^[A-Za-z0-9]{6,32}$/', $token) !== 1) {
        return null;
    }

    $stmt = db()->prepare('SELECT * FROM cards WHERE token = :token AND expires_at > :now LIMIT 1');
    $stmt->execute([
        'token' => $token,
        'now'   => (new DateTimeImmutable('now'))->format('Y-m-d H:i:s'),
    ]);
    $card = $stmt->fetch();

    return $card === false ? null : $card;
}

/** Count one view of a card. */
function increment_card_views(int $cardId): void
{
    $stmt = db()->prepare('UPDATE cards SET views = views + 1 WHERE id = :id');
    $stmt->execute(['id' => $cardId]);
}

/** Delete every expired card. Returns the number of deleted rows. Used by cron/purge.php. */
function purge_expired_cards(): int
{
    $stmt = db()->prepare('DELETE FROM cards WHERE expires_at <= :now');
    $stmt->execute(['now' => (new DateTimeImmutable('now'))->format('Y-m-d H:i:s')]);
    return $stmt->rowCount();
}
