/**
 * Server-only implementation for recharge operations
 */

import { createNescoClient } from '../server/client'
import type { RechargeRecord } from '../types'

export async function getRechargeHistoryServer(
  customerNumber: string,
): Promise<RechargeRecord[]> {
  const client = createNescoClient()
  return await client.getRechargeHistory(customerNumber)
}
