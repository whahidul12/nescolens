// Test script: verify real NESCO portal connectivity + data fetch
// Run with: node scratch/test-portal.mjs

const PORTAL_URL = 'https://customer.nesco.gov.bd/pre/panel';
const CUST_NO = '73012357';

console.log('=== Step 1: GET portal page ===');
let csrf = null;
let cookies = '';

try {
  const r1 = await fetch(PORTAL_URL, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    },
    signal: AbortSignal.timeout(25000),
    redirect: 'follow',
  });
  
  const html = await r1.text();
  console.log('GET status:', r1.status);
  console.log('HTML length:', html.length);
  
  // Extract cookies
  const setCookieHeaders = r1.headers.getSetCookie ? r1.headers.getSetCookie() : [];
  if (setCookieHeaders.length > 0) {
    cookies = setCookieHeaders.map(c => c.split(';')[0]).join('; ');
    console.log('Cookies set:', cookies.substring(0, 100));
  }

  // Extract CSRF token - try multiple patterns
  csrf = html.match(/name="csrf-token"[^>]*content="([^"]+)"/)?.[1]
      || html.match(/content="([^"]+)"[^>]*name="csrf-token"/)?.[1]
      || html.match(/<meta[^>]*csrf-token[^>]*content="([^"]+)"/)?.[1]
      || html.match(/name="_token"[^>]*value="([^"]+)"/)?.[1]
      || html.match(/value="([^"]+)"[^>]*name="_token"/)?.[1];
  
  console.log('CSRF token:', csrf || 'NOT FOUND');
  
  // Show first 2000 chars of HTML to understand structure
  console.log('\n--- HTML snippet (first 2000 chars) ---');
  console.log(html.substring(0, 2000));
  
  if (!csrf) {
    console.log('\n--- Searching for token patterns in HTML ---');
    const tokenMatches = html.match(/token/gi);
    console.log('Token occurrences:', tokenMatches?.length ?? 0);
    
    // Show meta tags
    const metaTags = html.match(/<meta[^>]+>/gi) || [];
    console.log('All meta tags:', metaTags.join('\n'));
    
    // Show hidden inputs
    const hiddenInputs = html.match(/<input[^>]*hidden[^>]*>/gi) || [];
    console.log('Hidden inputs:', hiddenInputs.join('\n'));
  }
  
} catch (e) {
  console.error('GET FAILED:', e.message);
  process.exit(1);
}

if (!csrf) {
  console.error('\nCannot proceed without CSRF token');
  process.exit(1);
}

console.log('\n=== Step 2: POST with recharge history submit ===');
try {
  const form = new URLSearchParams({
    _token: csrf,
    cust_no: CUST_NO,
    submit: 'রিচার্জ হিস্ট্রি',
  });
  
  const headers = {
    'Content-Type': 'application/x-www-form-urlencoded',
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Referer': PORTAL_URL,
    'Origin': 'https://customer.nesco.gov.bd',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  };
  if (cookies) headers['Cookie'] = cookies;
  
  const r2 = await fetch(PORTAL_URL, {
    method: 'POST',
    headers,
    body: form.toString(),
    signal: AbortSignal.timeout(25000),
    redirect: 'follow',
  });
  
  const html2 = await r2.text();
  console.log('POST status:', r2.status);
  console.log('Response length:', html2.length);
  
  // Check for error messages
  const errorMatch = html2.match(/class="[^"]*alert[^"]*"[^>]*>([^<]+)</i)
                  || html2.match(/class="error[^"]*"[^>]*>([^<]+)</i);
  if (errorMatch) console.log('Error in response:', errorMatch[1]);
  
  // Look for labels (customer info)
  const labels = html2.match(/<label[^>]*>([^<]+)<\/label>/gi) || [];
  console.log('\nLabels found:', labels.length);
  labels.slice(0, 15).forEach((l, i) => console.log(`  [${i}] ${l}`));
  
  // Look for input values
  const inputs = html2.match(/<input[^>]*value="([^"]*)"[^>]*>/gi) || [];
  console.log('\nInputs with values:', inputs.length);
  inputs.slice(0, 15).forEach((inp, i) => console.log(`  [${i}] ${inp}`));
  
  // Look for tables
  const tables = html2.match(/<table[^>]*>/gi) || [];
  console.log('\nTables found:', tables.length);
  tables.forEach((t, i) => console.log(`  [${i}] ${t}`));
  
  // Show table with class bfont_post
  const bfontMatch = html2.match(/<table[^>]*bfont_post[^>]*>[\s\S]*?<\/table>/i);
  if (bfontMatch) {
    console.log('\nbfont_post table (first 2000 chars):');
    console.log(bfontMatch[0].substring(0, 2000));
  } else {
    console.log('\nNo bfont_post table found');
    // Show all table content
    const anyTable = html2.match(/<table[\s\S]*?<\/table>/i);
    if (anyTable) {
      console.log('\nFirst table found (first 2000 chars):');
      console.log(anyTable[0].substring(0, 2000));
    }
    // Show full HTML snippet
    console.log('\n--- Full response (first 3000 chars) ---');
    console.log(html2.substring(0, 3000));
  }
  
} catch (e) {
  console.error('POST FAILED:', e.message);
}
