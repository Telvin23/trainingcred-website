<?php
// GET   /api/admin/enquiries   latest 2000 requests, each with how many earlier requests the same email made
// PATCH /api/admin/enquiries   {id, status?, notes?, assigned_to?, follow_up_on?, by?}  every change is added to history
// Authorization: Bearer <admin password>. PHP version of api/admin/enquiries.js (Vercel) for HostAfrica.
require dirname(__DIR__, 3) . '/weskill-private/lib.php';

const WK_STATUSES = ['new', 'contacted', 'confirmed', 'invoiced', 'paid', 'attended', 'cancelled', 'lost'];
const WK_SELECT = 'SELECT e.*, DATE_FORMAT(e.follow_up_on, \'%Y-%m-%d\') AS follow_up_on, (SELECT COUNT(*) FROM enquiries p WHERE LOWER(p.email) = LOWER(e.email) AND p.created_at < e.created_at) AS earlier FROM enquiries e';

global $WK;
if (strlen((string)($WK['admin_password'] ?? '')) < 8) wk_send(500, ['message' => 'The admin password is not set on the server']);
try {
  $ip = wk_ip();
  // after 10 wrong passwords in 15 minutes this address is locked out for the rest of that window
  $key = 'admin-fail:' . $ip;
  if (wk_is_limited($key, 10, 900000)) wk_send(429, ['message' => 'Too many wrong passwords - try again in 15 minutes']);
  if (!wk_check_admin()) { wk_limited($key, 10, 900000); usleep(800000); wk_send(401, ['message' => 'Wrong password']); }

  $db = wk_db();
  $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
  if ($method === 'GET') {
    $rows = $db->query(WK_SELECT . ' ORDER BY e.created_at DESC, e.id DESC LIMIT 2000')->fetchAll();
    wk_send(200, ['rows' => array_map('wk_row_out', $rows)]);
  }
  if ($method === 'PATCH') {
    try { $b = wk_read_json(); } catch (Exception $e) { wk_send(400, ['message' => 'Invalid request']); }
    $id = (int)($b['id'] ?? 0);
    if ($id <= 0) wk_send(400, ['message' => 'Missing id']);
    $by = wk_clip($b['by'] ?? null, 60) ?: 'staff';
    $st = $db->prepare('SELECT status, assigned_to, follow_up_on, history FROM enquiries WHERE id = ?');
    $st->execute([$id]);
    $cur = $st->fetch();
    if (!$cur) wk_send(404, ['message' => 'Not found']);
    $log = [];
    $set = function ($sql, $args) use ($db) { $db->prepare($sql)->execute($args); };
    if (array_key_exists('status', $b)) {
      if (!in_array($b['status'], WK_STATUSES, true)) wk_send(400, ['message' => 'Bad status']);
      if ($b['status'] !== $cur['status']) {
        $set('UPDATE enquiries SET status = ? WHERE id = ?', [$b['status'], $id]);
        $log[] = 'Status ' . $cur['status'] . ' -> ' . $b['status'];
        // closed requests need no more follow-up
        if (in_array($b['status'], ['paid', 'attended', 'cancelled', 'lost'], true) && !array_key_exists('follow_up_on', $b)) $set('UPDATE enquiries SET follow_up_on = NULL WHERE id = ?', [$id]);
      }
    }
    if (array_key_exists('assigned_to', $b)) {
      $a = wk_clip($b['assigned_to'], 60);
      $set('UPDATE enquiries SET assigned_to = ? WHERE id = ?', [$a, $id]);
      $log[] = $a ? 'Assigned to ' . $a : 'Unassigned';
    }
    if (array_key_exists('follow_up_on', $b)) {
      $d = preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)$b['follow_up_on']) ? $b['follow_up_on'] : null;
      $set('UPDATE enquiries SET follow_up_on = ? WHERE id = ?', [$d, $id]);
      $log[] = $d ? 'Follow up on ' . $d : 'Follow-up cleared';
    }
    if (array_key_exists('notes', $b)) {
      $set('UPDATE enquiries SET notes = ? WHERE id = ?', [wk_clip($b['notes'], 4000), $id]);
      $log[] = 'Notes updated';
    }
    if (!empty($b['log'])) $log[] = wk_clip($b['log'], 300);
    if ($log) {
      $hist = json_decode((string)$cur['history'], true);
      if (!is_array($hist)) $hist = [];
      foreach ($log as $what) $hist[] = ['at' => gmdate('Y-m-d\TH:i:s.000\Z'), 'by' => $by, 'what' => $what];
      $set('UPDATE enquiries SET history = ?, updated_at = UTC_TIMESTAMP() WHERE id = ?', [json_encode($hist), $id]);
    }
    $st = $db->prepare(WK_SELECT . ' WHERE e.id = ?');
    $st->execute([$id]);
    wk_send(200, ['ok' => true, 'row' => wk_row_out($st->fetch())]);
  }
  wk_send(405, ['message' => 'Method not allowed']);
} catch (Exception $e) {
  error_log('admin error: ' . $e->getMessage());
  wk_send(500, ['message' => 'Database error']);
}