-- 66toolkit Database Schema
CREATE TABLE IF NOT EXISTS `users` (
  `user_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `email` varchar(128) NOT NULL,
  `password` varchar(128) NOT NULL,
  `name` varchar(64) NOT NULL,
  `billing` text DEFAULT NULL,
  `api_key` varchar(32) DEFAULT NULL,
  `token_code` varchar(32) DEFAULT NULL,
  `twofa_secret` varchar(32) DEFAULT NULL,
  `twofactor_recovery_codes` text DEFAULT NULL,
  `type` tinyint(4) NOT NULL DEFAULT 0,
  `status` tinyint(4) NOT NULL DEFAULT 1,
  `plan_id` varchar(16) NOT NULL DEFAULT 'free',
  `plan_expiration_date` datetime DEFAULT NULL,
  `plan_settings` text DEFAULT NULL,
  `plan_trial_done` tinyint(4) DEFAULT 0,
  `payment_subscription_id` varchar(128) DEFAULT NULL,
  `payment_processor` varchar(32) DEFAULT NULL,
  `payment_total_amount` float DEFAULT 0,
  `payment_currency` varchar(4) DEFAULT 'USD',
  `referral_key` varchar(32) DEFAULT NULL,
  `referred_by` bigint(20) DEFAULT 0,
  `referred_by_has_converted` tinyint(4) DEFAULT 0,
  `language` varchar(32) DEFAULT 'english',
  `timezone` varchar(32) DEFAULT 'UTC',
  `datetime` datetime DEFAULT NULL,
  `ip` varchar(64) DEFAULT NULL,
  `country` varchar(32) DEFAULT NULL,
  `last_activity` datetime DEFAULT NULL,
  `last_user_agent` varchar(256) DEFAULT NULL,
  `latitude` varchar(32) DEFAULT NULL,
  `longitude` varchar(32) DEFAULT NULL,
  `continent_code` varchar(16) DEFAULT NULL,
  `city_name` varchar(64) DEFAULT NULL,
  `device_type` varchar(64) DEFAULT NULL,
  `os_name` varchar(64) DEFAULT NULL,
  `browser_name` varchar(64) DEFAULT NULL,
  `browser_language` varchar(16) DEFAULT NULL,
  `total_logins` int(11) DEFAULT 0,
  `user_deletion_reminder` tinyint(4) DEFAULT 0,
  `preferences` text DEFAULT NULL,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `settings` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `key` varchar(64) NOT NULL,
  `value` longtext DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `key` (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `plans` (
  `plan_id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(64) NOT NULL,
  `description` varchar(256) DEFAULT NULL,
  `monthly_price` float DEFAULT 0,
  `annual_price` float DEFAULT 0,
  `lifetime_price` float DEFAULT 0,
  `trial_days` int(11) DEFAULT 0,
  `settings` text DEFAULT NULL,
  `taxes_ids` text DEFAULT NULL,
  `color` varchar(16) DEFAULT '#000000',
  `status` tinyint(4) NOT NULL DEFAULT 1,
  `order` int(11) DEFAULT 0,
  `datetime` datetime DEFAULT NULL,
  PRIMARY KEY (`plan_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `projects` (
  `project_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) NOT NULL,
  `name` varchar(128) NOT NULL,
  `color` varchar(16) DEFAULT '#000000',
  `datetime` datetime DEFAULT NULL,
  PRIMARY KEY (`project_id`),
  KEY `user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tools_usage` (
  `tool_id` varchar(64) NOT NULL,
  `total_views` bigint(20) DEFAULT 1,
  `total_submissions` bigint(20) DEFAULT 1,
  `data` longtext DEFAULT NULL,
  PRIMARY KEY (`tool_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `pages` (
  `page_id` int(11) NOT NULL AUTO_INCREMENT,
  `pages_category_id` int(11) DEFAULT 0,
  `url` varchar(256) NOT NULL,
  `title` varchar(256) NOT NULL,
  `description` varchar(256) DEFAULT NULL,
  `content` longtext DEFAULT NULL,
  `type` varchar(16) DEFAULT 'internal',
  `position` varchar(16) DEFAULT 'bottom',
  `order` int(11) DEFAULT 0,
  `total_views` bigint(20) DEFAULT 0,
  `datetime` datetime DEFAULT NULL,
  `last_datetime` datetime DEFAULT NULL,
  PRIMARY KEY (`page_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `pages_categories` (
  `pages_category_id` int(11) NOT NULL AUTO_INCREMENT,
  `url` varchar(256) NOT NULL,
  `title` varchar(256) NOT NULL,
  `description` varchar(256) DEFAULT NULL,
  `order` int(11) DEFAULT 0,
  `datetime` datetime DEFAULT NULL,
  PRIMARY KEY (`pages_category_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `blog_posts` (
  `blog_post_id` int(11) NOT NULL AUTO_INCREMENT,
  `blog_posts_category_id` int(11) DEFAULT 0,
  `url` varchar(256) NOT NULL,
  `title` varchar(256) NOT NULL,
  `description` varchar(256) DEFAULT NULL,
  `image` varchar(256) DEFAULT NULL,
  `content` longtext DEFAULT NULL,
  `keywords` varchar(256) DEFAULT NULL,
  `total_views` bigint(20) DEFAULT 0,
  `datetime` datetime DEFAULT NULL,
  `last_datetime` datetime DEFAULT NULL,
  PRIMARY KEY (`blog_post_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `blog_posts_categories` (
  `blog_posts_category_id` int(11) NOT NULL AUTO_INCREMENT,
  `url` varchar(256) NOT NULL,
  `title` varchar(256) NOT NULL,
  `description` varchar(256) DEFAULT NULL,
  `order` int(11) DEFAULT 0,
  `datetime` datetime DEFAULT NULL,
  PRIMARY KEY (`blog_posts_category_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `payments` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) NOT NULL,
  `plan_id` int(11) DEFAULT 0,
  `processor` varchar(32) DEFAULT NULL,
  `type` varchar(32) DEFAULT NULL,
  `frequency` varchar(32) DEFAULT NULL,
  `payment_id` varchar(128) DEFAULT NULL,
  `email` varchar(128) DEFAULT NULL,
  `name` varchar(128) DEFAULT NULL,
  `amount` float DEFAULT 0,
  `currency` varchar(4) DEFAULT 'USD',
  `status` tinyint(4) DEFAULT 1,
  `datetime` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `teams` (
  `team_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) NOT NULL,
  `name` varchar(128) NOT NULL,
  `datetime` datetime DEFAULT NULL,
  PRIMARY KEY (`team_id`),
  KEY `user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `teams_members` (
  `team_member_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `team_id` bigint(20) NOT NULL,
  `user_id` bigint(20) NOT NULL,
  `user_email` varchar(128) NOT NULL,
  `status` tinyint(4) DEFAULT 0,
  `datetime` datetime DEFAULT NULL,
  PRIMARY KEY (`team_member_id`),
  KEY `team_id` (`team_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `redeemable_codes` (
  `code_id` int(11) NOT NULL AUTO_INCREMENT,
  `code` varchar(64) NOT NULL,
  `type` varchar(16) DEFAULT 'discount',
  `days` int(11) DEFAULT 0,
  `plan_id` int(11) DEFAULT 0,
  `discount` float DEFAULT 0,
  `quantity` int(11) DEFAULT 1,
  `redeemed` int(11) DEFAULT 0,
  `datetime` datetime DEFAULT NULL,
  PRIMARY KEY (`code_id`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `logs` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) DEFAULT 0,
  `type` varchar(64) NOT NULL,
  `public_key` varchar(64) DEFAULT NULL,
  `datetime` datetime DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `internal_notifications` (
  `internal_notification_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) NOT NULL,
  `title` varchar(256) NOT NULL,
  `description` text DEFAULT NULL,
  `url` varchar(256) DEFAULT NULL,
  `is_read` tinyint(4) DEFAULT 0,
  `datetime` datetime DEFAULT NULL,
  PRIMARY KEY (`internal_notification_id`),
  KEY `user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `broadcasts` (
  `broadcast_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `name` varchar(256) NOT NULL,
  `subject` varchar(256) NOT NULL,
  `content` longtext DEFAULT NULL,
  `segment` varchar(32) DEFAULT 'all',
  `sent_users` longtext DEFAULT NULL,
  `total_sent_users` int(11) DEFAULT 0,
  `status` varchar(16) DEFAULT 'processing',
  `datetime` datetime DEFAULT NULL,
  PRIMARY KEY (`broadcast_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `push_notifications` (
  `push_notification_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `title` varchar(256) NOT NULL,
  `description` text DEFAULT NULL,
  `url` varchar(256) DEFAULT NULL,
  `segment` varchar(32) DEFAULT 'all',
  `sent_users` longtext DEFAULT NULL,
  `total_sent_users` int(11) DEFAULT 0,
  `status` varchar(16) DEFAULT 'processing',
  `datetime` datetime DEFAULT NULL,
  PRIMARY KEY (`push_notification_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `domains` (
  `domain_id` bigint(20) NOT NULL AUTO_INCREMENT,
  `user_id` bigint(20) DEFAULT 0,
  `scheme` varchar(16) DEFAULT 'https://',
  `host` varchar(128) NOT NULL,
  `custom_index_url` varchar(256) DEFAULT NULL,
  `custom_notFound_url` varchar(256) DEFAULT NULL,
  `type` tinyint(4) DEFAULT 1,
  `is_enabled` tinyint(4) DEFAULT 1,
  `datetime` datetime DEFAULT NULL,
  PRIMARY KEY (`domain_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Default Settings
INSERT INTO `settings` (`key`, `value`) VALUES
('product_info', '{"version":"49.0.0","code":"4900"}'),
('license', '{"license":"12345678-1234-1234-1234-123456789012","type":"Extended License"}'),
('main', '{"title":"66toolkit","default_timezone":"UTC","default_theme_style":"light","index_url":"","terms_and_conditions_url":"","privacy_policy_url":"","default_language":"english","se_indexing":true}'),
('users', '{"is_enabled":true,"email_confirmation":false,"register_is_enabled":true,"auto_location_is_enabled":true}'),
('plan_custom', '{"status":1}'),
('cron', '{"key":"66toolkit_cron_key_12345"}'),
('tools', '{"checker_tools":true,"developer_tools":true,"generator_tools":true,"converter_tools":true,"text_tools":true}')
ON DUPLICATE KEY UPDATE `value` = VALUES(`value`);

-- Default Admin User (Email: admin@admin.com / Password: password)
INSERT INTO `users` (`user_id`, `email`, `password`, `name`, `type`, `status`, `plan_id`, `datetime`) VALUES
(1, 'admin@admin.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Admin', 1, 1, 'custom', NOW())
ON DUPLICATE KEY UPDATE `user_id` = 1;
