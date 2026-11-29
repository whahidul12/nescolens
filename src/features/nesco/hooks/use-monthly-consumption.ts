/**
 * TanStack Query hook for monthly consumption data
 * Calls the createServerFn server function directly (no raw fetch)
 */

import { queryOptions, useQuery } from '@tanstack/react-query'
import { getMonthlyConsumptionFn } from '../functions/consumption.functions'
import { nescoKeys } from './query-keys'

/**
 * Query options for monthly consumption
 */
export function monthlyConsumptionQueryOptions(customerNumber: string) {
  return queryOptions({
    queryKey: nescoKeys.monthlyConsumption(customerNumber),
    queryFn: () => getMonthlyConsumptionFn({ data: customerNumber }),
    staleTime: 1000 * 60 * 10, // 10 minutes
    gcTime: 1000 * 60 * 30, // 30 minutes
    retry: 2,
    enabled: !!customerNumber && customerNumber.length >= 6,
  })
}

/**
 * Hook to fetch and cache monthly consumption data
 */
export function useMonthlyConsumption(customerNumber: string) {
  return useQuery(monthlyConsumptionQueryOptions(customerNumber))
}
