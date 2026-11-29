/**
 * Customer Number Input & Quick Lookup Component
 */

import { useState } from 'react'
import { Search } from 'lucide-react'
import { useI18n } from '../../i18n/context/i18n-context'
import { useMeterManager } from '../hooks/use-meter-manager'
import { cn } from '#/lib/utils'

interface MeterInputProps {
  onLookup: (customerNumber: string) => void
  className?: string
}

export function MeterInput({ onLookup, className }: MeterInputProps) {
  const { t } = useI18n()
  const { activeMeterNumber, setActiveMeter } = useMeterManager()
  const [inputValue, setInputValue] = useState(activeMeterNumber ?? '')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (inputValue.trim()) {
      setActiveMeter(inputValue.trim())
      onLookup(inputValue.trim())
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn('flex gap-2 w-full', className)}
    >
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        placeholder={t.customer.customerNumber}
        className="flex-1 min-w-36 glass-input px-3 py-2 text-sm tabular-nums"
        pattern="[0-9]*"
        inputMode="numeric"
      />
      <button
        type="submit"
        className={cn(
          'inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold',
          'bg-primary text-primary-foreground',
          'shadow-lg shadow-primary/20',
          'transition-all duration-200 hover:shadow-primary/30 hover:scale-[1.02] active:scale-95',
          'disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100',
        )}
        disabled={!inputValue.trim() || inputValue.length < 6}
      >
        <Search className="size-4" />
        <span className="hidden sm:inline">{t.common.search}</span>
      </button>
    </form>
  )
}
