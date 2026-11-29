/**
 * Server function for balance operations
 * This file uses createServerFn and can be imported by client code
 */

import { createServerFn } from '@tanstack/react-start'
import { customerNumberSchema } from '../schemas'
import type { BalanceInfo } from '../types'

export const getBalance = createServerFn({ method: 'POST' })
  .validator((data: unknown) => customerNumberSchema.parse(data))
  .handler(async ({ data }): Promise<BalanceInfo> => {
    'use server'
    // Dynamic import ensures server-only code stays on server
    const { createNescoClient } = await import('../server/client.js')
    const client = createNescoClient()
    return await client.getBalance(data)
  })
