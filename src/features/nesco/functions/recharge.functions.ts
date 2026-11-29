/**
 * TanStack Start server functions for NESCO recharge operations
 */

import { createServerFn } from '@tanstack/react-start'
import { customerNumberSchema } from '../schemas'
import type { RechargeRecord } from '../types'

/**
 * Server function: Fetch recharge history
 */
export const getRechargeHistoryFn = createServerFn({ method: 'POST' })
  .validator((data: unknown) => {
    return customerNumberSchema.parse(data)
  })
  .handler(async ({ data }): Promise<RechargeRecord[]> => {
    'use server'
    const { createNescoClient } = await import('../server/client.js')
    const client = createNescoClient()
    return await client.getRechargeHistory(data)
  })
