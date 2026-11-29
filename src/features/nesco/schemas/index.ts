/**
 * Zod schemas for runtime validation of NESCO data
 * These ensure type safety at the boundary between external data and our app
 */

import { z } from 'zod'

/**
 * Customer number validation - typically 8-12 digits for NESCO
 */
export const customerNumberSchema = z
  .string()
  .min(6, 'Customer number must be at least 6 digits')
  .max(15, 'Customer number must be at most 15 characters')
  .regex(/^[0-9]+$/, 'Customer number must contain only digits')

/**
 * Raw NESCO API response schemas (for parsing portal responses)
 */
export const rawCustomerInfoSchema = z.object({
  name: z.string(),
  customerNumber: z.string(),
  meterNumber: z.string(),
  address: z.string(),
  electricityOffice: z.string(),
  feederName: z.string(),
  approvedLoadKw: z.coerce.number().nonnegative(),
  tariffCategory: z.string(),
  meterType: z.string(),
  installationDate: z.coerce.date().nullable(),
  minimumRechargeAmount: z.coerce.number().nonnegative(),
  contactInfo: z.string().nullable(),
})

export const rawBalanceSchema = z.object({
  currentBalance: z.coerce.number(),
  customerNumber: z.string(),
})

export const paymentChannelSchema = z.enum([
  'BKASH',
  'ROCKET',
  'NAGAD',
  'UPAY',
  'TAP',
  'DBBL',
  'Other',
])

export const rechargeStatusSchema = z.enum([
  'Success',
  'Pending',
  'Failed',
  'সফল',
])

export const rawRechargeRecordSchema = z.object({
  id: z.string(),
  token: z
    .string()
    .regex(/^\d{4}-\d{4}-\d{4}-\d{4}-\d{4}$/, 'Invalid token format'),
  amount: z.coerce.number().nonnegative(),
  powerCredit: z.coerce.number().nonnegative(),
  channel: paymentChannelSchema,
  date: z.coerce.date(),
  status: rechargeStatusSchema,
})

export const rawMonthlyConsumptionSchema = z.object({
  year: z.coerce.number().int().min(2000).max(2100),
  month: z.coerce.number().int().min(1).max(12),
  recharge: z.coerce.number().nonnegative(),
  discount: z.coerce.number(),
  usage: z.coerce.number().nonnegative(),
})

/**
 * Normalized/validated schemas for app usage
 */
export const customerInfoSchema = rawCustomerInfoSchema

export const balanceInfoSchema = z.object({
  currentBalance: z.number(),
  lastChecked: z.date(),
  customerNumber: z.string(),
})

export const checkingLogEntrySchema = z.object({
  id: z.string(),
  customerNumber: z.string(),
  balance: z.number(),
  timestamp: z.date(),
  delta: z.number().nullable(),
})

export const rechargeRecordSchema = rawRechargeRecordSchema

export const monthlyConsumptionSchema = z.object({
  year: z.number().int(),
  month: z.number().int().min(1).max(12),
  monthName: z.string(),
  recharge: z.number().nonnegative(),
  discount: z.number(),
  usage: z.number().nonnegative(),
  netSpend: z.number(),
})

/**
 * Type exports (inferred from schemas)
 */
export type CustomerNumber = z.infer<typeof customerNumberSchema>
export type RawCustomerInfo = z.infer<typeof rawCustomerInfoSchema>
export type RawBalance = z.infer<typeof rawBalanceSchema>
export type RawRechargeRecord = z.infer<typeof rawRechargeRecordSchema>
export type RawMonthlyConsumption = z.infer<typeof rawMonthlyConsumptionSchema>
export type PaymentChannel = z.infer<typeof paymentChannelSchema>
export type RechargeStatus = z.infer<typeof rechargeStatusSchema>
