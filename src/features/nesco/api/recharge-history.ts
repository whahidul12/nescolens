/**
 * Server function for recharge history operations
 */

import { createServerFn } from '@tanstack/react-start'
import { customerNumberSchema } from '../schemas'
import type { RechargeRecord } from '../types'

export const getRechargeHistory = createServerFn({ method: 'POST' })
  .validator((data: unknown) => customerNumberSchema.parse(data))
  .handler(async ({ data }): Promise<RechargeRecord[]> => {
    'use server'
    const { createNescoClient } = await import('../server/client.js')
    const client = createNescoClient()
    return await client.getRechargeHistory(data)
  })
