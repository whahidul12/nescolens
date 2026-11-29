/**
 * Payment Channel Distribution Chart
 * Bar chart showing recharge amounts by payment channel
 */

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useI18n } from '../../i18n/context/i18n-context'
import type { RechargeRecord } from '../types'

interface PaymentChannelChartProps {
  data: RechargeRecord[]
  className?: string
}

export function PaymentChannelChart({ data, className }: PaymentChannelChartProps) {
  const { t, formatCurrency } = useI18n()

  const channelData = data.reduce<Record<string, number>>((acc, record) => {
    acc[record.channel] = (acc[record.channel] ?? 0) + record.amount
    return acc
  }, {})

  const chartData = Object.entries(channelData).map(([channel, total]) => ({
    channel,
    total,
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
      <p className="stat-label mb-4">{t.recharge.channel}</p>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.3} />
          <XAxis
            dataKey="channel"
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
              return [formatCurrency(num).split('.')[0] ?? '', t.recharge.amount]
            }}
            labelStyle={{ color: 'var(--foreground)', fontWeight: 600, fontSize: '11px' }}
          />
          <Bar dataKey="total" fill="var(--primary)" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
