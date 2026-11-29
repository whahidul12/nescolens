// Deep inspection of the portal response HTML structure
// Run with: node scratch/test-portal2.mjs

import { CookieJar } from 'tough-cookie';
import fetchCookie from 'fetch-cookie';

const PORTAL_URL = 'https://customer.nesco.gov.bd/pre/panel';
const CUST_NO = '73012357';

// Use cookie jar like our real client does
const jar = new CookieJar();
const myFetch = fetchCookie(fetch, jar);

// Step 1: GET
const r1 = await myFetch(PORTAL_URL, {
  headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
  signal: AbortSignal.timeout(25000),
});
const html1 = await r1.text();
const csrf = html1.match(/name="csrf-token"[^>]*content="([^"]+)"/)?.[1];
console.log('GET status:', r1.status, '| CSRF:', csrf ? csrf.substring(0,20)+'...' : 'NOT FOUND');

// Step 2: POST - recharge history
const form = new URLSearchParams({ _token: csrf, cust_no: CUST_NO, submit: 'রিচার্জ হিস্ট্রি' });
const r2 = await myFetch(PORTAL_URL, {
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
const html2 = await r2.text();
console.log('POST status:', r2.status, '| Response length:', html2.length);

// Extract ALL input values (not buttons/submit)
const allInputs = [];
let inputRegex = /<input([^>]*)>/gi;
let m;
while ((m = inputRegex.exec(html2)) !== null) {
  const attrs = m[1];
  const typeM = attrs.match(/type=['"]([^'"]+)['"]/i);
  const type = typeM ? typeM[1] : 'text';
  if (type === 'submit' || type === 'button' || type === 'hidden') continue; // skip non-data inputs
  const valM = attrs.match(/value=['"]([^'"]*)['"]/i);
  const val = valM ? valM[1] : '';
  if (val.trim() !== '') {
    allInputs.push({ type, val: val.trim() });
  }
}
console.log('\n=== DATA INPUTS (non-button, non-hidden, non-empty) ===');
allInputs.forEach((inp, i) => console.log(`  [${i}] ${inp.val}`));

// Extract the balance line (look for balance-related text)
const balancePatterns = [
  /বর্তমান ব্যালেন্স[^:]*:\s*([0-9.,]+)/i,
  /balance[^:]*:\s*([0-9.,]+)/i,
  /টাকা.*?([0-9.,]+)/i,
];
console.log('\n=== BALANCE SEARCH ===');
for (const p of balancePatterns) {
  const bm = html2.match(p);
  if (bm) console.log('Found:', bm[0]);
}
// Search for 'BDT' or 'Tk' or 'টাকা' near numbers
const tkMatches = html2.match(/(?:BDT|Tk\.?|টাকা)\s*([0-9,. ]+)/gi) || [];
console.log('Currency patterns:', tkMatches.slice(0,5));

// Look for balance in disabled inputs
const disabledInputs = [];
let diRegex = /<input[^>]*disabled[^>]*>/gi;
while ((m = diRegex.exec(html2)) !== null) {
  const valM = m[0].match(/value=['"]([^'"]*)['"]/i);
  if (valM && valM[1].trim()) disabledInputs.push(valM[1].trim());
}
console.log('\n=== ALL DISABLED INPUTS ===');
disabledInputs.forEach((v, i) => console.log(`  [${i}] "${v}"`));

// Extract the table header + first 3 data rows
const tableMatch = html2.match(/<table[^>]*bfont_post[^>]*>([\s\S]*?)<\/table>/i);
if (tableMatch) {
  const tableHtml = tableMatch[0];
  
  // Headers
  const headers = [];
  let thRegex = /<th[^>]*>([\s\S]*?)<\/th>/gi;
  while ((m = thRegex.exec(tableHtml)) !== null) {
    headers.push(m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim());
  }
  console.log('\n=== TABLE HEADERS ===');
  headers.forEach((h, i) => console.log(`  [${i}] "${h}"`));
  
  // Rows
  const rows = [];
  let trRegex = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
  let rowCount = 0;
  while ((m = trRegex.exec(tableHtml)) !== null) {
    const rowHtml = m[1];
    if (rowHtml.includes('<th')) continue; // skip header rows
    const cells = [];
    let tdRegex = /<td[^>]*>([\s\S]*?)<\/td>/gi;
    let tdM;
    while ((tdM = tdRegex.exec(rowHtml)) !== null) {
      cells.push(tdM[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim());
    }
    if (cells.length > 0) {
      rows.push(cells);
      rowCount++;
    }
    if (rowCount >= 5) break; // just first 5 rows
  }
  
  console.log('\n=== TABLE ROWS (first 5) ===');
  rows.forEach((row, i) => {
    console.log(`\nRow ${i}:`);
    row.forEach((cell, j) => console.log(`  [${j}] "${cell}"`));
  });
} else {
  console.log('\nNo bfont_post table found in POST response');
}

// Also check balance section by looking for specific text patterns
console.log('\n=== SEARCHING FOR BALANCE SECTION ===');
// Find text around "ব্যালেন্স" or "balance"
const balIdx = html2.toLowerCase().indexOf('balance');
if (balIdx !== -1) {
  console.log('Balance context:', html2.substring(Math.max(0,balIdx-200), balIdx+500));
}
const bangBalIdx = html2.indexOf('ব্যালেন্স');
if (bangBalIdx !== -1) {
  console.log('Bengali balance context:', html2.substring(Math.max(0,bangBalIdx-200), bangBalIdx+500));
}
