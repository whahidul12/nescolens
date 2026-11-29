/**
 * TanStack Query hook for recharge history
 * Calls the createServerFn server function directly (no raw fetch)
 */

import { queryOptions, useQuery } from '@tanstack/react-query'
import { getRechargeHistoryFn } from '../functions/recharge.functions'
import { nescoKeys } from './query-keys'

/**
 * Query options for recharge history
 */
export function rechargeHistoryQueryOptions(customerNumber: string) {
  return queryOptions({
    queryKey: nescoKeys.rechargeHistory(customerNumber),
    queryFn: () => getRechargeHistoryFn({ data: customerNumber }),
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 15, // 15 minutes
    retry: 2,
    enabled: !!customerNumber && customerNumber.length >= 6,
  })
}

/**
 * Hook to fetch and cache recharge history
 */
export function useRechargeHistory(customerNumber: string) {
  return useQuery(rechargeHistoryQueryOptions(customerNumber))
}
