<?php
// POST /api/enquiry - saves a booking / quote / brochure / contact / advisory request and emails staff.
// PHP version of api/enquiry.js (Vercel) for HostAfrica.
require dirname(__DIR__, 2) . '/weskill-private/lib.php';

const WK_TYPES = ['booking', 'team', 'brochure', 'contact', 'advisory'];
const WK_LABEL = ['booking' => 'Seat booking', 'team' => 'Team quote request', 'brochure' => 'Brochure request', 'contact' => 'Contact message', 'advisory' => 'Advisory request'];
const WK_NEXT = [
  'booking' => 'A course advisor will confirm your seat and send a proforma invoice and joining instructions within one working day.',
  'team' => 'A training advisor will send you a proposal with the outline, trainer, dates and fee within one working day.',
  'brochure' => 'The full course brochure with outline, dates and fees will reach you within one working day.',
  'contact' => 'A member of our team will reply within one working day.',
  'advisory' => 'An advisor will contact you within one working day to understand the assignment.',
];

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') wk_send(405, ['ok' => false, 'message' => 'Method not allowed']);
if (!wk_origin_allowed()) wk_send(403, ['ok' => false, 'message' => 'Forbidden']);
if (!preg_match('/application\/json/i', (string)($_SERVER['CONTENT_TYPE'] ?? ''))) wk_send(415, ['ok' => false, 'message' => 'Invalid request']);
try { $b = wk_read_json(); } catch (Exception $e) { wk_send(400, ['ok' => false, 'message' => 'Invalid request']); }
if (!empty($b['website'])) wk_send(200, ['ok' => true, 'ref' => 'TC-OK']); // honeypot: pretend success

$ip = wk_ip();
try {
  // at most 5 requests a minute and 20 a day from one address
  if (wk_limited('m:' . $ip, 5, 60000) || wk_limited('d:' . $ip, 20, 86400000)) wk_send(429, ['ok' => false, 'message' => 'Too many requests, please wait a minute']);
} catch (Exception $e) {
  error_log('enquiry db error: ' . $e->getMessage());
  wk_send(500, ['ok' => false, 'message' => 'Could not save']);
}

$type = in_array($b['type'] ?? '', WK_TYPES, true) ? $b['type'] : null;
$name = wk_clip($b['name'] ?? null, 120); $email = wk_clip($b['email'] ?? null, 160); $phone = wk_clip($b['phone'] ?? null, 40);
if (!$type || !$name || !$email || !filter_var($email, FILTER_VALIDATE_EMAIL) || !$phone) wk_send(400, ['ok' => false, 'message' => 'Please fill in your name, a valid email and phone number']);
$int = function ($v, $max) { $n = (int)$v; return $n > 0 ? min($n, $max) : null; };

$r = [
  'ref' => wk_make_ref(), 'type' => $type, 'name' => $name, 'email' => $email, 'phone' => $phone,
  'organisation' => wk_clip($b['organisation'] ?? null, 160), 'job_title' => wk_clip($b['jobTitle'] ?? null, 120), 'country' => wk_clip($b['country'] ?? null, 60),
  'course_slug' => wk_clip($b['courseSlug'] ?? null, 160), 'course_title' => wk_clip($b['courseTitle'] ?? null, 200), 'session_id' => wk_clip($b['sessionId'] ?? null, 200), 'session_label' => wk_clip($b['sessionLabel'] ?? null, 200),
  'format' => wk_clip($b['format'] ?? null, 30), 'city' => wk_clip($b['city'] ?? null, 60), 'days' => $int($b['days'] ?? null, 30), 'participants' => $int($b['participants'] ?? null, 500),
  'fee_each' => wk_clip($b['feeEach'] ?? null, 40), 'fee_total' => wk_clip($b['feeTotal'] ?? null, 40), 'payer' => wk_clip($b['payer'] ?? null, 60),
  'topic' => wk_clip($b['topic'] ?? null, 200), 'preferred_dates' => wk_clip($b['preferredDates'] ?? null, 120), 'preferred_city' => wk_clip($b['preferredCity'] ?? null, 120),
  'message' => wk_clip($b['message'] ?? null, 2000), 'page' => wk_clip($b['page'] ?? null, 200), 'ip' => $ip, 'user_agent' => wk_clip($_SERVER['HTTP_USER_AGENT'] ?? null, 300),
];

// first follow-up: next working day (Nairobi time); history starts with the submission
$d = new DateTime('now', new DateTimeZone('Africa/Nairobi'));
do { $d->modify('+1 day'); } while ((int)$d->format('N') >= 6);
$r['follow_up_on'] = $d->format('Y-m-d');
$r['history'] = json_encode([['at' => gmdate('Y-m-d\TH:i:s.000\Z'), 'by' => 'website', 'what' => 'Received from ' . ($r['page'] ?: 'website')]]);

try {
  $cols = array_keys($r);
  $st = wk_db()->prepare('INSERT INTO enquiries (' . implode(', ', $cols) . ') VALUES (' . implode(', ', array_fill(0, count($cols), '?')) . ')');
  $st->execute(array_values($r));
} catch (Exception $e) {
  error_log('enquiry save failed: ' . $e->getMessage());
  wk_send(500, ['ok' => false, 'message' => 'Could not save']);
}

// email to staff
$lines = [['Reference', $r['ref']], ['Name', $r['name']], ['Email', $r['email']], ['Phone', $r['phone']], ['Organisation', $r['organisation']], ['Job title', $r['job_title']], ['Country', $r['country']], ['Course', $r['course_title']], ['Session', $r['session_label']], ['Participants', $r['participants']], ['Total', $r['fee_total']], ['Payer', $r['payer']], ['Topic', $r['topic']], ['Preferred dates', $r['preferred_dates']], ['Preferred city', $r['preferred_city']], ['Message', $r['message']]];
$rows = '';
foreach ($lines as $l) if ($l[1] !== null && $l[1] !== '') $rows .= '<tr><td><b>' . $l[0] . '</b></td><td>' . nl2br(wk_esc($l[1])) . '</td></tr>';
$html = '<h2>' . WK_LABEL[$type] . '</h2><table cellpadding="6">' . $rows . '</table><p>Open the admin page: https://weskilltraininginstitute.education/admin</p>';
if (!wk_mail(wk_notify_list(), WK_LABEL[$type] . ': ' . $r['name'] . ($r['course_title'] ? ' - ' . $r['course_title'] : '') . ' (' . $r['ref'] . ')', $html, $r['email'])) error_log('staff email failed ' . $r['ref']);

// confirmation to the person who filled the form
$first = explode(' ', $r['name'])[0];
$wa = 'https://wa.me/254187086397?text=' . rawurlencode('Hello WeSkill, my reference is ' . $r['ref']);
$course = '';
if ($r['course_title']) {
  $course = '<p><b>Course:</b> ' . wk_esc($r['course_title']);
  if ($r['session_label']) $course .= '<br><b>Date:</b> ' . wk_esc($r['session_label']);
  if ($r['participants']) $course .= '<br><b>Participants:</b> ' . $r['participants'];
  if ($r['fee_total']) $course .= '<br><b>Total:</b> ' . wk_esc($r['fee_total']);
  $course .= '</p>';
}
$ack = '<div style="font-family:Arial,sans-serif;max-width:560px;color:#10212E">'
  . '<h2 style="color:#0B6E61">Thank you, ' . wk_esc($first) . '. We have received your request.</h2>'
  . '<p>Your reference is <b>' . $r['ref'] . '</b>.</p>' . $course
  . '<p><b>What happens next:</b> ' . WK_NEXT[$type] . '</p>'
  . '<p>Questions? Reply to this email, call +254 187 086397 or <a href="' . $wa . '">WhatsApp us</a>.</p>'
  . '<p style="color:#4A5A66;font-size:13px">WeSkill Training Institute, Nairobi, Kenya. How we use your data: <a href="https://weskilltraininginstitute.education/privacy">privacy policy</a>.</p></div>';
if (wk_mail([$r['email']], 'We received your request (' . $r['ref'] . ') - WeSkill', $ack, wk_notify_list()[0] ?? '', 'WeSkill')) {
  try { wk_db()->prepare('UPDATE enquiries SET ack_sent = 1 WHERE ref = ?')->execute([$r['ref']]); } catch (Exception $e) { }
}

wk_send(200, ['ok' => true, 'ref' => $r['ref']]);