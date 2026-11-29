/**
 * Server function for customer info operations
 */

import { createServerFn } from '@tanstack/react-start'
import { customerNumberSchema } from '../schemas'
import type { CustomerInfo } from '../types'

export const getCustomerInfo = createServerFn({ method: 'POST' })
  .validator((data: unknown) => customerNumberSchema.parse(data))
  .handler(async ({ data }): Promise<CustomerInfo> => {
    'use server'
    const { createNescoClient } = await import('../server/client.js')
    const client = createNescoClient()
    return await client.getCustomerInfo(data)
  })
