<?php
// Daily follow-up email for staff (PHP version of api/cron/followups.js).
// DirectAdmin cron job, every hour on weekdays:  0 * * * 1-5  /usr/local/bin/php <this folder>/followups.php
// It only sends at 7 am Nairobi time, whatever time zone the server uses. "php followups.php now" sends at once.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require __DIR__ . '/lib.php';

$nbi = new DateTime('now', new DateTimeZone('Africa/Nairobi'));
$force = in_array('now', $argv ?? [], true);
if (!$force && ((int)$nbi->format('G') !== 7 || (int)$nbi->format('N') >= 6)) exit(0);

$db = wk_db();
// retention (see /privacy): bookings that went ahead 7 years, everything else 2 years
$db->exec("DELETE FROM enquiries WHERE (status IN ('paid','attended') AND created_at < UTC_TIMESTAMP() - INTERVAL 7 YEAR)
  OR (status NOT IN ('paid','attended') AND created_at < UTC_TIMESTAMP() - INTERVAL 2 YEAR)");

$st = $db->prepare("SELECT ref, type, status, name, organisation, phone, course_title, topic, session_label, participants, fee_total, assigned_to, DATE_FORMAT(follow_up_on, '%Y-%m-%d') AS follow_up_on
  FROM enquiries WHERE status IN ('new','contacted','confirmed','invoiced') AND follow_up_on IS NOT NULL AND follow_up_on <= ? ORDER BY follow_up_on, created_at");
$st->execute([$nbi->format('Y-m-d')]);
$rows = $st->fetchAll();
if (!$rows) { echo "No follow-ups due\n"; exit(0); }

$tr = '';
foreach ($rows as $r) {
  $tr .= '<tr><td>' . wk_esc($r['follow_up_on']) . '</td><td>' . wk_esc($r['status']) . '</td><td><b>' . wk_esc($r['name']) . '</b><br>' . wk_esc($r['organisation']) . '<br>' . wk_esc($r['phone'])
    . '</td><td>' . wk_esc($r['course_title'] ?: ($r['topic'] ?: $r['type'])) . '<br><small>' . wk_esc($r['session_label']) . ' ' . ($r['participants'] ? (int)$r['participants'] . ' seat(s)' : '') . ' ' . wk_esc($r['fee_total'])
    . '</small></td><td>' . wk_esc($r['assigned_to'] ?: 'unassigned') . '</td><td>' . wk_esc($r['ref']) . '</td></tr>';
}
$html = '<h2>' . count($rows) . ' request(s) to follow up today</h2><table cellpadding="6" border="1" style="border-collapse:collapse;font-family:Arial;font-size:13px"><tr><th>Due</th><th>Status</th><th>Client</th><th>Course</th><th>Owner</th><th>Ref</th></tr>'
  . $tr . '</table><p>Open the admin page to update them: https://weskilltraininginstitute.education/admin</p>';
$ok = wk_mail(wk_notify_list(), 'Follow up today: ' . count($rows) . ' request(s)', $html);
echo ($ok ? 'Sent ' : 'FAILED to send ') . count($rows) . " follow-up(s)\n";