-- ChristmasToNewYear – database schema
-- Works with MySQL 5.7+ / 8.x and MariaDB 10.4+.
-- Import with: mysql -u USER -p --default-character-set=utf8mb4 DB_NAME < database/schema.sql

CREATE TABLE IF NOT EXISTS settings (
    setting_key   VARCHAR(64)  NOT NULL,
    setting_value TEXT         NOT NULL,
    updated_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (setting_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS cards (
    id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
    token          CHAR(12)     NOT NULL,
    template       VARCHAR(40)  NOT NULL DEFAULT 'santa-letter',
    theme          ENUM('christmas','newyear','combined') NOT NULL DEFAULT 'christmas',
    sender_name    VARCHAR(40)  NOT NULL,
    recipient_name VARCHAR(40)  NOT NULL,
    message        TEXT         NOT NULL,
    views          INT UNSIGNED NOT NULL DEFAULT 0,
    created_at     DATETIME     NOT NULL,
    expires_at     DATETIME     NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_cards_token (token),
    KEY idx_cards_expires_at (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS contact_messages (
    id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
    name       VARCHAR(80)  NOT NULL,
    email      VARCHAR(190) NOT NULL,
    subject    VARCHAR(120) NOT NULL,
    message    TEXT         NOT NULL,
    created_at DATETIME     NOT NULL,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Default site settings. Existing values are kept on re-import.
INSERT INTO settings (setting_key, setting_value) VALUES
    ('site_name', 'ChristmasToNewYear'),
    ('site_tagline', 'Send joy from Christmas to the New Year 🎄🎆'),
    ('site_description', 'Create a free animated Christmas or New Year greeting card, get a unique shareable link and send joy from Christmas to the New Year.'),
    ('card_expiry_days', '45'),
    ('contact_email', ''),
    ('footer_note', 'Made with 🎄 and 🎆 for everyone you love.'),
    ('partner_link_url', 'https://uplcm.com/4/12540977'),
    ('partner_link_enabled', '1')
ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value);
