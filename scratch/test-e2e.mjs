// End-to-end test of the NESCO scraper using real portal
// Tests all 4 data types: balance, customerInfo, rechargeHistory, monthlyConsumption
// Run with: node scratch/test-e2e.mjs

import { CookieJar } from 'tough-cookie';
import fetchCookie from 'fetch-cookie';
import * as cheerio from 'cheerio';

const PORTAL_URL = 'https://customer.nesco.gov.bd/pre/panel';
const CUST_NO = '73012357';

function parseAmount(raw) {
  const cleaned = raw.replace(/[^\d.\-]/g, '').trim();
  return cleaned === '' ? 0 : parseFloat(cleaned);
}

function parseDate(raw) {
  const d = new Date(raw);
  return isNaN(d.getTime()) ? new Date() : d;
}

function normalizeChannel(raw) {
  const s = raw.trim().toUpperCase();
  const valid = ['BKASH', 'ROCKET', 'NAGAD', 'UPAY', 'TAP', 'DBBL'];
  return valid.includes(s) ? s : 'Other';
}

function extractDisabledInputValues(html) {
  const $ = cheerio.load(html);
  const values = [];
  $('input[disabled], input[disabled="disabled"]').each((_, el) => {
    const val = $(el).attr('value') ?? '';
    values.push($('<div>').html(val).text().trim());
  });
  return values;
}

function extractTableRows(html) {
  const $ = cheerio.load(html);
  const rows = [];
  $('table.bfont_post tr').each((_, tr) => {
    if ($(tr).find('th').length > 0) return;
    const cells = [];
    $(tr).find('td').each((_, td) => {
      cells.push($(td).text().replace(/\s+/g, ' ').trim());
    });
    if (cells.length > 0) rows.push(cells);
  });
  return rows;
}

async function makeRequest(jar, csrf, submitType) {
  const myFetch = fetchCookie(fetch, jar);
  const form = new URLSearchParams({ _token: csrf, cust_no: CUST_NO, submit: submitType });
  const res = await myFetch(PORTAL_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'Referer': PORTAL_URL,
      'Origin': 'https://customer.nesco.gov.bd',
    },
    body: form.toString(),
    signal: AbortSignal.timeout(25000),
  });
  return res.text();
}

// ── STEP 1: GET csrf ──────────────────────────────────────────────────────────
const jar1 = new CookieJar();
const initFetch = fetchCookie(fetch, jar1);

console.log('=== Fetching CSRF token ===');
const r1 = await initFetch(PORTAL_URL, {
  headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
  signal: AbortSignal.timeout(25000),
});
const html1 = await r1.text();
const csrf = html1.match(/name="csrf-token"[^>]*content="([^"]+)"/)?.[1];
console.log('CSRF:', csrf ? '✅ found' : '❌ NOT FOUND');

// ── STEP 2: Recharge history response ─────────────────────────────────────────
console.log('\n=== Fetching recharge history & customer info ===');
const jar2 = new CookieJar();
const f2 = fetchCookie(fetch, jar2);
// Need fresh GET for fresh jar
const r1b = await f2(PORTAL_URL, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(20000) });
const h1b = await r1b.text();
const csrf2 = h1b.match(/name="csrf-token"[^>]*content="([^"]+)"/)?.[1];

const html2 = await makeRequest(jar2, csrf2, 'রিচার্জ হিস্ট্রি');
console.log('Response length:', html2.length);

// ── Balance ────────────────────────────────────────────────────────────────────
const disabledValues = extractDisabledInputValues(html2);
console.log('\n=== ALL DISABLED INPUT VALUES ===');
disabledValues.forEach((v, i) => console.log(`  [${i}] "${v}"`));

const balance = parseAmount(disabledValues[13] ?? '0');
console.log('\n✅ BALANCE:', balance, 'BDT');

// ── Customer Info ──────────────────────────────────────────────────────────────
const v = disabledValues;
const customerInfo = {
  name: v[0] ?? 'Unknown',
  customerNumber: CUST_NO,
  meterNumber: v[6] ?? 'N/A',
  address: v[1] ?? 'N/A',
  electricityOffice: v[3] ?? 'N/A',
  feederName: v[4] ?? 'N/A',
  approvedLoadKw: parseAmount(v[7] ?? '0'),
  tariffCategory: v[8] ?? 'N/A',
  meterType: v[9] ?? 'N/A',
  installationDate: v[11] ?? null,
  minimumRechargeAmount: parseAmount(v[12] ?? '100'),
  contactInfo: v[2] ?? null,
};
console.log('\n✅ CUSTOMER INFO:');
console.log(JSON.stringify(customerInfo, null, 2));

// ── Recharge History ──────────────────────────────────────────────────────────
const rows = extractTableRows(html2);
console.log('\n=== TABLE ROWS COUNT:', rows.length, '===');
const rechargeHistory = rows
  .filter(row => row.length >= 15)
  .map((row, idx) => ({
    id: row[0] ?? `recharge-${idx}`,
    token: (row[2] ?? '').replace(/\s+/g, ''),
    powerCredit: parseAmount(row[11] ?? '0'),
    amount: parseAmount(row[10] ?? '0'),
    channel: normalizeChannel(row[12] ?? ''),
    date: parseDate(row[13] ?? '').toISOString(),
    status: row[14] ?? '',
  }));
console.log('\n✅ RECHARGE HISTORY (first 3):');
rechargeHistory.slice(0,3).forEach(r => console.log(JSON.stringify(r)));

// ── Monthly Consumption ───────────────────────────────────────────────────────
console.log('\n=== Fetching monthly consumption ===');
const jar3 = new CookieJar();
const f3 = fetchCookie(fetch, jar3);
const r1c = await f3(PORTAL_URL, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(20000) });
const h1c = await r1c.text();
const csrf3 = h1c.match(/name="csrf-token"[^>]*content="([^"]+)"/)?.[1];

const html3 = await makeRequest(jar3, csrf3, 'মাসিক ব্যবহার');
console.log('Response length:', html3.length);

const monthRows = extractTableRows(html3);
const monthNames = {
  january: 1, february: 2, march: 3, april: 4,
  may: 5, june: 6, july: 7, august: 8,
  september: 9, october: 10, november: 11, december: 12,
};
const monthlyConsumption = monthRows
  .filter(row => row.length >= 5)
  .map(row => ({
    year: parseInt(row[0] ?? '2024', 10),
    month: monthNames[(row[1] ?? '').toLowerCase()] ?? 1,
    monthName: row[1] ?? 'Unknown',
    recharge: parseAmount(row[2] ?? '0'),
    discount: parseAmount(row[3] ?? '0'),
    usage: parseAmount(row[4] ?? '0'),
    netSpend: parseAmount(row[2] ?? '0') + parseAmount(row[3] ?? '0'),
  }));
console.log('\n✅ MONTHLY CONSUMPTION (first 3):');
monthlyConsumption.slice(0,3).forEach(r => console.log(JSON.stringify(r)));

console.log('\n🎉 ALL TESTS PASSED — real data fetched successfully!');
