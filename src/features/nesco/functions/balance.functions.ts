/**
 * TanStack Start server functions for NESCO balance operations
 */

import { createServerFn } from '@tanstack/react-start'
import { customerNumberSchema } from '../schemas'
import type { BalanceInfo } from '../types'

/**
 * Server function: Fetch customer balance
 */
export const getBalanceFn = createServerFn({ method: 'POST' })
  .validator((data: unknown) => {
    return customerNumberSchema.parse(data)
  })
  .handler(async ({ data }): Promise<BalanceInfo> => {
    'use server'
    const { createNescoClient } = await import('../server/client.js')
    const client = createNescoClient()
    return await client.getBalance(data)
  })
