/**
 * NESCO Prepaid Smart Meter Dashboard
 * Main dashboard page with comprehensive meter data visualization
 */

import { createFileRoute } from '@tanstack/react-router'
import { useState, useMemo } from 'react'
import { AppShell } from '#/shared/components/app-shell'
import { TopBar } from '#/shared/components/top-bar'
import { MeterInput } from '#/features/meters/components/meter-input'
import { BalanceCard } from '#/features/nesco/components/balance-card'
import { BalanceTrendChart } from '#/features/nesco/components/balance-trend-chart'
import { MonthlySpendChart } from '#/features/nesco/components/monthly-spend-chart'
import { RechargeHistoryTable } from '#/features/nesco/components/recharge-history-table'
import { RunRateIndicator } from '#/features/nesco/components/run-rate-indicator'
import { useMeterManager } from '#/features/meters/hooks/use-meter-manager'
import { useCheckingLog } from '#/features/meters/hooks/use-checking-log'
import { useBalance } from '#/features/nesco/hooks/use-balance'
import { useMonthlyConsumption } from '#/features/nesco/hooks/use-monthly-consumption'
import { useRechargeHistory } from '#/features/nesco/hooks/use-recharge-history'
import { useDerivedMetrics } from '#/features/nesco/hooks/use-derived-metrics'
import { useI18n } from '#/features/i18n/context/i18n-context'
import { Zap } from 'lucide-react'

export const Route = createFileRoute('/')({ component: Dashboard })

function Dashboard() {
  const { t } = useI18n()
  const { activeMeterNumber, setActiveMeter, settings } = useMeterManager()
  const { addCheckEntry, getCustomerLog } = useCheckingLog(activeMeterNumber)
  const [lookupNumber, setLookupNumber] = useState(activeMeterNumber ?? '')

  // Data hooks
  const balanceQuery = useBalance(lookupNumber)
  const consumptionQuery = useMonthlyConsumption(lookupNumber)
  const rechargeQuery = useRechargeHistory(lookupNumber)

  const checkingLog = lookupNumber ? getCustomerLog(lookupNumber) : []

  const derivedMetrics = useDerivedMetrics({
    balance: balanceQuery.data,
    consumption: consumptionQuery.data,
    checkingLog,
    lowBalanceThreshold: settings.lowBalanceThreshold,
  })

  const handleLookup = (customerNumber: string) => {
    setActiveMeter(customerNumber)
    setLookupNumber(customerNumber)
  }

  const handleBalanceRefresh = () => {
    if (lookupNumber && balanceQuery.data) {
      addCheckEntry(balanceQuery.data.currentBalance)
    }
  }

  // Filter consumption to last 2 months only
  const recentConsumption = useMemo(() => {
    if (!consumptionQuery.data) return undefined
    const sorted = [...consumptionQuery.data].sort((a, b) => {
      if (a.year !== b.year) return b.year - a.year
      return b.month - a.month
    })
    return sorted.slice(0, 2).reverse()
  }, [consumptionQuery.data])

  // Filter recharge history to current month only
  const currentMonthRecharges = useMemo(() => {
    if (!rechargeQuery.data) return undefined
    const now = new Date()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()
    return rechargeQuery.data.filter((r) => {
      const d = r.date
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear
    })
  }, [rechargeQuery.data])

  return (
    <AppShell
      topBar={<TopBar quickActions={<MeterInput onLookup={handleLookup} />} />}
    >
      {lookupNumber ? (
        <div className="space-y-5">
          {/* Balance & Days Remaining */}
          <div className="grid gap-4 md:grid-cols-2">
            <BalanceCard
              customerNumber={lookupNumber}
              onRefresh={handleBalanceRefresh}
            />
            {balanceQuery.data && (
              <RunRateIndicator
                dailyAverage={derivedMetrics.dailyAverageSpend}
                estimatedDaysRemaining={derivedMetrics.estimatedDaysRemaining}
                currentBalance={balanceQuery.data.currentBalance}
                lowBalanceThreshold={settings.lowBalanceThreshold}
                isLowBalance={derivedMetrics.isLowBalance}
              />
            )}
          </div>

          {/* Charts: Balance History & Monthly Consumption (last 2 months) */}
          <div className="grid gap-4 md:grid-cols-2">
            {checkingLog.length > 0 && (
              <div className="island-shell rounded-2xl p-4 md:p-5">
                <BalanceTrendChart data={checkingLog} />
              </div>
            )}
            {recentConsumption && recentConsumption.length > 0 && (
              <div className="island-shell rounded-2xl p-4 md:p-5">
                <MonthlySpendChart
                  data={recentConsumption}
                  monthlyAverage={derivedMetrics.monthlyAverage}
                />
              </div>
            )}
          </div>

          {/* Current Month Recharge History */}
          {currentMonthRecharges && currentMonthRecharges.length > 0 && (
            <div>
              <h2 className="stat-label mb-3 px-1">
                {t.recharge.title} — This Month
              </h2>
              <RechargeHistoryTable data={currentMonthRecharges} />
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-start min-h-[60vh] text-center">
          <div className="island-shell rounded-2xl p-8 md:p-12 w-full mx-auto">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 mx-auto mb-4">
              <Zap className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-xl font-bold mb-2">{t.nav.dashboard}</h2>
            <p className="text-sm text-muted-foreground">
              Enter a customer number above to get started
            </p>
          </div>
        </div>
      )}
    </AppShell>
  )
}
