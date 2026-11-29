/**
 * Server-only implementation for consumption operations
 */

import { createNescoClient } from '../server/client'
import type { MonthlyConsumption } from '../types'

export async function getMonthlyConsumptionServer(
  customerNumber: string,
): Promise<MonthlyConsumption[]> {
  const client = createNescoClient()
  return await client.getMonthlyConsumption(customerNumber)
}
