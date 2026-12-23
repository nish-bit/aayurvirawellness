/**
 * Aayurvira Wellness — Google Apps Script enquiry backend
 * ----------------------------------------------------
 * Receives the website's forms (POST, JSON body), validates them and
 * appends ONE row per submission (existing rows are never overwritten).
 *
 * 1) Page enquiry form            -> sheet "Enquiries"
 *      Full Name | Mobile Number | Complete Address | Submission Date
 * 2) NeuroVira order pop-up        -> sheet "Order Enquiries"   (formType: "order")
 *      Submission Date & Time | Customer Name | Mobile Number | Complete Address |
 *      Product Name | Enquiry Status | Consent
 *    Product Name and Enquiry Status are fixed here on the server, never taken from the browser.
 *    The forms collect name + mobile only (since 2026-12-23): Complete Address and Consent
 *    are left blank for new rows. The columns are kept so older rows stay intact.
 *
 * SETUP: see README.md → "Google Sheets setup" and "Apps Script deployment".
 */

/* ===================== CONFIGURATION ===================== */
// EITHER open this script from the spreadsheet (Extensions -> Apps Script) and leave the
// placeholder below as it is (the script then uses that spreadsheet),
// OR paste the long ID from your sheet URL: https://docs.google.com/spreadsheets/d/<THIS_PART>/edit
// The ID stays on Google's servers; it is never sent to the website.
const SPREADSHEET_ID = 'PASTE_YOUR_SPREADSHEET_ID_HERE';
const SHEET_NAME = 'Enquiries';
const TIMEZONE = 'Asia/Kolkata';

const MIN_FILL_MS = 3000;          // forms submitted faster than this are treated as bots
const DUPLICATE_WINDOW_S = 600;    // identical name + mobile within 10 min is ignored
const PER_MOBILE_MAX = 3;          // max enquiries per mobile number…
const PER_MOBILE_WINDOW_S = 600;   // …within this many seconds (10 min)
const GLOBAL_MAX_PER_MIN = 30;     // overall safety cap on submissions per minute

const HEADERS = ['Full Name', 'Mobile Number', 'Complete Address', 'Submission Date'];

// NeuroVira "Order करें" pop-up
const ORDER_SHEET_NAME = 'Order Enquiries';
const ORDER_HEADERS = ['Submission Date & Time', 'Customer Name', 'Mobile Number', 'Complete Address',
                       'Product Name', 'Enquiry Status', 'Consent'];
const ORDER_PRODUCT = 'NeuroVira Syrup + Powder';
const ORDER_STATUS = 'New Enquiry';

/* ===================== WEB APP ENDPOINTS ===================== */

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) return json_({ success: false, message: 'Empty request.' });
    if (e.postData.contents.length > 3000) return json_({ success: false, message: 'Request too large.' });

    let data;
    try {
      data = JSON.parse(e.postData.contents);
    } catch (err) {
      return json_({ success: false, message: 'Invalid request format.' });
    }

    // --- Spam checks: honeypot must be empty; form must not be filled impossibly fast ---
    if (data.website) return json_({ success: false, message: 'Submission could not be processed.' });
    if (typeof data.elapsedMs === 'number' && data.elapsedMs < MIN_FILL_MS) {
      return json_({ success: false, message: 'Please take a moment to review your details and try again.' });
    }

    // --- Validate & normalise ---
    const isOrder = data.formType === 'order';
    const v = validate_(data);
    if (!v.ok) return json_({ success: false, message: v.message });
    const d = v.data;

    // --- Duplicate + flood protection ---
    const cache = CacheService.getScriptCache();
    const dupKey = 'dup_' + Utilities.base64EncodeWebSafe(
      Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,
        ((isOrder ? 'order|' : '') + d.name + '|' + d.mobile).toLowerCase()));
    if (cache.get(dupKey)) return json_({ success: true, duplicate: true }); // already saved; don't add a second row
    const mobileKey = 'mob_' + d.mobile;
    const perMobile = Number(cache.get(mobileKey) || 0);
    if (perMobile >= PER_MOBILE_MAX) return json_({ success: false, message: 'Too many enquiries from this number. Please try again later.' });
    const minuteKey = 'min_' + Math.floor(Date.now() / 60000);
    const perMinute = Number(cache.get(minuteKey) || 0);
    if (perMinute >= GLOBAL_MAX_PER_MIN) return json_({ success: false, message: 'Server busy. Please try again in a minute.' });

    // --- Write with a lock so simultaneous submissions don't collide ---
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(15000)) return json_({ success: false, message: 'Server busy. Please try again in a moment.' });
    try {
      const stamp = Utilities.formatDate(new Date(), TIMEZONE, 'yyyy-MM-dd HH:mm:ss');
      if (isOrder) {
        getSheet_(ORDER_SHEET_NAME, ORDER_HEADERS).appendRow([
          stamp,
          safe_(d.name),
          "'" + d.mobile,          // keep as text (no number formatting, keeps it 10 digits)
          safe_(d.address),
          ORDER_PRODUCT,
          ORDER_STATUS,
          '',                      // Consent: no longer asked on the form
        ]);
      } else {
        getSheet_(SHEET_NAME, HEADERS).appendRow([
          safe_(d.name),
          "'" + d.mobile,          // keep as text (no number formatting, keeps it 10 digits)
          safe_(d.address),
          stamp,
        ]);
      }
      SpreadsheetApp.flush();
    } finally {
      lock.releaseLock();
    }

    cache.put(dupKey, '1', DUPLICATE_WINDOW_S);
    cache.put(mobileKey, String(perMobile + 1), PER_MOBILE_WINDOW_S);
    cache.put(minuteKey, String(perMinute + 1), 120);

    return json_({ success: true });
  } catch (err) {
    console.error(err);
    return json_({ success: false, message: 'Server error. Please try again.' });
  }
}

// Simple health check: open the Web App URL in a browser to confirm it is deployed.
function doGet() {
  return json_({ success: true, service: 'Aayurvira Wellness enquiries', version: 3, status: 'ok' });
}

/* ===================== HELPERS ===================== */

function validate_(d) {
  const str = (x, max) => String(x == null ? '' : x).replace(/\s+/g, ' ').trim().slice(0, max);
  const name = str(d.name, 80);
  let mobile = String(d.mobile == null ? '' : d.mobile).replace(/\D/g, '');
  if (mobile.length === 12 && mobile.indexOf('91') === 0) mobile = mobile.slice(2);
  if (mobile.length === 11 && mobile.charAt(0) === '0') mobile = mobile.slice(1);
  const address = str(d.address, 300);

  if (name.length < 2 || !/^[\p{L}\p{M} .'-]+$/u.test(name)) return { ok: false, message: 'Please enter your full name.' };
  if (!/^[6-9]\d{9}$/.test(mobile)) return { ok: false, message: 'Please enter a valid 10-digit Indian mobile number.' };

  return { ok: true, data: { name, mobile, address } };
}

function getSheet_(name, headers) {
  name = name || SHEET_NAME;
  headers = headers || HEADERS;
  const configured = SPREADSHEET_ID && SPREADSHEET_ID.indexOf('PASTE_') !== 0;
  const ss = configured ? SpreadsheetApp.openById(SPREADSHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('No spreadsheet: open this script from the sheet (Extensions -> Apps Script) or set SPREADSHEET_ID.');
  let sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#0f4d2a').setFontColor('#ffffff');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Prevent spreadsheet formula injection (values starting with = + - @)
function safe_(value) {
  const s = String(value);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* ===================== MANUAL UTILITIES ===================== */

// Run once from the editor (Run ▸ setupSheet) to create the sheet + headers and grant permissions.
function setupSheet() {
  const sheet = getSheet_(SHEET_NAME, HEADERS);
  const orders = getSheet_(ORDER_SHEET_NAME, ORDER_HEADERS);
  Logger.log('Sheets ready: ' + sheet.getName() + ', ' + orders.getName() + ' in ' + sheet.getParent().getName());
}

// Run from the editor to simulate a submission without the website (writes a TEST row you can delete).
function testSubmission() {
  const fakeEvent = {
    postData: {
      contents: JSON.stringify({
        name: 'Test Customer', mobile: '9876543210', address: 'Test house, Test street, Test City, Delhi 110001',
        website: '', elapsedMs: 10000,
      }),
    },
  };
  Logger.log(doPost(fakeEvent).getContent());
}

// Run from the editor to simulate a NeuroVira order enquiry (writes a TEST row in "Order Enquiries" you can delete).
function testOrderSubmission() {
  const fakeEvent = {
    postData: {
      contents: JSON.stringify({
        formType: 'order', consent: true,
        name: 'Test Customer', mobile: '9876543211', address: 'Test house, Test street, Test City, Delhi 110001',
        website: '', elapsedMs: 10000,
      }),
    },
  };
  Logger.log(doPost(fakeEvent).getContent());
}
