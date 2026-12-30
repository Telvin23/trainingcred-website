<?php
// Staff certificate register. Authorization: Bearer <admin password> (the same password as /admin).
// GET    ?q=text          newest 200 matching certificates + total + next free number
// GET    ?art=1           the empty certificate picture
// POST   {items:[{no,name}], course, venue, from, to, layout}   save new certificates
// PATCH  {id, no, name, course, venue, from, to, layout}        correct one certificate (its QR code stays the same)
// PATCH  {id, status: valid|withdrawn, reason}                  withdraw or restore one
require dirname(__DIR__, 3) . '/weskill-private/certs.php';

function out($r) {
  return ['id' => (int)$r['id'], 'token' => $r['token'], 'no' => $r['cert_no'], 'name' => $r['name'], 'course' => $r['course'], 'venue' => (string)$r['venue'],
    'from' => $r['date_from'], 'to' => $r['date_to'], 'status' => $r['status'], 'reason' => (string)$r['reason'],
    'layout' => json_decode((string)$r['layout'], true) ?: null, 'created' => str_replace(' ', 'T', $r['created_at']) . 'Z'];
}
function bad($m, $code = 400) { wk_send($code, ['message' => $m]); }
function details($b) {
  $d = ['course' => wk_clip($b['course'] ?? null, 250), 'venue' => wk_clip($b['venue'] ?? null, 200), 'date_from' => wk_cert_date($b['from'] ?? null), 'date_to' => wk_cert_date($b['to'] ?? null)];
  if (!$d['course']) bad('Type the course name.');
  if (!$d['date_from'] || !$d['date_to']) bad('Choose the start and end dates.');
  if ($d['date_from'] > $d['date_to']) bad('The end date is before the start date.');
  $l = json_encode(is_array($b['layout'] ?? null) ? $b['layout'] : new stdClass());
  $d['layout'] = strlen($l) > 4000 ? null : $l;
  return $d;
}
function person($i) {
  $no = is_array($i) ? wk_cert_no($i['no'] ?? '') : '';
  $name = is_array($i) ? wk_clip($i['name'] ?? null, 160) : null;
  if (!$name || !wk_cert_words($name)) bad('Every certificate needs a name.');
  if (!preg_match('/^[A-Z0-9][A-Z0-9\/._-]{2,39}$/', $no)) bad('Check the certificate number "' . $no . '". Use letters, numbers and dashes, like WSK-2026-C0001.');
  return [$no, $name];
}
function event($what) { return ['at' => gmdate('Y-m-d\TH:i:s\Z'), 'what' => $what]; }
function taken($no, $r) { bad('Number ' . $no . ' already belongs to ' . $r['name'] . '. Use another number, or open that certificate from the register.', 409); }

global $WK;
if (strlen((string)($WK['admin_password'] ?? '')) < 8) bad('The admin password is not set on the server', 500);
try {
  $key = 'admin-fail:' . wk_ip();
  if (wk_is_limited($key, 10, 900000)) bad('Too many wrong passwords. Try again in 15 minutes.', 429);
  if (!wk_check_admin()) { wk_limited($key, 10, 900000); usleep(800000); bad('Wrong password', 401); }
  $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

  if ($method === 'GET' && isset($_GET['art'])) {
    header('Content-Type: image/jpeg');
    header('Cache-Control: no-store');
    echo base64_decode(require dirname(__DIR__, 3) . '/weskill-private/cert-art.php');
    exit;
  }
  $db = wk_cert_db();
  $byId = function ($id) use ($db) { $st = $db->prepare('SELECT * FROM certificates WHERE id = ?'); $st->execute([$id]); return $st->fetch(); };
  $byNo = function ($no) use ($db) { $st = $db->prepare('SELECT * FROM certificates WHERE cert_no = ?'); $st->execute([$no]); return $st->fetch(); };
  $next = function () use ($db) {
    $prefix = 'WSK-' . (new DateTime('now', new DateTimeZone('Africa/Nairobi')))->format('Y') . '-C';
    $st = $db->prepare("SELECT MAX(CAST(SUBSTRING(cert_no, ?) AS UNSIGNED)) FROM certificates WHERE cert_no REGEXP ?");
    $st->execute([strlen($prefix) + 1, '^' . $prefix . '[0-9]{1,9}$']);
    return $prefix . str_pad((string)((int)$st->fetchColumn() + 1), 4, '0', STR_PAD_LEFT);
  };

  if ($method === 'GET') {
    $q = is_string($_GET['q'] ?? null) ? trim(mb_substr($_GET['q'], 0, 100, 'UTF-8')) : '';
    $like = '%' . addcslashes($q, '%_\\') . '%';
    $where = $q === '' ? '' : ' WHERE cert_no LIKE ? OR name LIKE ? OR course LIKE ?';
    $args = $q === '' ? [] : [$like, $like, $like];
    $st = $db->prepare('SELECT COUNT(*) FROM certificates' . $where); $st->execute($args); $total = (int)$st->fetchColumn();
    $st = $db->prepare('SELECT * FROM certificates' . $where . ' ORDER BY id DESC LIMIT 200'); $st->execute($args);
    wk_send(200, ['rows' => array_map('out', $st->fetchAll()), 'total' => $total, 'next' => $next()]);
  }

  if (!wk_origin_allowed()) bad('Forbidden', 403);
  if ($method !== 'POST' && $method !== 'PATCH') bad('Method not allowed', 405);
  try { $b = wk_read_json(); } catch (Exception $e) { bad('Invalid request'); }

  if ($method === 'POST') {
    $items = is_array($b['items'] ?? null) ? array_values($b['items']) : [];
    if (!$items) bad('Type a name.');
    if (count($items) > 200) bad('Save at most 200 certificates at a time.');
    $d = details($b);
    $people = array_map('person', $items);
    $nos = array_column($people, 0);
    if (count(array_unique($nos)) !== count($nos)) bad('Two certificates in this list have the same number.');
    $rows = [];
    $db->beginTransaction();
    foreach ($people as [$no, $name]) {
      $old = $byNo($no);
      if ($old) {
        // the same certificate saved again (for example a second click): keep the one we have
        if ($old['name'] === $name && $old['course'] === $d['course'] && $old['date_from'] === $d['date_from'] && $old['date_to'] === $d['date_to'] && $old['status'] === 'valid') { $rows[] = out($old); continue; }
        $db->rollBack(); taken($no, $old);
      }
      $st = $db->prepare('INSERT INTO certificates (token, cert_no, name, course, venue, date_from, date_to, layout, history) VALUES (?,?,?,?,?,?,?,?,?)');
      $st->execute([wk_cert_token(), $no, $name, $d['course'], $d['venue'], $d['date_from'], $d['date_to'], $d['layout'], json_encode([event('Saved')])]);
      $rows[] = out($byId((int)$db->lastInsertId()));
    }
    $db->commit();
    wk_send(200, ['rows' => $rows, 'next' => $next()]);
  }

  $cur = $byId((int)($b['id'] ?? 0));
  if (!$cur) bad('This certificate is no longer in the register.', 404);
  $hist = json_decode((string)$cur['history'], true) ?: [];
  if (isset($b['status'])) {
    if (!in_array($b['status'], ['valid', 'withdrawn'], true)) bad('Bad status');
    $reason = $b['status'] === 'withdrawn' ? wk_clip($b['reason'] ?? null, 300) : null;
    $hist[] = event($b['status'] === 'valid' ? 'Restored' : 'Withdrawn' . ($reason ? ': ' . $reason : ''));
    $db->prepare('UPDATE certificates SET status = ?, reason = ?, history = ?, updated_at = UTC_TIMESTAMP() WHERE id = ?')->execute([$b['status'], $reason, json_encode($hist), $cur['id']]);
  } else {
    $d = details($b);
    [$no, $name] = person($b);
    $other = $byNo($no);
    if ($other && $other['id'] !== $cur['id']) taken($no, $other);
    $new = ['cert_no' => $no, 'name' => $name] + $d;
    $was = [];
    foreach (['cert_no', 'name', 'course', 'venue', 'date_from', 'date_to'] as $k) if ((string)$cur[$k] !== (string)$new[$k]) $was[] = $k . ' was "' . $cur[$k] . '"';
    if ($was) $hist[] = event('Corrected: ' . implode(', ', $was));
    $db->prepare('UPDATE certificates SET cert_no = ?, name = ?, course = ?, venue = ?, date_from = ?, date_to = ?, layout = ?, history = ?, updated_at = UTC_TIMESTAMP() WHERE id = ?')
      ->execute([$no, $name, $d['course'], $d['venue'], $d['date_from'], $d['date_to'], $d['layout'], json_encode($hist), $cur['id']]);
  }
  wk_send(200, ['rows' => [out($byId($cur['id']))], 'next' => $next()]);
} catch (Throwable $e) {
  if (isset($db) && $db->inTransaction()) $db->rollBack();
  error_log('certificates admin error: ' . $e->getMessage());
  $dup = $e instanceof PDOException && (string)$e->getCode() === '23000';
  wk_send($dup ? 409 : 500, ['message' => $dup ? 'That number was just used by someone else. Reload the page and try again.' : 'The database could not be reached. Nothing was saved.']);
}
