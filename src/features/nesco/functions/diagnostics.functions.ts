/**
 * DIAGNOSTIC SERVER FUNCTION
 * Runs comprehensive tests to diagnose NESCO portal connection issues
 */

import { createServerFn } from '@tanstack/react-start'
import { CookieJar } from 'tough-cookie'
import fetchCookie from 'fetch-cookie'

const PORTAL_URL = 'https://customer.nesco.gov.bd/pre/panel'
const PORTAL_HOME = 'https://customer.nesco.gov.bd/'

interface TestResult {
  test: string
  success: boolean
  status?: number
  error?: string
  details?: Record<string, unknown>
  responseHeaders?: Record<string, string>
  responseBody?: string
}

export interface DiagnosticResults {
  summary: {
    totalTests: number
    passed: number
    failed: number
    executionTimeMs: number
    timestamp: string
  }
  analysis: string[]
  results: TestResult[]
  recommendation: string
}

export const runDiagnosticsFn = createServerFn({ method: 'GET' }).handler(
  async (): Promise<DiagnosticResults> => {
    'use server'

    const results: TestResult[] = []
    const startTime = Date.now()

    console.log('🔍 Starting NESCO diagnostics...')

    // Test 1: Get server's public IP address
    try {
      const ipResponse = await fetch('https://api.ipify.org?format=json', {
        signal: AbortSignal.timeout(10000),
      })
      const ipData = (await ipResponse.json()) as { ip: string }
      results.push({
        test: 'Server IP Detection',
        success: true,
        details: {
          serverIp: ipData.ip,
          note: 'This is the IP address NESCO sees',
        },
      })
      console.log('✅ Server IP:', ipData.ip)
    } catch (error) {
      results.push({
        test: 'Server IP Detection',
        success: false,
        error: error instanceof Error ? error.message : String(error),
      })
    }

    // Test 2: Basic homepage fetch
    try {
      const response = await fetch(PORTAL_HOME, {
        signal: AbortSignal.timeout(15000),
      })

      const headers: Record<string, string> = {}
      response.headers.forEach((value, key) => {
        headers[key] = value
      })

      results.push({
        test: 'Basic Homepage Fetch',
        success: response.ok,
        status: response.status,
        responseHeaders: headers,
        details: {
          statusText: response.statusText,
        },
      })
      console.log('✅ Homepage:', response.status)
    } catch (error) {
      results.push({
        test: 'Basic Homepage Fetch',
        success: false,
        error: error instanceof Error ? error.message : String(error),
      })
    }

    // Test 3: Panel page fetch (basic)
    try {
      const response = await fetch(PORTAL_URL, {
        signal: AbortSignal.timeout(15000),
      })

      const headers: Record<string, string> = {}
      response.headers.forEach((value, key) => {
        headers[key] = value
      })

      let bodyPreview = ''
      try {
        const text = await response.text()
        bodyPreview = text.substring(0, 500)
      } catch {
        bodyPreview = 'Could not read body'
      }

      results.push({
        test: 'Panel Page Fetch (Basic)',
        success: response.ok,
        status: response.status,
        responseHeaders: headers,
        responseBody: bodyPreview,
        details: {
          statusText: response.statusText,
        },
      })
      console.log('✅ Panel (basic):', response.status)
    } catch (error) {
      results.push({
        test: 'Panel Page Fetch (Basic)',
        success: false,
        error: error instanceof Error ? error.message : String(error),
      })
    }

    // Test 4: Panel page with browser headers
    try {
      const response = await fetch(PORTAL_URL, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0',
          Accept: 'text/html,application/xhtml+xml',
          'Accept-Language': 'bn-BD,bn;q=0.9,en;q=0.8',
          Referer: PORTAL_HOME,
        },
        signal: AbortSignal.timeout(15000),
      })

      results.push({
        test: 'Panel Page Fetch (Browser Headers)',
        success: response.ok,
        status: response.status,
      })
      console.log('✅ Panel (headers):', response.status)
    } catch (error) {
      results.push({
        test: 'Panel Page Fetch (Browser Headers)',
        success: false,
        error: error instanceof Error ? error.message : String(error),
      })
    }

    // Test 5: Sequential fetch with cookies
    try {
      const jar = new CookieJar()
      const fetchWithCookies = fetchCookie(fetch, jar) as typeof fetch

      const homeResponse = await fetchWithCookies(PORTAL_HOME, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        signal: AbortSignal.timeout(15000),
      })

      await new Promise((resolve) => setTimeout(resolve, 1000))

      const panelResponse = await fetchWithCookies(PORTAL_URL, {
        headers: { 'User-Agent': 'Mozilla/5.0', Referer: PORTAL_HOME },
        signal: AbortSignal.timeout(15000),
      })

      const cookies = await jar.getCookies(PORTAL_URL)

      results.push({
        test: 'Sequential Fetch with Cookies',
        success: panelResponse.ok,
        status: panelResponse.status,
        details: {
          homeStatus: homeResponse.status,
          panelStatus: panelResponse.status,
          cookiesSet: cookies.length,
        },
      })
      console.log('✅ Sequential:', panelResponse.status)
    } catch (error) {
      results.push({
        test: 'Sequential Fetch with Cookies',
        success: false,
        error: error instanceof Error ? error.message : String(error),
      })
    }

    // Test 6: DNS resolution
    try {
      const dnsResponse = await fetch(
        'https://dns.google/resolve?name=customer.nesco.gov.bd&type=A',
        { signal: AbortSignal.timeout(10000) },
      )
      const dnsData = (await dnsResponse.json()) as {
        Answer?: Array<{ data: string }>
        Status: number
      }

      results.push({
        test: 'DNS Resolution',
        success: dnsResponse.ok,
        details: {
          resolved: dnsData.Answer?.map((a) => a.data) ?? [],
        },
      })
      console.log('✅ DNS resolved')
    } catch (error) {
      results.push({
        test: 'DNS Resolution',
        success: false,
        error: error instanceof Error ? error.message : String(error),
      })
    }

    // Test 7: Cloudflare detection
    try {
      const response = await fetch(PORTAL_URL, {
        signal: AbortSignal.timeout(15000),
      })
      const text = await response.text()
      const hasCloudflare =
        text.includes('cloudflare') ||
        response.headers.get('cf-ray') !== null

      results.push({
        test: 'Cloudflare Detection',
        success: true,
        details: {
          hasCloudflare,
          cfRay: response.headers.get('cf-ray'),
        },
      })
      console.log('✅ Cloudflare:', hasCloudflare ? 'Yes' : 'No')
    } catch (error) {
      results.push({
        test: 'Cloudflare Detection',
        success: false,
        error: error instanceof Error ? error.message : String(error),
      })
    }

    // Analysis
    const endTime = Date.now()
    const summary = {
      totalTests: results.length,
      passed: results.filter((r) => r.success).length,
      failed: results.filter((r) => !r.success).length,
      executionTimeMs: endTime - startTime,
      timestamp: new Date().toISOString(),
    }

    const analysis: string[] = []
    const homeTest = results.find((r) => r.test === 'Basic Homepage Fetch')
    const panelTest = results.find((r) => r.test === 'Panel Page Fetch (Basic)')

    if (homeTest?.success && !panelTest?.success) {
      analysis.push(
        '⚠️ Homepage works but panel blocked → Path-specific blocking',
      )
    }

    if (panelTest?.status === 403) {
      analysis.push('🚫 403 Forbidden → IP/geographic blocking')
    }

    if (results.some((r) => r.details?.hasCloudflare)) {
      analysis.push('☁️ Cloudflare detected → Bot protection possible')
    }

    if (results.every((r) => !r.success || r.status === 403)) {
      analysis.push('🌍 All blocked → Need Bangladesh hosting')
    }

    console.log('🏁 Done:', summary)

    return {
      summary,
      analysis,
      results,
      recommendation:
        analysis.length > 0
          ? 'Site is blocking this server. Use Bangladesh hosting or proxy.'
          : 'No obvious blocking. Check logs for details.',
    }
  },
)
