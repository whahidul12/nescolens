/**
 * Server-only NESCO Portal Client
 *
 * Scrapes https://customer.nesco.gov.bd/pre/panel — the same portal used by
 * the official NESCO customer app. No REST API exists; every request follows
 * this two-step flow:
 *
 *   1. GET /pre/panel   → extract CSRF token from <meta name="csrf-token">
 *   2. POST /pre/panel  → form-data: { _token, cust_no, submit }
 *
 * Two "submit" values select the data set:
 *   - "রিচার্জ হিস্ট্রি"   → customer info panel + recharge history table
 *   - "মাসিক ব্যবহার"     → monthly consumption table
 *
 * HTML structure verified against real portal response for customer 73012357.
 *
 * Customer info is in <input disabled> elements (0-based index):
 *   [0] name, [1] address, [2] mobile, [3] office, [4] feeder,
 *   [5] consumerNo, [6] meterNo, [7] approvedLoad, [8] tariff,
 *   [9] meterType, [10] status, [11] installDate, [12] minRecharge,
 *   [13] balance
 *
 * Recharge table columns (0-based, class="bfont_post"):
 *   [0]=serial, [1]=seqNo(empty), [2]=token, [3]=meterRent,
 *   [4]=demandCharge, [5]=pfcCharge, [6]=vat, [7]=paidArrears,
 *   [8]=discount, [9]=power(BDT), [10]=rechargeAmt, [11]=powerKwh,
 *   [12]=channel, [13]=date, [14]=status
 *
 * Monthly consumption table columns:
 *   [0]=year, [1]=month, [2]=recharge, [3]=discount, [4]=usage
 *
 * Ported and verified from https://github.com/mdminhazulhaque/python-nesco (MIT)
 *
 * IMPORTANT: This module must NEVER be imported in client/browser code.
 */

import { CookieJar } from 'tough-cookie'
import fetchCookie from 'fetch-cookie'
import * as cheerio from 'cheerio'
import type { AnyNode } from 'domhandler'
import type {
  BalanceInfo,
  CustomerInfo,
  MonthlyConsumption,
  RechargeRecord,
} from '../types'
import {
  InvalidCustomerError,
  NetworkTimeoutError,
  ParseError,
  UpstreamPortalError,
} from '../types'

// ─── Constants ────────────────────────────────────────────────────────────────

const PORTAL_URL = 'https://customer.nesco.gov.bd/pre/panel'
const REQUEST_TIMEOUT_MS = 30_000

// Bengali submit-type strings — must match exactly what the portal expects
const SUBMIT_RECHARGE_HISTORY = 'রিচার্জ হিস্ট্রি'
const SUBMIT_MONTHLY_CONSUMPTION = 'মাসিক ব্যবহার'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function timeout(ms: number): AbortSignal {
  return AbortSignal.timeout(ms)
}

function parseAmount(raw: string): number {
  // Strip non-numeric chars except dot and minus, then parse
  const cleaned = raw.replace(/[^\d.\-]/g, '').trim()
  return cleaned === '' ? 0 : parseFloat(cleaned)
}

function parseDate(raw: string): Date {
  // Portal dates come as "28-NOV-2026 7:02 PM"
  const d = new Date(raw)
  return isNaN(d.getTime()) ? new Date() : d
}

function normalizeStatus(raw: string): 'Success' | 'Pending' | 'Failed' | 'সফল' {
  const s = raw.trim()
  if (s === 'Success' || s === 'সফল' || s === 'Pending' || s === 'Failed') {
    return s as 'Success' | 'Pending' | 'Failed' | 'সফল'
  }
  return 'Pending'
}

function normalizeChannel(raw: string): RechargeRecord['channel'] {
  const s = raw.trim().toUpperCase()
  const valid = ['BKASH', 'ROCKET', 'NAGAD', 'UPAY', 'TAP', 'DBBL'] as const
  return (valid as readonly string[]).includes(s)
    ? (s as RechargeRecord['channel'])
    : 'Other'
}

// ─── NescoClient ──────────────────────────────────────────────────────────────

export class NescoClient {
  private fetch: typeof fetch

  constructor() {
    const jar = new CookieJar()
    this.fetch = fetchCookie(fetch, jar) as typeof fetch
  }

  // ── Core request flow ──────────────────────────────────────────────────

  /**
   * Step 1: GET the portal page → returns fresh CSRF token.
   * The cookie jar automatically stores the XSRF-TOKEN cookie.
   */
  private async getCsrfToken(): Promise<string> {
    console.log('[NescoClient] 🌐 Fetching CSRF token from:', PORTAL_URL)
    
    const res = await this.fetch(PORTAL_URL, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        Accept:
          'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
      },
      signal: timeout(REQUEST_TIMEOUT_MS),
      redirect: 'follow',
    })

    console.log('[NescoClient] 📡 Response status:', res.status, res.statusText)
    console.log('[NescoClient] 📋 Response headers:', Object.fromEntries(res.headers))

    if (!res.ok) {
      // Log more details about the error
      let errorBody = ''
      try {
        errorBody = await res.text()
        console.error('[NescoClient] ❌ Error response body:', errorBody.substring(0, 500))
      } catch {
        console.error('[NescoClient] ❌ Could not read error body')
      }
      
      throw new UpstreamPortalError(
        `GET ${PORTAL_URL} returned HTTP ${res.status}: ${res.statusText}`,
      )
    }

    const html = await res.text()
    console.log('[NescoClient] 📄 Response length:', html.length, 'bytes')
    
    const csrf =
      html.match(/name="csrf-token"[^>]*content="([^"]+)"/)?.[1] ??
      html.match(/content="([^"]+)"[^>]*name="csrf-token"/)?.[1]

    if (!csrf) {
      console.error('[NescoClient] ❌ CSRF token not found. HTML preview:', html.substring(0, 500))
      throw new ParseError(
        'Could not find CSRF token in portal page. The portal HTML may have changed.',
      )
    }

    console.log('[NescoClient] ✅ CSRF token extracted successfully')
    return csrf
  }

  /**
   * Step 2: POST the portal page with a customer number and submit type.
   * Returns the full HTML response (141 KB for recharge history).
   */
  private async postPortal(
    csrfToken: string,
    customerNumber: string,
    submitType: string,
  ): Promise<string> {
    const form = new URLSearchParams({
      _token: csrfToken,
      cust_no: customerNumber.trim(),
      submit: submitType,
    })

    const res = await this.fetch(PORTAL_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        Referer: PORTAL_URL,
        Origin: 'https://customer.nesco.gov.bd',
        Accept:
          'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
      },
      body: form.toString(),
      signal: timeout(REQUEST_TIMEOUT_MS),
      redirect: 'follow',
    })

    if (!res.ok) {
      throw new UpstreamPortalError(
        `POST ${PORTAL_URL} returned HTTP ${res.status}`,
      )
    }

    return res.text()
  }

  /**
   * Full two-step flow: GET csrf → POST with submit type.
   */
  private async makeRequest(
    customerNumber: string,
    submitType: string,
  ): Promise<string> {
    const csrf = await this.getCsrfToken()
    return this.postPortal(csrf, customerNumber, submitType)
  }

  // ── HTML parsers ───────────────────────────────────────────────────────

  /**
   * Extract all disabled input values in document order.
   *
   * Verified index mapping (0-based) for recharge-history response:
   *   [0]  Customer name
   *   [1]  Father/Husband name (often empty)
   *   [2]  Address
   *   [3]  Mobile
   *   [4]  Electric office
   *   [5]  Feeder name
   *   [6]  Consumer number
   *   [7]  Meter number
   *   [8]  Approved load (kW)
   *   [9]  Tariff category
   *   [10] Meter type
   *   [11] Meter status
   *   [12] Installation date
   *   [13] Minimum recharge amount
   *   [14] Current balance (BDT)
   */
  private extractDisabledInputValues(html: string): string[] {
    const $ = cheerio.load(html)
    const values: string[] = []
    $('input[disabled], input[disabled="disabled"]').each((_: number, el: AnyNode) => {
      const val = $(el).attr('value') ?? ''
      // Decode HTML entities (e.g. &amp; → &)
      values.push($('<div>').html(val).text().trim())
    })
    return values
  }

  /**
   * Extract all <tr> data rows from the .bfont_post table.
   * Skips header rows (those containing <th>).
   * Returns each row as an array of trimmed cell text.
   */
  private extractTableRows(html: string): string[][] {
    const $ = cheerio.load(html)
    const rows: string[][] = []

    $('table.bfont_post tr').each((_: number, tr: AnyNode) => {
      // Skip header rows
      if ($(tr).find('th').length > 0) return

      const cells: string[] = []
      $(tr).find('td').each((_: number, td: AnyNode) => {
        // Strip nested tags, collapse whitespace
        cells.push($(td).text().replace(/\s+/g, ' ').trim())
      })

      if (cells.length > 0) {
        rows.push(cells)
      }
    })

    return rows
  }

  /**
   * Check if the POST response contains an "invalid customer" error.
   * The portal returns HTTP 200 even for invalid customers — we detect
   * the error by looking for characteristic error messages in the HTML.
   */
  private checkForError(html: string, customerNumber: string): void {
    // The portal shows an alert/error div when customer not found
    if (
      html.includes('No data found') ||
      html.includes('কোনো তথ্য পাওয়া যায়নি') ||
      html.includes('Invalid customer') ||
      // If the response is suspiciously small (< 50KB), customer wasn't found
      (html.length < 50_000 && !html.includes('bfont_post'))
    ) {
      throw new InvalidCustomerError(customerNumber)
    }
  }

  // ── Public API ─────────────────────────────────────────────────────────

  /**
   * Fetch current balance.
   * Balance is in disabled input [14] in the recharge-history response.
   * Index layout: [0]=name, [1]=fatherName(empty), [2]=address, [3]=mobile,
   * [4]=office, [5]=feeder, [6]=consumerNo, [7]=meterNo, [8]=load,
   * [9]=tariff, [10]=meterType, [11]=status, [12]=installDate, [13]=minRecharge,
   * [14]=balance
   */
  async getBalance(customerNumber: string): Promise<BalanceInfo> {
    try {
      const html = await this.makeRequest(customerNumber, SUBMIT_RECHARGE_HISTORY)
      this.checkForError(html, customerNumber)

      const values = this.extractDisabledInputValues(html)

      // Index 14 = current balance (verified against real portal response)
      const rawBalance = values[14] ?? '0'
      const currentBalance = parseAmount(rawBalance)

      return {
        currentBalance,
        lastChecked: new Date(),
        customerNumber,
      }
    } catch (error) {
      this.rethrow(error, 'Failed to fetch balance')
    }
  }

  /**
   * Fetch customer and meter information.
   *
   * Disabled input index mapping (verified against real portal response):
   *   [0]=name, [1]=fatherName(empty), [2]=address, [3]=mobile, [4]=office,
   *   [5]=feederName, [6]=consumerNo, [7]=meterNo, [8]=approvedLoad,
   *   [9]=tariff, [10]=meterType, [11]=meterStatus, [12]=installDate,
   *   [13]=minRecharge, [14]=balance
   */
  async getCustomerInfo(customerNumber: string): Promise<CustomerInfo> {
    try {
      const html = await this.makeRequest(customerNumber, SUBMIT_RECHARGE_HISTORY)
      this.checkForError(html, customerNumber)

      const v = this.extractDisabledInputValues(html)

      if (v.length < 14) {
        throw new ParseError(
          `Expected at least 14 disabled input values, got ${v.length}. Portal HTML may have changed.`,
        )
      }

      const installDateRaw = v[12] ?? ''
      const installDate = installDateRaw
        ? parseDate(installDateRaw)
        : null

      return {
        name: v[0] ?? 'Unknown',
        customerNumber,
        meterNumber: v[7] ?? 'N/A',
        address: v[2] ?? 'N/A',
        electricityOffice: v[4] ?? 'N/A',
        feederName: v[5] ?? 'N/A',
        approvedLoadKw: parseAmount(v[8] ?? '0'),
        tariffCategory: v[9] ?? 'N/A',
        meterType: v[10] ?? 'N/A',
        installationDate: installDate,
        minimumRechargeAmount: parseAmount(v[13] ?? '100'),
        contactInfo: v[3] ?? null,
      }
    } catch (error) {
      this.rethrow(error, 'Failed to fetch customer info')
    }
  }

  /**
   * Fetch recharge history.
   *
   * Row columns (0-based, verified against real portal response):
   *   [0]=serial, [1]=seqNo(empty), [2]=token,
   *   [3]=meterRent, [4]=demandCharge, [5]=pfcCharge,
   *   [6]=vat, [7]=paidArrears, [8]=discount,
   *   [9]=powerBDT, [10]=rechargeAmt, [11]=powerKwh,
   *   [12]=channel, [13]=date, [14]=status
   */
  async getRechargeHistory(customerNumber: string): Promise<RechargeRecord[]> {
    try {
      const html = await this.makeRequest(customerNumber, SUBMIT_RECHARGE_HISTORY)
      this.checkForError(html, customerNumber)

      const rows = this.extractTableRows(html)

      return rows
        .filter((row) => row.length >= 15)
        .map((row, idx) => ({
          id: row[0] ?? `recharge-${idx}`,
          token: (row[2] ?? '0000-0000-0000-0000-0000').replace(/\s+/g, ''),
          powerCredit: parseAmount(row[11] ?? '0'),  // kWh
          amount: parseAmount(row[10] ?? '0'),        // BDT recharge amount
          channel: normalizeChannel(row[12] ?? ''),
          date: parseDate(row[13] ?? ''),
          status: normalizeStatus(row[14] ?? ''),
        }))
    } catch (error) {
      this.rethrow(error, 'Failed to fetch recharge history')
    }
  }

  /**
   * Fetch monthly consumption.
   *
   * Row columns (0-based):
   *   [0]=year, [1]=month, [2]=recharge, [3]=discount, [4]=usage
   */
  async getMonthlyConsumption(
    customerNumber: string,
  ): Promise<MonthlyConsumption[]> {
    try {
      const html = await this.makeRequest(customerNumber, SUBMIT_MONTHLY_CONSUMPTION)
      this.checkForError(html, customerNumber)

      const rows = this.extractTableRows(html)

      const monthNames: Record<string, number> = {
        january: 1, february: 2, march: 3, april: 4,
        may: 5, june: 6, july: 7, august: 8,
        september: 9, october: 10, november: 11, december: 12,
        // Bengali month names (Gregorian calendar used by portal)
        জানুয়ারি: 1, ফেব্রুয়ারি: 2, মার্চ: 3, এপ্রিল: 4,
        মে: 5, জুন: 6, জুলাই: 7, আগস্ট: 8,
        সেপ্টেম্বর: 9, অক্টোবর: 10, নভেম্বর: 11, ডিসেম্বর: 12,
      }

      return rows
        .filter((row) => row.length >= 5)
        .map((row) => {
          const monthName = row[1] ?? 'Unknown'
          const monthNum =
            monthNames[monthName.toLowerCase()] ??
            monthNames[monthName] ??
            1
          const year = parseInt(row[0] ?? '2024', 10)
          const recharge = parseAmount(row[2] ?? '0')
          const discount = parseAmount(row[3] ?? '0')
          const usage = parseAmount(row[4] ?? '0')
          const netSpend = recharge + discount // discount is typically negative

          return {
            year,
            month: monthNum,
            monthName,
            recharge,
            discount,
            usage,
            netSpend,
          }
        })
    } catch (error) {
      this.rethrow(error, 'Failed to fetch monthly consumption')
    }
  }

  // ── Error re-throw helper ────────────────────────────────────────────────

  private rethrow(error: unknown, context: string): never {
    if (
      error instanceof InvalidCustomerError ||
      error instanceof UpstreamPortalError ||
      error instanceof ParseError
    ) {
      throw error
    }
    if (error instanceof Error && error.name === 'TimeoutError') {
      throw new NetworkTimeoutError(REQUEST_TIMEOUT_MS)
    }
    throw new UpstreamPortalError(context, error)
  }
}

/**
 * Factory: creates a fresh NescoClient per-request (each has its own cookie jar).
 */
export function createNescoClient(): NescoClient {
  return new NescoClient()
}
