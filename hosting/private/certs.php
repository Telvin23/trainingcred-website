<?php
// WeSkill certificate register: shared code for the staff page and the public check page.
require_once __DIR__ . '/lib.php';

function wk_cert_db() {
  $db = wk_db();
  $flag = __DIR__ . '/.schema-certs-v1';
  if (!is_file($flag)) {
    $db->exec("CREATE TABLE IF NOT EXISTS certificates (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      token CHAR(12) CHARACTER SET ascii COLLATE ascii_bin NOT NULL UNIQUE,
      cert_no VARCHAR(40) NOT NULL UNIQUE,
      name VARCHAR(160) NOT NULL,
      course VARCHAR(250) NOT NULL,
      venue VARCHAR(200) NULL,
      date_from DATE NOT NULL,
      date_to DATE NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'valid',
      reason VARCHAR(300) NULL,
      layout TEXT NULL,
      history LONGTEXT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NULL,
      KEY certificates_created_idx (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
    @file_put_contents($flag, date('c'));
  }
  return $db;
}

// 12 random characters without 0/O and 1/I/L, so a code cannot be guessed from the certificate number
function wk_cert_token() {
  $abc = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  $t = '';
  for ($i = 0; $i < 12; $i++) $t .= $abc[random_int(0, strlen($abc) - 1)];
  return $t;
}

function wk_cert_no($v) { return is_string($v) ? strtoupper(preg_replace('/\s+/', '', $v)) : ''; }

function wk_cert_date($v) {
  if (!is_string($v) || !preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $v, $m)) return null;
  return checkdate((int)$m[2], (int)$m[3], (int)$m[1]) ? $v : null;
}

function wk_cert_words($s) {
  $s = mb_strtolower((string)$s, 'UTF-8');
  return preg_split('/[^\p{L}\p{N}]+/u', $s, -1, PREG_SPLIT_NO_EMPTY) ?: [];
}

// every word typed must be on the certificate, and at least one must be 3+ letters (2 if the name has no longer word)
function wk_cert_name_matches($typed, $name) {
  $t = wk_cert_words($typed);
  $n = wk_cert_words($name);
  if (!$t || array_diff($t, $n)) return false;
  $longest = max(array_map('mb_strlen', $n));
  return max(array_map('mb_strlen', $t)) >= min(3, $longest);
}
