/**
 * Centralized TanStack Query key factory
 * Provides type-safe, structured query keys for all NESCO queries
 */

export const nescoKeys = {
  all: ['nesco'] as const,

  balance: (customerNumber: string) =>
    [...nescoKeys.all, 'balance', customerNumber] as const,

  customerInfo: (customerNumber: string) =>
    [...nescoKeys.all, 'customer-info', customerNumber] as const,

  rechargeHistory: (customerNumber: string) =>
    [...nescoKeys.all, 'recharge-history', customerNumber] as const,

  monthlyConsumption: (customerNumber: string) =>
    [...nescoKeys.all, 'monthly-consumption', customerNumber] as const,
}
