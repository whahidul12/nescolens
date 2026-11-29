/**
 * Run-Rate / Balance Health Indicator
 * Visual bar showing remaining days and low-balance threshold proximity
 */

import { AlertTriangle } from 'lucide-react'
import { useI18n } from '../../i18n/context/i18n-context'
import { cn } from '#/lib/utils'

interface RunRateIndicatorProps {
  dailyAverage: number | null
  estimatedDaysRemaining: number | null
  currentBalance: number
  lowBalanceThreshold: number
  isLowBalance: boolean
  className?: string
}

export function RunRateIndicator({
  dailyAverage,
  estimatedDaysRemaining,
  currentBalance,
  lowBalanceThreshold,
  isLowBalance,
  className,
}: RunRateIndicatorProps) {
  const { t, formatCurrency, formatNumber } = useI18n()

  const percentage = lowBalanceThreshold > 0 ? (currentBalance / lowBalanceThreshold) * 100 : 100
  const cappedPercentage = Math.min(percentage, 100)

  return (
    <div className={cn('island-shell rounded-2xl p-4 md:p-5', className)}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="stat-label mb-1">{t.balance.daysRemaining}</p>
          {estimatedDaysRemaining !== null ? (
            <p className="text-3xl md:text-4xl font-extrabold tabular-nums">
              {formatNumber(estimatedDaysRemaining, 0)}
              <span className="text-base font-medium text-muted-foreground ml-1.5">days</span>
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">Not enough data</p>
          )}
        </div>
        {isLowBalance && (
          <div className="flex items-center gap-1.5 rounded-xl bg-destructive/10 px-3 py-1.5">
            <AlertTriangle className="size-3.5 text-destructive" />
            <span className="text-[10px] font-bold text-destructive uppercase tracking-wider">
              {t.balance.lowBalance}
            </span>
          </div>
        )}
      </div>

      {/* Progress Bar */}
      <div className="relative h-3 overflow-hidden rounded-full bg-muted/50">
        <div
          className={cn(
            'absolute inset-y-0 left-0 transition-all duration-700 rounded-full',
            isLowBalance
              ? 'bg-gradient-to-r from-red-500 to-red-400'
              : 'bg-gradient-to-r from-primary to-purple-400',
          )}
          style={{ width: `${cappedPercentage}%` }}
        />
      </div>

      {/* Stats */}
      <div className="mt-3 grid grid-cols-2 gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
            {t.balance.dailyAverage}
          </p>
          <p className="font-bold tabular-nums text-sm mt-0.5">
            {dailyAverage !== null ? `${formatCurrency(dailyAverage)}/day` : '—'}
          </p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
            Threshold
          </p>
          <p className="font-bold tabular-nums text-sm mt-0.5">
            {formatCurrency(lowBalanceThreshold)}
          </p>
        </div>
      </div>
    </div>
  )
}
