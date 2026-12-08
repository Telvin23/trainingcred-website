<?php
// WeSkill website API helpers for HostAfrica (PHP + MySQL). PHP version of api/_lib.js (Vercel).
// This file and config.php live OUTSIDE public_html, so they can never be downloaded.

$WK = require __DIR__ . '/config.php';
date_default_timezone_set('UTC');

function wk_send($code, $body) {
  http_response_code($code);
  header('Content-Type: application/json');
  header('Cache-Control: no-store');
  echo json_encode($body);
  exit;
}

function wk_db() {
  static $pdo = null;
  global $WK;
  if ($pdo) return $pdo;
  $pdo = new PDO('mysql:host=' . ($WK['db_host'] ?: 'localhost') . ';dbname=' . $WK['db_name'] . ';charset=utf8mb4',
    $WK['db_user'], $WK['db_pass'],
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_EMULATE_PREPARES => false]);
  $pdo->exec("SET time_zone = '+00:00'");
  // creates the tables on first use, so no manual database setup is needed
  $flag = __DIR__ . '/.schema-v1';
  if (!is_file($flag)) {
    $pdo->exec("CREATE TABLE IF NOT EXISTS enquiries (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      ref VARCHAR(32) NOT NULL UNIQUE,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      type VARCHAR(20) NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'new',
      name VARCHAR(120), email VARCHAR(160), phone VARCHAR(40), organisation VARCHAR(160), job_title VARCHAR(120), country VARCHAR(60),
      course_slug VARCHAR(160), course_title VARCHAR(200), session_id VARCHAR(200), session_label VARCHAR(200), format VARCHAR(30), city VARCHAR(60),
      days INT, participants INT, fee_each VARCHAR(40), fee_total VARCHAR(40), payer VARCHAR(60),
      topic VARCHAR(200), preferred_dates VARCHAR(120), preferred_city VARCHAR(120), message TEXT,
      page VARCHAR(200), ip VARCHAR(64), user_agent VARCHAR(300), notes TEXT, updated_at DATETIME NULL,
      assigned_to VARCHAR(60), follow_up_on DATE NULL, history LONGTEXT, ack_sent TINYINT(1) NOT NULL DEFAULT 0,
      KEY enquiries_created_idx (created_at), KEY enquiries_email_idx (email), KEY enquiries_followup_idx (follow_up_on)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
    $pdo->exec("CREATE TABLE IF NOT EXISTS rate_hits (k VARCHAR(100) NOT NULL, t BIGINT NOT NULL, KEY k (k, t)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
    @file_put_contents($flag, date('c'));
  }
  return $pdo;
}

function wk_make_ref() {
  return 'TC-' . gmdate('ymd') . '-' . strtoupper(bin2hex(random_bytes(3)));
}

function wk_header($name) {
  $k = 'HTTP_' . strtoupper(str_replace('-', '_', $name));
  if (!empty($_SERVER[$k])) return $_SERVER[$k];
  if (!empty($_SERVER['REDIRECT_' . $k])) return $_SERVER['REDIRECT_' . $k];
  if (function_exists('getallheaders')) foreach (getallheaders() as $h => $v) if (strcasecmp($h, $name) === 0) return $v;
  return '';
}

function wk_check_admin() {
  global $WK;
  $want = (string)($WK['admin_password'] ?? '');
  $got = preg_replace('/^Bearer\s+/i', '', (string)wk_header('Authorization'));
  if (strlen($want) < 8 || $got === '') return false;
  return hash_equals($want, $got);
}

// Only forms on our own site may post (blocks other websites and most bots).
function wk_origin_allowed() {
  $o = (string)wk_header('Origin');
  if ($o === '') return true;
  $host = parse_url($o, PHP_URL_HOST);
  if (!$host) return false;
  $self = explode(':', (string)($_SERVER['HTTP_HOST'] ?? ''))[0];
  return $host === 'weskilltraininginstitute.education' || substr($host, -strlen('.weskilltraininginstitute.education')) === '.weskilltraininginstitute.education'
    || $host === $self || $host === 'localhost';
}

// at most $max hits per $ms for one key (stored in MySQL, so it works across requests)
function wk_limited($key, $max, $ms) {
  $db = wk_db();
  $now = (int)round(microtime(true) * 1000);
  if (mt_rand(1, 50) === 1) $db->prepare('DELETE FROM rate_hits WHERE t < ?')->execute([$now - 86400000]);
  if (wk_is_limited($key, $max, $ms)) return true;
  $db->prepare('INSERT INTO rate_hits (k, t) VALUES (?, ?)')->execute([$key, $now]);
  return false;
}
function wk_is_limited($key, $max, $ms) {
  $now = (int)round(microtime(true) * 1000);
  $st = wk_db()->prepare('SELECT COUNT(*) FROM rate_hits WHERE k = ? AND t > ?');
  $st->execute([$key, $now - $ms]);
  return (int)$st->fetchColumn() >= $max;
}

function wk_ip() { return (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown'); }

function wk_clip($v, $n = 300) {
  if ($v === null || $v === '' || is_array($v)) return null;
  $s = trim((string)$v);
  if ($s === '') return null;
  return function_exists('mb_substr') ? mb_substr($s, 0, $n, 'UTF-8') : substr($s, 0, $n);
}

function wk_read_json() {
  $b = json_decode((string)file_get_contents('php://input'), true);
  if (!is_array($b)) throw new Exception('bad json');
  return $b;
}

function wk_esc($s) { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); }

function wk_notify_list() {
  global $WK;
  return array_values(array_filter(array_map('trim', explode(',', (string)($WK['notify_email'] ?: 'learn@weskilltraininginstitute.education')))));
}

// Sends an HTML email through the hosting's own mail server (no outside email service needed).
function wk_mail(array $to, $subject, $html, $replyTo = '', $fromName = 'WeSkill Website') {
  global $WK;
  $from = $WK['notify_from'] ?: 'learn@weskilltraininginstitute.education';
  $headers = [
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset=UTF-8',
    'From: =?UTF-8?B?' . base64_encode($fromName) . '?= <' . $from . '>',
  ];
  if ($replyTo && filter_var($replyTo, FILTER_VALIDATE_EMAIL)) $headers[] = 'Reply-To: ' . $replyTo;
  $subj = '=?UTF-8?B?' . base64_encode($subject) . '?=';
  return mail(implode(', ', $to), $subj, $html, implode("\r\n", $headers), '-f' . $from);
}

// Row as the admin page expects it (same shape as the Postgres version)
function wk_row_out($r) {
  foreach (['id', 'days', 'participants', 'earlier'] as $k) if (isset($r[$k])) $r[$k] = (int)$r[$k];
  $r['ack_sent'] = !empty($r['ack_sent']);
  foreach (['created_at', 'updated_at'] as $k) if (!empty($r[$k])) $r[$k] = str_replace(' ', 'T', $r[$k]) . 'Z';
  $h = json_decode((string)($r['history'] ?? ''), true);
  $r['history'] = is_array($h) ? $h : [];
  return $r;
}