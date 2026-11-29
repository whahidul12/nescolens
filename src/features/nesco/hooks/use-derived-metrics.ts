/**
 * Hook to calculate derived metrics from balance and consumption data
 */

import { useMemo } from 'react'
import type { BalanceInfo, MonthlyConsumption, CheckingLogEntry, DerivedMetrics } from '../types'

interface UseDerivedMetricsProps {
  balance: BalanceInfo | undefined
  consumption: MonthlyConsumption[] | undefined
  checkingLog: CheckingLogEntry[]
  lowBalanceThreshold: number
}

export function useDerivedMetrics({
  balance,
  consumption,
  checkingLog,
  lowBalanceThreshold,
}: UseDerivedMetricsProps): DerivedMetrics {
  return useMemo(() => {
    // Calculate daily average spend from checking log
    let dailyAverageSpend: number | null = null
    if (checkingLog.length >= 2) {
      const validDeltas = checkingLog
        .filter((entry) => entry.delta !== null && entry.delta < 0)
        .map((entry) => Math.abs(entry.delta!))
      
      if (validDeltas.length > 0) {
        const totalSpend = validDeltas.reduce((sum, delta) => sum + delta, 0)
        const timeSpan = checkingLog[0]!.timestamp.getTime() - checkingLog[checkingLog.length - 1]!.timestamp.getTime()
        const days = timeSpan / (1000 * 60 * 60 * 24)
        dailyAverageSpend = days > 0 ? totalSpend / days : null
      }
    }

    // Calculate estimated days remaining
    let estimatedDaysRemaining: number | null = null
    if (balance && dailyAverageSpend && dailyAverageSpend > 0) {
      estimatedDaysRemaining = Math.floor(balance.currentBalance / dailyAverageSpend)
    }

    // Check low balance status
    const isLowBalance = balance ? balance.currentBalance < lowBalanceThreshold : false

    // Calculate monthly metrics
    const totalRecharges = consumption?.reduce((sum, m) => sum + m.recharge, 0) ?? 0
    const totalSpent = consumption?.reduce((sum, m) => sum + m.netSpend, 0) ?? 0
    const monthlyAverage = consumption && consumption.length > 0 ? totalSpent / consumption.length : 0

    // Find peak month
    const peakMonth = consumption
      ? consumption.reduce((peak, month) => (month.netSpend > peak.netSpend ? month : peak), consumption[0]!)
      : null

    return {
      dailyAverageSpend,
      estimatedDaysRemaining,
      isLowBalance,
      totalRecharges,
      totalSpent,
      monthlyAverage,
      peakMonth: peakMonth ?? null,
    }
  }, [balance, consumption, checkingLog, lowBalanceThreshold])
}
