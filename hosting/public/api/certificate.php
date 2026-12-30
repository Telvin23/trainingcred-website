<?php
// Public certificate check.
// GET  /api/certificate.php?c=CODE      from the QR code
// POST /api/certificate.php {no, name}  typed by hand: certificate number + a name on the certificate
require dirname(__DIR__, 2) . '/weskill-private/certs.php';

try {
  $db = wk_cert_db();
  if (wk_limited('cert:' . wk_ip(), 60, 60000)) wk_send(429, ['ok' => false, 'message' => 'Too many checks. Please wait a minute and try again.']);
  $row = null;
  $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
  if ($method === 'GET') {
    $c = is_string($_GET['c'] ?? null) ? strtoupper(trim($_GET['c'])) : '';
    if (preg_match('/^[A-Z0-9]{12}$/', $c)) {
      $st = $db->prepare('SELECT * FROM certificates WHERE token = ?');
      $st->execute([$c]);
      $row = $st->fetch() ?: null;
    }
  } elseif ($method === 'POST') {
    if (!wk_origin_allowed()) wk_send(403, ['ok' => false, 'message' => 'Forbidden']);
    try { $b = wk_read_json(); } catch (Exception $e) { wk_send(400, ['ok' => false, 'message' => 'Invalid request']); }
    $no = wk_cert_no($b['no'] ?? '');
    $name = is_string($b['name'] ?? null) ? mb_substr($b['name'], 0, 160, 'UTF-8') : '';
    if ($no === '' || strlen($no) > 40 || trim($name) === '') wk_send(400, ['ok' => false, 'message' => 'Type the certificate number and a name on the certificate.']);
    $st = $db->prepare('SELECT * FROM certificates WHERE cert_no = ?');
    $st->execute([$no]);
    $row = $st->fetch() ?: null;
    // same answer for a wrong number and a wrong name, so names cannot be looked up from numbers
    if ($row && !wk_cert_name_matches($name, $row['name'])) $row = null;
  } else wk_send(405, ['ok' => false, 'message' => 'Method not allowed']);

  if (!$row) wk_send(200, ['ok' => true, 'result' => 'unknown']);
  if ($row['status'] !== 'valid') wk_send(200, ['ok' => true, 'result' => 'withdrawn', 'no' => $row['cert_no']]);
  wk_send(200, ['ok' => true, 'result' => 'valid', 'no' => $row['cert_no'], 'name' => $row['name'], 'course' => $row['course'],
    'venue' => $row['venue'], 'from' => $row['date_from'], 'to' => $row['date_to']]);
} catch (Throwable $e) {
  error_log('certificate check error: ' . $e->getMessage());
  wk_send(500, ['ok' => false, 'message' => 'The register cannot be reached right now. Please try again in a few minutes.']);
}
