/**
 * TanStack Start server functions for NESCO consumption operations
 */

import { createServerFn } from '@tanstack/react-start'
import { customerNumberSchema } from '../schemas'
import type { MonthlyConsumption } from '../types'

/**
 * Server function: Fetch monthly consumption data
 */
export const getMonthlyConsumptionFn = createServerFn({ method: 'POST' })
  .validator((data: unknown) => {
    return customerNumberSchema.parse(data)
  })
  .handler(async ({ data }): Promise<MonthlyConsumption[]> => {
    'use server'
    const { createNescoClient } = await import('../server/client.js')
    const client = createNescoClient()
    return await client.getMonthlyConsumption(data)
  })
