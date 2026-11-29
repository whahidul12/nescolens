/**
 * Server-only implementation for customer operations
 */

import { createNescoClient } from '../server/client'
import type { CustomerInfo } from '../types'

export async function getCustomerInfoServer(
  customerNumber: string,
): Promise<CustomerInfo> {
  const client = createNescoClient()
  return await client.getCustomerInfo(customerNumber)
}
