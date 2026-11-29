/**
 * Balance Card Component
 * Displays current balance with key metrics and glassmorphism styling
 */

import { RefreshCw } from 'lucide-react'
import { useI18n } from '../../i18n/context/i18n-context'
import { useBalance } from '../hooks/use-balance'
import { cn } from '#/lib/utils'

interface BalanceCardProps {
  customerNumber: string
  onRefresh?: () => void
}

export function BalanceCard({ customerNumber, onRefresh }: BalanceCardProps) {
  const { t, formatCurrency, formatDate } = useI18n()
  const { data, isLoading, isError, error, refetch } =
    useBalance(customerNumber)

  const handleRefresh = async () => {
    await refetch()
    onRefresh?.()
  }

  if (isError) {
    return (
      <div className="island-shell rounded-2xl p-4 md:p-5">
        <div className="text-center">
          <p className="text-sm text-destructive font-medium">{t.common.error}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {error instanceof Error ? error.message : t.errors.unknown}
          </p>
          <button
            onClick={handleRefresh}
            className="mt-4 btn-primary text-sm"
          >
            {t.common.retry}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="island-shell rounded-2xl p-4 md:p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="stat-label mb-1">{t.balance.title}</p>
          {isLoading ? (
            <div className="h-10 w-36 animate-pulse rounded-xl bg-muted"></div>
          ) : data && (
            <p className="text-3xl md:text-4xl font-extrabold tabular-nums bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
              {formatCurrency(data.currentBalance)}
            </p>
          )}
          {data?.lastChecked && (
            <p className="mt-2 text-[11px] text-muted-foreground">
              {t.balance.lastChecked}:{' '}
              {formatDate(data.lastChecked, 'dd MMM yyyy, HH:mm')}
            </p>
          )}
        </div>
        <button
          onClick={handleRefresh}
          disabled={isLoading}
          className={cn(
            'rounded-xl p-2.5 transition-all duration-200',
            'hover:bg-primary/10 active:scale-90',
            'text-muted-foreground hover:text-primary',
            isLoading && 'cursor-not-allowed opacity-50',
          )}
          aria-label={t.balance.checkNow}
        >
          <RefreshCw className={cn('size-5', isLoading && 'animate-spin')} />
        </button>
      </div>
    </div>
  )
}
