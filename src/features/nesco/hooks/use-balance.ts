/**
 * TanStack Query hook for balance data
 * Calls the createServerFn server function directly (no raw fetch)
 */

import { queryOptions, useQuery } from '@tanstack/react-query'
import { getBalanceFn } from '../functions/balance.functions'
import { nescoKeys } from './query-keys'

/**
 * Query options for balance fetch
 */
export function balanceQueryOptions(customerNumber: string) {
  return queryOptions({
    queryKey: nescoKeys.balance(customerNumber),
    queryFn: () => getBalanceFn({ data: customerNumber }),
    staleTime: 1000 * 60 * 2, // 2 minutes
    gcTime: 1000 * 60 * 10, // 10 minutes
    retry: 2,
    enabled: !!customerNumber && customerNumber.length >= 6,
  })
}

/**
 * Hook to fetch and cache customer balance
 */
export function useBalance(customerNumber: string) {
  return useQuery(balanceQueryOptions(customerNumber))
}
