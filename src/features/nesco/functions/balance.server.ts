/**
 * Server-only implementation for balance operations
 */

import { createNescoClient } from '../server/client'
import type { BalanceInfo } from '../types'

export async function getBalanceServer(
  customerNumber: string,
): Promise<BalanceInfo> {
  const client = createNescoClient()
  return await client.getBalance(customerNumber)
}
