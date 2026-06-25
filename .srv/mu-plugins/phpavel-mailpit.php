<?php
/**
 * Dev-only: route wp_mail() to Mailpit (docker-compose service "mailpit").
 *
 * Web UI: http://localhost:8025
 * SMTP:   mailpit:1025 (inside Docker network)
 */

if (! defined('ABSPATH')) {
	exit;
}

if (! getenv('PHPAVEL_MAILPIT')) {
	return;
}

add_action('phpmailer_init', static function (PHPMailer\PHPMailer\PHPMailer $phpmailer): void {
	$phpmailer->isSMTP();
	$phpmailer->Host       = getenv('PHPAVEL_MAILPIT_HOST') ?: 'mailpit';
	$phpmailer->Port       = (int) (getenv('PHPAVEL_MAILPIT_PORT') ?: 1025);
	$phpmailer->SMTPAuth   = false;
	$phpmailer->SMTPSecure = '';
});
