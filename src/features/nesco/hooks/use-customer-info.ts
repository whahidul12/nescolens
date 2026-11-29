/**
 * TanStack Query hook for customer information
 * Calls the createServerFn server function directly (no raw fetch)
 */

import { queryOptions, useQuery } from '@tanstack/react-query'
import { getCustomerInfoFn } from '../functions/customer.functions'
import { nescoKeys } from './query-keys'

/**
 * Query options for customer info
 */
export function customerInfoQueryOptions(customerNumber: string) {
  return queryOptions({
    queryKey: nescoKeys.customerInfo(customerNumber),
    queryFn: () => getCustomerInfoFn({ data: customerNumber }),
    staleTime: 1000 * 60 * 30, // 30 minutes
    gcTime: 1000 * 60 * 60, // 1 hour
    retry: 2,
    enabled: !!customerNumber && customerNumber.length >= 6,
  })
}

/**
 * Hook to fetch and cache customer information
 */
export function useCustomerInfo(customerNumber: string) {
  return useQuery(customerInfoQueryOptions(customerNumber))
}
