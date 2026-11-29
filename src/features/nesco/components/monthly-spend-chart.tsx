/**
 * Monthly Spend & Consumption Bar/Composed Chart
 * Shows monthly spend, usage, recharge with average reference line
 */

import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useI18n } from '../../i18n/context/i18n-context'
import type { MonthlyConsumption } from '../types'

interface MonthlySpendChartProps {
  data: MonthlyConsumption[]
  monthlyAverage: number
  className?: string
}

export function MonthlySpendChart({ data, monthlyAverage, className }: MonthlySpendChartProps) {
  const { t, formatCurrency, formatNumber } = useI18n()

  const chartData = [...data]
    .sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year
      return a.month - b.month
    })
    .map((entry) => ({
      month: entry.monthName,
      recharge: entry.recharge,
      usage: entry.usage,
      netSpend: entry.netSpend,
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
      <p className="stat-label mb-4">{t.consumption.title}</p>
      <ResponsiveContainer width="100%" height={260}>
        <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.3} />
          <XAxis
            dataKey="month"
            tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
            tickLine={false}
            axisLine={{ stroke: 'var(--border)', strokeOpacity: 0.3 }}
          />
          <YAxis
            tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value: number) => formatNumber(value, 0)}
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
            formatter={(value, name) => {
              const labels: Record<string, string> = {
                recharge: t.consumption.recharge,
                usage: t.consumption.usage,
                netSpend: t.consumption.netSpend,
              }
              const formatted =
                typeof value === 'number' ? formatCurrency(value) : String(value ?? '')
              return [formatted, labels[String(name)] ?? String(name)]
            }}
            labelStyle={{ color: 'var(--foreground)', fontWeight: 600, fontSize: '11px' }}
          />
          <Legend
            wrapperStyle={{ fontSize: '11px', paddingTop: '12px' }}
            formatter={(value: string) => {
              const labels: Record<string, string> = {
                recharge: t.consumption.recharge,
                usage: t.consumption.usage,
                netSpend: t.consumption.netSpend,
              }
              return labels[value] ?? value
            }}
          />
          <Bar dataKey="recharge" fill="var(--primary)" radius={[6, 6, 0, 0]} />
          <Bar dataKey="usage" fill="var(--accent-secondary)" radius={[6, 6, 0, 0]} />
          <Bar dataKey="netSpend" fill="var(--accent-tertiary)" radius={[6, 6, 0, 0]} />
          <ReferenceLine
            y={monthlyAverage}
            stroke="var(--muted-foreground)"
            strokeDasharray="6 3"
            label={{
              value: `${t.consumption.average}: ${formatCurrency(monthlyAverage)}`,
              position: 'insideTopRight',
              fill: 'var(--foreground)',
              fontSize: 11,
              fontWeight: 600,
            }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
