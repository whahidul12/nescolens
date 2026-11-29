/**
 * Monthly Consumption Page
 * Detailed monthly usage, recharge, and spend data with charts
 */

import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { AppShell } from '#/shared/components/app-shell'
import { TopBar } from '#/shared/components/top-bar'
import { MeterInput } from '#/features/meters/components/meter-input'
import { MonthlySpendChart } from '#/features/nesco/components/monthly-spend-chart'
import { BalanceTrendChart } from '#/features/nesco/components/balance-trend-chart'
import { PaymentChannelChart } from '#/features/nesco/components/payment-channel-chart'
import { useMeterManager } from '#/features/meters/hooks/use-meter-manager'
import { useMonthlyConsumption } from '#/features/nesco/hooks/use-monthly-consumption'
import { useRechargeHistory } from '#/features/nesco/hooks/use-recharge-history'
import { useCheckingLog } from '#/features/meters/hooks/use-checking-log'
import { useDerivedMetrics } from '#/features/nesco/hooks/use-derived-metrics'
import { useI18n } from '#/features/i18n/context/i18n-context'
import { Wallet, TrendingUp, Crown } from 'lucide-react'

export const Route = createFileRoute('/consumption')({ component: ConsumptionPage })

function ConsumptionPage() {
  const { t, formatCurrency } = useI18n()
  const { activeMeterNumber, setActiveMeter, settings } = useMeterManager()
  const [lookupNumber, setLookupNumber] = useState(activeMeterNumber ?? '')

  const { data, isLoading, isError } = useMonthlyConsumption(lookupNumber)
  const rechargeQuery = useRechargeHistory(lookupNumber)
  const { getCustomerLog } = useCheckingLog(activeMeterNumber)
  const checkingLog = lookupNumber ? getCustomerLog(lookupNumber) : []

  const derivedMetrics = useDerivedMetrics({
    balance: undefined,
    consumption: data,
    checkingLog,
    lowBalanceThreshold: settings.lowBalanceThreshold,
  })

  const handleLookup = (customerNumber: string) => {
    setActiveMeter(customerNumber)
    setLookupNumber(customerNumber)
  }

  return (
    <AppShell topBar={<TopBar quickActions={<MeterInput onLookup={handleLookup} />} />}>
      <div className="space-y-5">
        <h1 className="text-xl font-bold md:text-2xl">{t.consumption.title}</h1>

        {/* Summary Stat Cards */}
        {data && data.length > 0 && (
          <div className="grid gap-3 grid-cols-1 sm:grid-cols-3">
            <div className="island-shell rounded-2xl p-4 md:p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
                  <Wallet className="size-4 text-primary" />
                </div>
                <span className="stat-label">{t.consumption.totalSpent}</span>
              </div>
              <p className="stat-value tabular-nums">{formatCurrency(derivedMetrics.totalSpent)}</p>
            </div>

            <div className="island-shell rounded-2xl p-4 md:p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-tertiary/10">
                  <TrendingUp className="size-4 text-accent-tertiary" />
                </div>
                <span className="stat-label">{t.consumption.monthlyAverage}</span>
              </div>
              <p className="stat-value tabular-nums">{formatCurrency(derivedMetrics.monthlyAverage)}</p>
            </div>

            <div className="island-shell rounded-2xl p-4 md:p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-secondary/10">
                  <Crown className="size-4 text-accent-secondary" />
                </div>
                <span className="stat-label">{t.consumption.peakMonth}</span>
              </div>
              <p className="stat-value">
                {derivedMetrics.peakMonth ? derivedMetrics.peakMonth.monthName : '—'}
              </p>
            </div>
          </div>
        )}

        {isLoading && (
          <div className="island-shell rounded-2xl p-12 text-center">
            <div className="animate-pulse">
              <div className="h-4 bg-muted rounded-lg w-48 mx-auto mb-3"></div>
              <div className="h-3 bg-muted rounded-lg w-32 mx-auto"></div>
            </div>
          </div>
        )}

        {isError && (
          <div className="island-shell rounded-2xl p-12 text-center">
            <p className="text-destructive font-medium">{t.common.error}</p>
          </div>
        )}

        {/* Monthly Consumption Chart (last 6 months) */}
        {data && data.length > 0 && (
          <div className="island-shell rounded-2xl p-4 md:p-5">
            <MonthlySpendChart data={data} monthlyAverage={derivedMetrics.monthlyAverage} />
          </div>
        )}

        {/* Balance History & Payment Channel */}
        <div className="grid gap-4 md:grid-cols-2">
          {checkingLog.length > 0 && (
            <div className="island-shell rounded-2xl p-4 md:p-5">
              <BalanceTrendChart data={checkingLog} />
            </div>
          )}

          {rechargeQuery.data && rechargeQuery.data.length > 0 && (
            <div className="island-shell rounded-2xl p-4 md:p-5">
              <PaymentChannelChart data={rechargeQuery.data} />
            </div>
          )}
        </div>

        {!lookupNumber && (
          <div className="island-shell rounded-2xl p-8 md:p-12 text-center">
            <p className="text-lg font-medium text-muted-foreground">{t.common.noData}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Enter a customer number to view consumption data
            </p>
          </div>
        )}
      </div>
    </AppShell>
  )
}
