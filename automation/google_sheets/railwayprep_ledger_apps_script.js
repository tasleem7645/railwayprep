/**
 * RailwayPrep PRO — Google Apps Script Receiver for 24x7 Automated Income Proof & Users CRM Sheet
 *
 * HOW TO SETUP ONCE (Takes ~2 minutes, Rs 0 cost, never expires):
 * 1. Open https://sheets.new and rename the sheet: RailwayPrep_Income_and_Users_Ledger
 * 2. Menu: Extensions -> Apps Script -> delete starter code -> paste this entire file -> Save.
 * 3. Top dropdown: select "setupLedgerTabs" -> click Run (grant Google Sheets permission once).
 * 4. Click Deploy -> New deployment -> Type: "Web app":
 *      - Execute as: Me
 *      - Who has access: Anyone
 *    Copy the generated Web app URL (ends with /exec).
 * 5. In Supabase Dashboard -> Edge Functions -> Secrets (or CLI), add:
 *      - GSHEETS_WEBHOOK_URL = <paste Web app /exec URL>
 *      - GSHEETS_WEBHOOK_SECRET = <same secret string set below in WEBHOOK_SECRET, optional if blank>
 * 6. Done! Click "Sync to Google Sheet" inside RailwayPrep Admin Dashboard -> all users & payments sync instantly.
 */

var WEBHOOK_SECRET = ''; // Optional for sheet sync; REQUIRED (>=8 chars, matching GSHEETS_WEBHOOK_SECRET in Supabase) for Gmail Auto-UTR Verifier
var ENABLE_RECEIPT_EMAILS = true; // Auto-email branded Pass Pro activation receipt when approved
var SUPABASE_NOTIFY_URL = 'https://xzzupkexiztaustarwff.supabase.co/functions/v1/telegram-notify';
var BANK_GMAIL_QUERY = '("credited" OR "received" OR "UPI") (PayZapp OR HDFC OR SBI OR ICICI OR Axis OR UPI) newer_than:2d -label:RailwayPrepProcessed';
var PROCESSED_GMAIL_LABEL = 'RailwayPrepProcessed';

var TAB_INCOME = 'Income_Ledger';
var TAB_MONTHLY = 'Monthly_Summary';
var TAB_USERS = 'Users_CRM';
var TAB_AUDIT = 'Sync_Audit_Log';

var INCOME_HEADERS = [
  'Synced At (IST)',
  'Payment ID',
  'Receipt No',
  'Created At (IST)',
  'Verified At (IST)',
  'Student Name',
  'Student Email',
  'Plan Name',
  'Gross Amount (INR)',
  'Method',
  'Payee Account',
  'UTR / Reference ID',
  'Status',
  'Notes',
  'Month (YYYY-MM)',
];

var USERS_HEADERS = [
  'User ID',
  'Joined At (IST)',
  'Full Name',
  'Email',
  'Target Exam',
  'Plan Tier',
  'Is Pass Pro',
  'Pass Pro Expires (IST)',
  'Referral Code',
  'Referrals Count',
  'Last Synced (IST)',
];

function nowIst_() {
  return Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HH:mm:ss');
}

function ensureSheetTab_(ss, name, headers, headerBg) {
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
  }
  if (sh.getLastRow() === 0 && headers && headers.length) {
    sh.getRange(1, 1, 1, headers.length).setValues([headers]);
    sh.getRange(1, 1, 1, headers.length)
      .setFontWeight('bold')
      .setBackground(headerBg || '#0F172A')
      .setFontColor('#FFFFFF');
    sh.setFrozenRows(1);
  }
  return sh;
}

function setupLedgerTabs() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureSheetTab_(ss, TAB_INCOME, INCOME_HEADERS, '#065F46');
  ensureSheetTab_(ss, TAB_USERS, USERS_HEADERS, '#0F766E');

  var sumSh = ss.getSheetByName(TAB_MONTHLY);
  if (!sumSh) sumSh = ss.insertSheet(TAB_MONTHLY);
  sumSh.clearContents();
  var summaryRows = [
    ['RailwayPrep PRO — Source of Income Monthly Summary (Auto-Calculated)', '', '', '', '', ''],
    ['Payee UPI / Account:', 'railwayprep@pz (MD / RailwayPrep PRO)', 'Portal:', 'https://railwayprep.com', 'Updated (IST):', nowIst_()],
    ['Month (YYYY-MM)', 'Approved Txns', 'Settled Income (INR)', 'UPI Direct (INR)', 'Razorpay (INR)', 'Pending Txns'],
  ];
  var months = [
    '2026-11', '2026-12',
    '2027-01', '2027-02', '2027-03', '2027-04', '2027-05', '2027-06',
    '2027-07', '2027-08', '2027-09', '2027-10', '2027-11', '2027-12',
  ];
  for (var i = 0; i < months.length; i++) {
    var rowNum = 4 + i;
    summaryRows.push([
      months[i],
      '=COUNTIFS(' + TAB_INCOME + '!$O$2:$O, A' + rowNum + ', ' + TAB_INCOME + '!$M$2:$M, "approved")',
      '=SUMIFS(' + TAB_INCOME + '!$I$2:$I, ' + TAB_INCOME + '!$O$2:$O, A' + rowNum + ', ' + TAB_INCOME + '!$M$2:$M, "approved")',
      '=SUMIFS(' + TAB_INCOME + '!$I$2:$I, ' + TAB_INCOME + '!$O$2:$O, A' + rowNum + ', ' + TAB_INCOME + '!$M$2:$M, "approved", ' + TAB_INCOME + '!$J$2:$J, "upi_utr")',
      '=SUMIFS(' + TAB_INCOME + '!$I$2:$I, ' + TAB_INCOME + '!$O$2:$O, A' + rowNum + ', ' + TAB_INCOME + '!$M$2:$M, "approved", ' + TAB_INCOME + '!$J$2:$J, "razorpay*")',
      '=COUNTIFS(' + TAB_INCOME + '!$O$2:$O, A' + rowNum + ', ' + TAB_INCOME + '!$M$2:$M, "pending")',
    ]);
  }
  var totRow = 4 + months.length;
  summaryRows.push([
    'GRAND TOTAL',
    '=SUM(B4:B' + (totRow - 1) + ')',
    '=SUM(C4:C' + (totRow - 1) + ')',
    '=SUM(D4:D' + (totRow - 1) + ')',
    '=SUM(E4:E' + (totRow - 1) + ')',
    '=SUM(F4:F' + (totRow - 1) + ')',
  ]);
  sumSh.getRange(1, 1, summaryRows.length, 6).setValues(summaryRows);
  sumSh.getRange(3, 1, 1, 6).setFontWeight('bold').setBackground('#1E293B').setFontColor('#FFFFFF');
  sumSh.getRange(totRow, 1, 1, 6).setFontWeight('bold').setBackground('#ECFDF5');
  sumSh.setFrozenRows(3);

  ensureSheetTab_(ss, TAB_AUDIT, ['Timestamp (IST)', 'Action', 'Payments Synced', 'Users Synced', 'Status'], '#334155');
  return 'OK';
}

function buildKeyRowIndex_(sheet, keyColIndex) {
  var map = {};
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return map;
  var vals = sheet.getRange(2, keyColIndex, lastRow - 1, 1).getValues();
  for (var i = 0; i < vals.length; i++) {
    var k = String(vals[i][0] || '').trim();
    if (k) map[k] = i + 2;
  }
  return map;
}

function upsertRows_(sheet, keyColIndex, rows) {
  if (!rows || !rows.length) return 0;
  var idxMap = buildKeyRowIndex_(sheet, keyColIndex);
  var toAppend = [];
  for (var i = 0; i < rows.length; i++) {
    var row = rows[i];
    var key = String(row[keyColIndex - 1] || '').trim();
    if (key && idxMap[key]) {
      sheet.getRange(idxMap[key], 1, 1, row.length).setValues([row]);
    } else {
      toAppend.push(row);
    }
  }
  if (toAppend.length) {
    var startRow = sheet.getLastRow() + 1;
    sheet.getRange(startRow, 1, toAppend.length, toAppend[0].length).setValues(toAppend);
  }
  return rows.length;
}

function paymentToRow_(p) {
  var ts = nowIst_();
  return [
    ts,
    String(p.id || ''),
    String(p.receipt_no || ''),
    String(p.created_at_ist || p.created_at || ''),
    String(p.verified_at_ist || p.verified_at || ''),
    String(p.student_name || ''),
    String(p.user_email || ''),
    String(p.plan_name || 'RailwayPrep Pass Pro (365 Days)'),
    Number(p.amount || 49),
    String(p.payment_method || 'upi_utr'),
    String(p.payee_account || 'railwayprep@pz (MD)'),
    String(p.utr_or_payment_id || ''),
    String(p.status || 'pending'),
    String(p.notes || ''),
    String(p.month_ym || ts.slice(0, 7)),
  ];
}

function profileToRow_(u) {
  return [
    String(u.id || ''),
    String(u.created_at_ist || u.created_at || ''),
    String(u.full_name || ''),
    String(u.email || ''),
    String(u.target_exam || ''),
    String(u.pass_pro_plan || 'free'),
    u.is_pass_pro ? 'TRUE' : 'FALSE',
    String(u.expires_at_ist || u.pass_pro_expires_at || ''),
    String(u.referral_code || ''),
    Number(u.referral_count || 0),
    nowIst_(),
  ];
}

function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({ ok: true, service: 'RailwayPrep Ledger Webhook', time_ist: nowIst_() })
  ).setMimeType(ContentService.MimeType.JSON);
}

function escHtml_(val) {
  return String(val || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function sendApprovedPaymentReceiptEmail_(p) {
  if (!ENABLE_RECEIPT_EMAILS) return { sent: false, reason: 'disabled' };
  var toEmail = String(p.user_email || '').trim();
  var payId = String(p.id || p.utr_or_payment_id || '').trim();
  if (!toEmail || toEmail.indexOf('@') === -1 || String(p.status || '') !== 'approved' || !payId) {
    return { sent: false, reason: 'ineligible' };
  }

  var props = PropertiesService.getScriptProperties();
  var propKey = 'emailed_pay_' + payId;
  if (props.getProperty(propKey)) {
    return { sent: false, reason: 'already_emailed' };
  }

  try {
    if (MailApp.getRemainingDailyQuota() <= 0) {
      return { sent: false, reason: 'quota_exhausted' };
    }
    var receiptNo = String(p.receipt_no || ('RP-' + payId.slice(0, 8).toUpperCase()));
    var studentName = String(p.student_name || toEmail.split('@')[0]);
    var amountInr = Number(p.amount || 49).toFixed(2);
    var utr = String(p.utr_or_payment_id || '-');
    var verifiedAt = String(p.verified_at_ist || nowIst_());

    var htmlBody =
      '<div style="font-family:system-ui,-apple-system,sans-serif;max-width:600px;margin:0 auto;background:#0f172a;color:#f8fafc;border-radius:16px;padding:28px;border:1px solid #334155">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #1e293b;padding-bottom:14px;margin-bottom:18px">' +
      '<h2 style="margin:0;color:#2dd4bf">RailwayPrep PRO</h2>' +
      '<span style="background:#065f46;color:#a7f3d0;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:bold">VIP ACTIVE • 365 DAYS</span>' +
      '</div>' +
      '<p style="font-size:15px;margin:0 0 12px">Namaste <b>' + escHtml_(studentName) + '</b>,</p>' +
      '<p style="font-size:14px;color:#cbd5e1;line-height:1.55;margin:0 0 18px">' +
      'Aapka <b>RailwayPrep Pass Pro (1 Year Ad-Free VIP)</b> payment verify ho gaya hai aur aapke account par sabhi <b>1,075+ CBT Mocks, NCERT Science Labs &amp; Bilingual Solved PDFs</b> unlock ho gaye hain!' +
      '</p>' +
      '<table style="width:100%;border-collapse:collapse;background:#020617;border-radius:12px;overflow:hidden;font-size:13px;margin-bottom:20px">' +
      '<tr><td style="padding:10px 14px;color:#94a3b8;border-bottom:1px solid #1e293b">Receipt No</td><td style="padding:10px 14px;font-family:monospace;font-weight:bold;color:#fbbf24;border-bottom:1px solid #1e293b">' + escHtml_(receiptNo) + '</td></tr>' +
      '<tr><td style="padding:10px 14px;color:#94a3b8;border-bottom:1px solid #1e293b">Amount Paid</td><td style="padding:10px 14px;font-weight:bold;color:#34d399;border-bottom:1px solid #1e293b">&#8377;' + escHtml_(amountInr) + ' INR</td></tr>' +
      '<tr><td style="padding:10px 14px;color:#94a3b8;border-bottom:1px solid #1e293b">UPI UTR / Ref</td><td style="padding:10px 14px;font-family:monospace;border-bottom:1px solid #1e293b">' + escHtml_(utr) + '</td></tr>' +
      '<tr><td style="padding:10px 14px;color:#94a3b8">Verified At (IST)</td><td style="padding:10px 14px">' + escHtml_(verifiedAt) + '</td></tr>' +
      '</table>' +
      '<div style="text-align:center;margin:22px 0 10px">' +
      '<a href="https://railwayprep.com/?utm_source=email_receipt#mock-tests" style="display:inline-block;background:#14b8a6;color:#020617;text-decoration:none;font-weight:900;padding:12px 24px;border-radius:10px;font-size:14px">Start Practicing Live Mocks &rarr;</a>' +
      '</div>' +
      '<p style="font-size:11px;color:#64748b;margin:18px 0 0;text-align:center">Official Support: support@railwayprep.com &bull; https://railwayprep.com</p>' +
      '</div>';

    MailApp.sendEmail({
      to: toEmail,
      subject: 'Pass Pro Activated! Official Receipt ' + receiptNo + ' - RailwayPrep PRO',
      htmlBody: htmlBody,
      name: 'RailwayPrep PRO',
    });

    props.setProperty(propKey, nowIst_());
    return { sent: true, to: toEmail };
  } catch (mailErr) {
    return { sent: false, error: String(mailErr && mailErr.message ? mailErr.message : mailErr) };
  }
}

function getOrCreateLabel_(name) {
  var label = GmailApp.getUserLabelByName(name);
  if (!label) label = GmailApp.createLabel(name);
  return label;
}

function scanBankEmailsAndAutoVerify() {
  if (!WEBHOOK_SECRET || String(WEBHOOK_SECRET).length < 8) {
    Logger.log('Skipped scanBankEmailsAndAutoVerify: Set WEBHOOK_SECRET (>=8 chars) matching Supabase GSHEETS_WEBHOOK_SECRET.');
    return { ok: false, reason: 'missing_secret' };
  }
  var label = getOrCreateLabel_(PROCESSED_GMAIL_LABEL);
  var threads = GmailApp.search(BANK_GMAIL_QUERY, 0, 20);
  var matched = 0;

  for (var i = 0; i < threads.length; i++) {
    var msgs = threads[i].getMessages();
    for (var j = 0; j < msgs.length; j++) {
      var body = (msgs[j].getSubject() || '') + ' ' + (msgs[j].getPlainBody() || '');
      var amtMatch = body.match(/(?:rs\.?|inr|₹)\s*([0-9]+(?:\.[0-9]{1,2})?)/i);
      var amount = amtMatch ? Number(amtMatch[1]) : 0;
      if (amount < 29 || amount > 500) continue;

      var utrMatches = body.match(/\b([0-9]{12})\b/g) || [];
      var seenUtrs = {};
      for (var k = 0; k < utrMatches.length; k++) {
        var utr = utrMatches[k];
        if (seenUtrs[utr]) continue;
        seenUtrs[utr] = true;

        try {
          var resp = UrlFetchApp.fetch(SUPABASE_NOTIFY_URL, {
            method: 'post',
            contentType: 'application/json',
            muteHttpExceptions: true,
            payload: JSON.stringify({
              mode: 'auto_verify_utr',
              secret: WEBHOOK_SECRET,
              utr: utr,
              amount: amount,
              email_subject: String(msgs[j].getSubject() || '').slice(0, 120),
            }),
          });
          var resObj = JSON.parse(resp.getContentText() || '{}');
          if (resObj.approved) matched++;
        } catch (err) {
          Logger.log('auto_verify_utr err: ' + err);
        }
      }
    }
    threads[i].addLabel(label);
  }
  return { ok: true, scanned_threads: threads.length, auto_approved: matched };
}

function setupAutoUtrTrigger() {
  var existing = ScriptApp.getProjectTriggers();
  for (var i = 0; i < existing.length; i++) {
    if (existing[i].getHandlerFunction() === 'scanBankEmailsAndAutoVerify') {
      ScriptApp.deleteTrigger(existing[i]);
    }
  }
  ScriptApp.newTrigger('scanBankEmailsAndAutoVerify').timeBased().everyMinutes(1).create();
  return 'TRIGGER_CREATED_1M';
}

function doPost(e) {
  try {
    var payload = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (WEBHOOK_SECRET && payload.secret !== WEBHOOK_SECRET) {
      return ContentService.createTextOutput(JSON.stringify({ ok: false, error: 'Unauthorized' })).setMimeType(
        ContentService.MimeType.JSON
      );
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var incomeSh = ensureSheetTab_(ss, TAB_INCOME, INCOME_HEADERS, '#065F46');
    var usersSh = ensureSheetTab_(ss, TAB_USERS, USERS_HEADERS, '#0F766E');
    if (!ss.getSheetByName(TAB_MONTHLY)) setupLedgerTabs();
    var auditSh = ensureSheetTab_(ss, TAB_AUDIT, ['Timestamp (IST)', 'Action', 'Payments Synced', 'Users Synced', 'Status'], '#334155');

    var paymentsCount = 0;
    var usersCount = 0;
    var emailResult = null;
    var action = String(payload.action || 'sync');

    if (payload.payment) {
      paymentsCount = upsertRows_(incomeSh, 2, [paymentToRow_(payload.payment)]);
      if (payload.send_receipt_email && String(payload.payment.status || '') === 'approved') {
        emailResult = sendApprovedPaymentReceiptEmail_(payload.payment);
      }
    }
    if (payload.payments && payload.payments.length) {
      var pRows = payload.payments.map(paymentToRow_);
      paymentsCount += upsertRows_(incomeSh, 2, pRows);
    }
    if (payload.profile) {
      usersCount = upsertRows_(usersSh, 1, [profileToRow_(payload.profile)]);
    }
    if (payload.profiles && payload.profiles.length) {
      var uRows = payload.profiles.map(profileToRow_);
      usersCount += upsertRows_(usersSh, 1, uRows);
    }

    auditSh.appendRow([nowIst_(), action, paymentsCount, usersCount, 'OK']);

    return ContentService.createTextOutput(
      JSON.stringify({
        ok: true,
        action: action,
        payments_synced: paymentsCount,
        users_synced: usersCount,
        email_receipt: emailResult,
      })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err && err.message ? err.message : err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}
