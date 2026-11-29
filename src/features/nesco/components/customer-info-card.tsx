/**
 * Customer Information Card Component
 * Renders inside the Account page accordion section
 */

import { useI18n } from '../../i18n/context/i18n-context'
import { useCustomerInfo } from '../hooks/use-customer-info'

interface CustomerInfoCardProps {
  customerNumber: string
}

export function CustomerInfoCard({ customerNumber }: CustomerInfoCardProps) {
  const { t, formatNumber, formatDate, formatCurrency } = useI18n()
  const { data, isLoading, isError } = useCustomerInfo(customerNumber)

  if (isError) {
    return (
      <div className="rounded-xl bg-destructive/5 border border-destructive/20 p-4">
        <p className="text-sm text-destructive font-medium">{t.errors.invalidCustomer}</p>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="flex justify-between">
            <div className="h-3 w-24 animate-pulse rounded-lg bg-muted"></div>
            <div className="h-3 w-32 animate-pulse rounded-lg bg-muted"></div>
          </div>
        ))}
      </div>
    )
  }

  if (!data) return null

  const fields = [
    { label: t.customer.name, value: data.name },
    {
      label: t.customer.customerNumber,
      value: data.customerNumber,
      mono: true,
    },
    { label: t.customer.meterNumber, value: data.meterNumber, mono: true },
    { label: t.customer.address, value: data.address },
    { label: t.customer.office, value: data.electricityOffice },
    { label: t.customer.feeder, value: data.feederName },
    {
      label: t.customer.approvedLoad,
      value: `${formatNumber(data.approvedLoadKw, 1)} kW`,
    },
    { label: t.customer.tariff, value: data.tariffCategory },
    { label: t.customer.meterType, value: data.meterType },
    {
      label: t.customer.installation,
      value: data.installationDate ? formatDate(data.installationDate) : '—',
    },
    {
      label: t.customer.minRecharge,
      value: formatCurrency(data.minimumRechargeAmount),
    },
    { label: t.customer.contact, value: data.contactInfo ?? '—' },
  ]

  return (
    <div>
      <dl className="space-y-2.5">
        {fields.map((field, idx) => (
          <div
            key={idx}
            className="flex justify-between gap-4 text-sm py-1 border-b border-border/20 last:border-0"
          >
            <dt className="text-muted-foreground text-xs">{field.label}</dt>
            <dd
              className={
                field.mono
                  ? 'font-semibold tabular-nums text-xs'
                  : 'font-semibold text-right text-xs'
              }
            >
              {field.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
