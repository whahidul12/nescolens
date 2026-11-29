/**
 * Recharge History Page
 * Shows detailed recharge records with top-level stats
 */

import { createFileRoute } from '@tanstack/react-router'
import { useState, useMemo } from 'react'
import { AppShell } from '#/shared/components/app-shell'
import { TopBar } from '#/shared/components/top-bar'
import { MeterInput } from '#/features/meters/components/meter-input'
import { RechargeHistoryTable } from '#/features/nesco/components/recharge-history-table'
import { useMeterManager } from '#/features/meters/hooks/use-meter-manager'
import { useRechargeHistory } from '#/features/nesco/hooks/use-recharge-history'
import { useI18n } from '#/features/i18n/context/i18n-context'
import { Receipt, TrendingDown, AlertCircle } from 'lucide-react'

export const Route = createFileRoute('/history')({ component: HistoryPage })

function HistoryPage() {
  const { t, formatCurrency } = useI18n()
  const { activeMeterNumber, setActiveMeter } = useMeterManager()
  const [lookupNumber, setLookupNumber] = useState(activeMeterNumber ?? '')

  const { data, isLoading, isError } = useRechargeHistory(lookupNumber)

  const handleLookup = (customerNumber: string) => {
    setActiveMeter(customerNumber)
    setLookupNumber(customerNumber)
  }

  // Calculate stats from data
  const stats = useMemo(() => {
    if (!data || data.length === 0) return null
    const now = new Date()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()
    const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1
    const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear

    const thisMonthTxns = data.filter(
      (r) => r.date.getMonth() === currentMonth && r.date.getFullYear() === currentYear,
    )
    const lastMonthTxns = data.filter(
      (r) => r.date.getMonth() === lastMonth && r.date.getFullYear() === lastMonthYear,
    )
    const failedOrPending = data.filter(
      (r) => r.status !== 'Success' && r.status !== 'সফল',
    )
    const lastMonthTotal = lastMonthTxns.reduce((sum, r) => sum + r.amount, 0)

    return {
      thisMonthCount: thisMonthTxns.length,
      lastMonthTotal,
      failedPendingCount: failedOrPending.length,
    }
  }, [data])

  return (
    <AppShell topBar={<TopBar quickActions={<MeterInput onLookup={handleLookup} />} />}>
      <div className="space-y-5">
        <h1 className="text-xl font-bold md:text-2xl">{t.recharge.title}</h1>

        {/* Stats Cards */}
        {stats && (
          <div className="grid gap-3 grid-cols-1 sm:grid-cols-3">
            <div className="island-shell rounded-2xl p-4 md:p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
                  <Receipt className="size-4 text-primary" />
                </div>
                <span className="stat-label">This Month</span>
              </div>
              <p className="stat-value">{stats.thisMonthCount}</p>
              <p className="text-xs text-muted-foreground mt-1">transactions</p>
            </div>

            <div className="island-shell rounded-2xl p-4 md:p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-secondary/10">
                  <TrendingDown className="size-4 text-accent-secondary" />
                </div>
                <span className="stat-label">Last Month</span>
              </div>
              <p className="stat-value tabular-nums">{formatCurrency(stats.lastMonthTotal)}</p>
              <p className="text-xs text-muted-foreground mt-1">total spent</p>
            </div>

            <div className="island-shell rounded-2xl p-4 md:p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-destructive/10">
                  <AlertCircle className="size-4 text-destructive" />
                </div>
                <span className="stat-label">Issues</span>
              </div>
              <p className="stat-value">{stats.failedPendingCount}</p>
              <p className="text-xs text-muted-foreground mt-1">failed / pending</p>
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

        {data && <RechargeHistoryTable data={data} />}

        {!lookupNumber && (
          <div className="island-shell rounded-2xl p-8 md:p-12 text-center">
            <p className="text-lg font-medium text-muted-foreground">{t.common.noData}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Enter a customer number to view recharge history
            </p>
          </div>
        )}
      </div>
    </AppShell>
  )
}
