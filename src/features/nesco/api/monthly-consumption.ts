/**
 * Server function for monthly consumption operations
 */

import { createServerFn } from '@tanstack/react-start'
import { customerNumberSchema } from '../schemas'
import type { MonthlyConsumption } from '../types'

export const getMonthlyConsumption = createServerFn({ method: 'POST' })
  .validator((data: unknown) => customerNumberSchema.parse(data))
  .handler(async ({ data }): Promise<MonthlyConsumption[]> => {
    'use server'
    const { createNescoClient } = await import('../server/client.js')
    const client = createNescoClient()
    return await client.getMonthlyConsumption(data)
  })
