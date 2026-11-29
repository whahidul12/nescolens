/**
 * Recharge History Table
 * Responsive: cards on mobile, table on desktop
 * Shows top-up records with 20-digit token copy functionality
 */

import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import { format } from 'date-fns'
import { useI18n } from '../../i18n/context/i18n-context'
import { cn } from '#/lib/utils'
import type { RechargeRecord } from '../types'

interface RechargeHistoryTableProps {
  data: RechargeRecord[]
  className?: string
}

export function RechargeHistoryTable({ data, className }: RechargeHistoryTableProps) {
  const { t, formatCurrency } = useI18n()
  const [copiedToken, setCopiedToken] = useState<string | null>(null)

  const handleCopyToken = async (token: string) => {
    try {
      await navigator.clipboard.writeText(token)
      setCopiedToken(token)
      setTimeout(() => setCopiedToken(null), 2000)
    } catch (err) {
      console.error('Failed to copy token:', err)
    }
  }

  const sortedData = [...data].sort((a, b) => b.date.getTime() - a.date.getTime())

  if (sortedData.length === 0) {
    return (
      <div className={cn('island-shell rounded-2xl p-8 md:p-12 text-center', className)}>
        <p className="text-muted-foreground">{t.common.noData}</p>
      </div>
    )
  }

  const getStatusColor = (status: string) => {
    if (status === 'Success' || status === 'সফল')
      return 'bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20'
    if (status === 'Pending' || status === 'অপেক্ষমাণ')
      return 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20'
    return 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20'
  }

  return (
    <div className={cn(className)}>
      {/* Mobile Card View */}
      <div className="md:hidden space-y-2">
        {sortedData.map((record) => (
          <div key={record.id} className="island-shell rounded-2xl p-4">
            {/* Top Row: Date & Amount */}
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-xs text-muted-foreground">
                  {format(record.date, 'dd MMM yyyy')}
                </p>
                <p className="text-[10px] text-muted-foreground/60">
                  {format(record.date, 'HH:mm')}
                </p>
              </div>
              <p className="text-lg font-bold tabular-nums text-foreground">
                {formatCurrency(record.amount)}
              </p>
            </div>

            {/* Middle Row: Channel & Status */}
            <div className="flex items-center gap-2 mb-3">
              <span className="rounded-lg bg-primary/10 px-2.5 py-1 text-[10px] font-semibold text-primary">
                {record.channel}
              </span>
              <span
                className={cn(
                  'rounded-lg border px-2.5 py-1 text-[10px] font-semibold',
                  getStatusColor(record.status),
                )}
              >
                {record.status}
              </span>
            </div>

            {/* Token Row */}
            <button
              onClick={() => handleCopyToken(record.token)}
              className="w-full flex items-center justify-between gap-2 rounded-xl bg-background/50 border border-border/30 px-3 py-2 transition-all hover:bg-primary/5 active:scale-[0.98]"
            >
              <span className="font-mono text-[11px] tabular-nums text-muted-foreground truncate">
                {record.token}
              </span>
              {copiedToken === record.token ? (
                <Check className="size-3.5 text-green-500 shrink-0" />
              ) : (
                <Copy className="size-3.5 text-muted-foreground shrink-0" />
              )}
            </button>
          </div>
        ))}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block island-shell rounded-2xl p-5 overflow-auto">
        <p className="stat-label mb-4">{t.recharge.title}</p>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border/50">
              <th className="pb-3 text-left stat-label">{t.recharge.date}</th>
              <th className="pb-3 text-left stat-label">{t.recharge.amount}</th>
              <th className="pb-3 text-left stat-label">{t.recharge.channel}</th>
              <th className="pb-3 text-left stat-label">{t.recharge.status}</th>
              <th className="pb-3 text-left stat-label">{t.recharge.token}</th>
            </tr>
          </thead>
          <tbody>
            {sortedData.map((record) => (
              <tr
                key={record.id}
                className="border-b border-border/30 last:border-0 transition-colors"
              >
                <td className="py-3 text-muted-foreground">
                  {format(record.date, 'dd MMM yyyy, HH:mm')}
                </td>
                <td className="py-3 font-semibold tabular-nums">
                  {formatCurrency(record.amount)}
                </td>
                <td className="py-3">
                  <span className="rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                    {record.channel}
                  </span>
                </td>
                <td className="py-3">
                  <span
                    className={cn(
                      'rounded-lg border px-2.5 py-1 text-xs font-semibold',
                      getStatusColor(record.status),
                    )}
                  >
                    {record.status}
                  </span>
                </td>
                <td className="py-3">
                  <button
                    onClick={() => handleCopyToken(record.token)}
                    className="flex items-center gap-2 rounded-lg border border-border/30 bg-background/30 px-3 py-1.5 font-mono text-xs transition-all hover:bg-primary/5 active:scale-95"
                  >
                    <span className="tabular-nums">{record.token}</span>
                    {copiedToken === record.token ? (
                      <Check className="size-3.5 text-green-500" />
                    ) : (
                      <Copy className="size-3.5" />
                    )}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
