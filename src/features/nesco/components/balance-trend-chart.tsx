/**
 * Balance Trend Line/Area Chart
 * Shows balance progression across checking history
 */

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { format } from 'date-fns'
import { useI18n } from '../../i18n/context/i18n-context'
import type { CheckingLogEntry } from '../types'

interface BalanceTrendChartProps {
  data: CheckingLogEntry[]
  className?: string
}

export function BalanceTrendChart({ data, className }: BalanceTrendChartProps) {
  const { t, formatCurrency } = useI18n()

  const chartData = [...data]
    .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())
    .map((entry) => ({
      timestamp: format(entry.timestamp, 'MMM dd, HH:mm'),
      balance: entry.balance,
      fullDate: entry.timestamp,
    }))

  if (chartData.length === 0) {
    return (
      <div className={className}>
        <p className="text-sm text-muted-foreground">{t.common.noData}</p>
      </div>
    )
  }

  return (
    <div className={className}>
      <p className="stat-label mb-4">{t.balance.history}</p>
      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="balanceGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3} />
              <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.3} />
          <XAxis
            dataKey="timestamp"
            tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
            tickLine={false}
            axisLine={{ stroke: 'var(--border)', strokeOpacity: 0.3 }}
          />
          <YAxis
            tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value: number) => formatCurrency(value).split('.')[0] ?? ''}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--card)',
              backdropFilter: 'blur(16px)',
              border: '1px solid var(--border)',
              borderRadius: '12px',
              fontSize: '12px',
              boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
            }}
            formatter={(value) => {
              const num = typeof value === 'number' ? value : Number(value ?? 0)
              return [formatCurrency(num), t.balance.current]
            }}
            labelStyle={{ color: 'var(--foreground)', fontWeight: 600, fontSize: '11px' }}
          />
          <Area
            type="monotone"
            dataKey="balance"
            stroke="var(--primary)"
            strokeWidth={2}
            fill="url(#balanceGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
