# NescoLens Deployment Diagnostics

## Problem
The app works perfectly on `localhost` but returns **HTTP 403 Forbidden** when deployed to Vercel.

## Diagnostic Tool

A comprehensive diagnostic endpoint has been created to identify the root cause.

### How to Use

1. **Deploy to Vercel** (or any hosting platform)
   ```bash
   pnpm run build
   # Deploy via Vercel dashboard or CLI
   ```

2. **Visit the diagnostic endpoint**
   ```
   https://your-app.vercel.app/api/test-nesco-diagnostics
   ```

3. **Check the results**
   The endpoint will return a JSON response with:
   - Server IP address (what NESCO sees)
   - Multiple connection test results
   - DNS resolution check
   - Cloudflare detection
   - Analysis and recommendations

### What It Tests

| Test | Purpose |
|------|---------|
| **Server IP Detection** | Shows which IP address Vercel uses to connect to NESCO |
| **Basic Homepage Fetch** | Tests if NESCO homepage is accessible |
| **Panel Page Fetch (Basic)** | Tests the actual endpoint that's failing |
| **Panel Page Fetch (Browser Headers)** | Tests with realistic browser headers |
| **Sequential Fetch with Cookies** | Simulates real user behavior with cookie handling |
| **DNS Resolution** | Checks if domain resolves correctly |
| **Cloudflare Detection** | Checks if Cloudflare WAF is protecting the site |

### Interpreting Results

#### Scenario 1: Homepage works, panel page returns 403
```json
{
  "analysis": [
    "⚠️ Homepage works but panel page blocked → Likely path-specific blocking"
  ]
}
```
**Diagnosis:** NESCO blocks the `/pre/panel` endpoint for non-Bangladesh IPs.

**Solution:** Need Bangladesh-based hosting or proxy.

---

#### Scenario 2: All requests return 403
```json
{
  "analysis": [
    "🌍 All requests blocked → Strong IP/location-based restriction"
  ]
}
```
**Diagnosis:** NESCO blocks all requests from your hosting provider's IP range.

**Solution:** Deploy to Bangladesh-based infrastructure.

---

#### Scenario 3: Cloudflare detected
```json
{
  "analysis": [
    "☁️ Cloudflare detected → May have bot protection enabled"
  ]
}
```
**Diagnosis:** Cloudflare's bot protection is blocking automated requests.

**Solution:** Use browser-based requests (client-side) or Cloudflare bypass techniques.

---

### Enhanced Logging

The `NescoClient` now includes detailed console logging:

```typescript
[NescoClient] 🌐 Fetching CSRF token from: https://customer.nesco.gov.bd/pre/panel
[NescoClient] 📡 Response status: 403 Forbidden
[NescoClient] 📋 Response headers: {...}
[NescoClient] ❌ Error response body: ...
```

Check **Vercel Runtime Logs** to see these messages:
1. Go to Vercel Dashboard
2. Select your project
3. Click "Functions" → "Runtime Logs"
4. Trigger a request to your app
5. View the detailed logs

---

## Solutions (Based on Diagnosis)

### Option 1: Bangladesh-Based Hosting
- **HostNestle** (hostnestlebd.com) - ৳500-1000/year
- **ExonHost** (exonhost.com) - ৳600-1200/year
- **DigitalOcean Bangalore** - $4/month (closest datacenter)

### Option 2: Alternative Free Hosting
Try these platforms (different IP ranges than Vercel):
- **Railway.app** - $5/month free credit
- **Fly.io** - Free tier, Singapore region available
- **Render.com** - Free tier

### Option 3: Client-Side Requests
Move NESCO API calls to the browser (user's IP):
- ✅ Works from Bangladesh IPs
- ❌ CORS issues
- ❌ Exposes logic

### Option 4: Bangladesh Proxy
Deploy a small proxy server in Bangladesh:
```
Vercel → Your BD VPS → NESCO
```

---

## Next Steps

1. ✅ Run the diagnostic endpoint
2. ✅ Check Vercel Runtime Logs
3. ✅ Share results to identify exact issue
4. ✅ Choose appropriate solution based on diagnosis

---

## Technical Details

The diagnostic endpoint tests:
- Network connectivity
- DNS resolution
- HTTP response codes and headers
- Cookie handling
- Bot protection detection
- Geographic restrictions

All tests include proper error handling and timeout protection.
