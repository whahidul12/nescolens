/**
 * Zod schemas for meter management
 */

import { z } from 'zod'
import { customerNumberSchema } from '../../nesco/schemas'

export const savedMeterSchema = z.object({
  id: z.string(),
  customerNumber: customerNumberSchema,
  nickname: z
    .string()
    .min(1, 'Nickname is required')
    .max(50, 'Nickname too long'),
  isPinned: z.boolean(),
  addedAt: z.coerce.date(),
})

export const meterSettingsSchema = z.object({
  lowBalanceThreshold: z.coerce.number().min(0).max(10000),
  autoRefreshInterval: z.coerce.number().nullable(),
})

export const meterManagerStateSchema = z.object({
  savedMeters: z.array(savedMeterSchema),
  activeMeterNumber: customerNumberSchema.nullable(),
  settings: meterSettingsSchema,
})

export const checkingLogEntrySchema = z.object({
  id: z.string(),
  customerNumber: z.string(),
  balance: z.coerce.number(),
  timestamp: z.coerce.date(),
  delta: z.coerce.number().nullable(),
})

export const checkingLogSchema = z.array(checkingLogEntrySchema)

export type SavedMeterInput = z.infer<typeof savedMeterSchema>
export type MeterSettingsInput = z.infer<typeof meterSettingsSchema>
export type MeterManagerStateInput = z.infer<typeof meterManagerStateSchema>
export type CheckingLogEntryInput = z.infer<typeof checkingLogEntrySchema>
