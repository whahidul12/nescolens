/**
 * TanStack Start server functions for NESCO customer operations
 */

import { createServerFn } from '@tanstack/react-start'
import { customerNumberSchema } from '../schemas'
import type { CustomerInfo } from '../types'

/**
 * Server function: Fetch customer information
 */
export const getCustomerInfoFn = createServerFn({ method: 'POST' })
  .validator((data: unknown) => {
    return customerNumberSchema.parse(data)
  })
  .handler(async ({ data }): Promise<CustomerInfo> => {
    'use server'
    const { createNescoClient } = await import('../server/client.js')
    const client = createNescoClient()
    return await client.getCustomerInfo(data)
  })
