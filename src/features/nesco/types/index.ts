/**
 * Core NESCO domain types - strict TypeScript interfaces
 * All types are derived from Zod schemas for runtime safety
 */

export interface CustomerInfo {
  name: string
  customerNumber: string
  meterNumber: string
  address: string
  electricityOffice: string
  feederName: string
  approvedLoadKw: number
  tariffCategory: string
  meterType: string
  installationDate: Date | null
  minimumRechargeAmount: number
  contactInfo: string | null
}

export interface BalanceInfo {
  currentBalance: number
  lastChecked: Date
  customerNumber: string
}

export interface CheckingLogEntry {
  id: string
  customerNumber: string
  balance: number
  timestamp: Date
  delta: number | null // difference from previous check
}

export interface RechargeRecord {
  id: string
  token: string // 20-digit meter token (formatted as XXXX-XXXX-XXXX-XXXX-XXXX)
  amount: number
  powerCredit: number // actual power credit after fees
  channel: PaymentChannel
  date: Date
  status: RechargeStatus
}

export type PaymentChannel =
  'BKASH' | 'ROCKET' | 'NAGAD' | 'UPAY' | 'TAP' | 'DBBL' | 'Other'
export type RechargeStatus = 'Success' | 'Pending' | 'Failed' | 'সফল'

export interface MonthlyConsumption {
  year: number
  month: number // 1-12
  monthName: string // e.g., "January" or "জানুয়ারি"
  recharge: number
  discount: number
  usage: number
  netSpend: number // recharge + discount - remaining
}

export interface DerivedMetrics {
  dailyAverageSpend: number | null // ৳/day
  estimatedDaysRemaining: number | null
  isLowBalance: boolean
  totalRecharges: number
  totalSpent: number
  monthlyAverage: number
  peakMonth: MonthlyConsumption | null
}

/**
 * Error types for structured error handling
 */
export class NescoError extends Error {
  constructor(
    message: string,
    public code: string,
    public originalError?: unknown,
  ) {
    super(message)
    this.name = 'NescoError'
  }
}

export class InvalidCustomerError extends NescoError {
  constructor(customerNumber: string) {
    super(`Invalid or not found: ${customerNumber}`, 'INVALID_CUSTOMER')
    this.name = 'InvalidCustomerError'
  }
}

export class UpstreamPortalError extends NescoError {
  constructor(message: string, originalError?: unknown) {
    super(message, 'UPSTREAM_ERROR', originalError)
    this.name = 'UpstreamPortalError'
  }
}

export class ParseError extends NescoError {
  constructor(message: string, originalError?: unknown) {
    super(message, 'PARSE_ERROR', originalError)
    this.name = 'ParseError'
  }
}

export class NetworkTimeoutError extends NescoError {
  constructor(timeoutMs: number) {
    super(`Request timed out after ${timeoutMs}ms`, 'NETWORK_TIMEOUT')
    this.name = 'NetworkTimeoutError'
  }
}
