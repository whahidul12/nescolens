/**
 * i18n Context Provider with bilingual support (English & Bangla)
 * Includes number, currency, and date formatting utilities
 */

import type { ReactNode } from 'react'
import { createContext, useContext, useState } from 'react'
import { format } from 'date-fns'
import { en } from '../locales/en'
import { bn } from '../locales/bn'
import type { Locale, Translation } from '../types'

interface I18nContextValue {
  locale: Locale
  t: Translation
  setLocale: (locale: Locale) => void
  formatCurrency: (amount: number) => string
  formatNumber: (num: number, decimals?: number) => string
  formatDate: (date: Date, formatStr?: string) => string
}

const I18nContext = createContext<I18nContextValue | null>(null)

const translations: Record<Locale, Translation> = {
  en,
  bn,
}

/**
 * Convert English numerals to Bangla numerals
 */
function toBanglaNumeral(numStr: string): string {
  const banglaDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯']
  return numStr.replace(
    /\d/g,
    (digit) => banglaDigits[parseInt(digit, 10)] ?? digit,
  )
}

/**
 * i18n Provider Component
 */
export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>('en')
  const t = translations[locale]

  /**
   * Format currency with BDT symbol (৳)
   */
  const formatCurrency = (amount: number): string => {
    const formatted = new Intl.NumberFormat('en-BD', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)

    const withSymbol = `৳ ${formatted}`
    return locale === 'bn' ? toBanglaNumeral(withSymbol) : withSymbol
  }

  /**
   * Format number with optional decimal places
   */
  const formatNumber = (num: number, decimals: number = 0): string => {
    const formatted = new Intl.NumberFormat('en-BD', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(num)

    return locale === 'bn' ? toBanglaNumeral(formatted) : formatted
  }

  /**
   * Format date with locale awareness
   */
  const formatDate = (
    date: Date,
    formatStr: string = 'dd MMM yyyy',
  ): string => {
    const formatted = format(date, formatStr)
    return locale === 'bn' ? toBanglaNumeral(formatted) : formatted
  }

  return (
    <I18nContext.Provider
      value={{
        locale,
        t,
        setLocale,
        formatCurrency,
        formatNumber,
        formatDate,
      }}
    >
      {children}
    </I18nContext.Provider>
  )
}

/**
 * Hook to access i18n context
 */
export function useI18n() {
  const context = useContext(I18nContext)
  if (!context) {
    throw new Error('useI18n must be used within I18nProvider')
  }
  return context
}
