/**
 * Settings Page
 * Configure low balance threshold, language, theme, and other preferences
 */

import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { AppShell } from '#/shared/components/app-shell'
import { TopBar } from '#/shared/components/top-bar'
import { useMeterManager } from '#/features/meters/hooks/use-meter-manager'
import { useI18n } from '#/features/i18n/context/i18n-context'
import { useTheme } from '#/shared/lib/theme'

export const Route = createFileRoute('/settings')({ component: SettingsPage })

function SettingsPage() {
  const { t, locale, setLocale } = useI18n()
  const { theme, setTheme } = useTheme()
  const { settings, updateSettings } = useMeterManager()

  const [threshold, setThreshold] = useState(settings.lowBalanceThreshold)

  const handleSaveThreshold = () => {
    updateSettings({ lowBalanceThreshold: threshold })
  }

  return (
    <AppShell topBar={<TopBar />}>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">{t.nav.settings}</h1>

        {/* Low Balance Threshold */}
        <div className="island-shell rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-4">Low Balance Alert</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Threshold Amount (৳)</label>
              <input
                type="number"
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="w-full max-w-xs rounded-lg border border-input bg-background px-4 py-2 text-sm"
                min="0"
                step="10"
              />
              <p className="mt-2 text-xs text-muted-foreground">
                You'll be alerted when balance drops below this amount
              </p>
            </div>
            <button
              onClick={handleSaveThreshold}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              {t.common.save}
            </button>
          </div>
        </div>

        {/* Language */}
        <div className="island-shell rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-4">Language / ভাষা</h2>
          <div className="space-y-3">
            <button
              onClick={() => setLocale('en')}
              className={`w-full max-w-xs rounded-lg border px-4 py-3 text-left transition-colors ${locale === 'en'
                ? 'border-primary bg-primary/10 font-semibold'
                : 'border-border bg-background hover:bg-accent'
                }`}
            >
              English
            </button>
            <button
              onClick={() => setLocale('bn')}
              className={`w-full max-w-xs rounded-lg border px-4 py-3 text-left transition-colors ${locale === 'bn'
                ? 'border-primary bg-primary/10 font-semibold'
                : 'border-border bg-background hover:bg-accent'
                }`}
            >
              বাংলা (Bangla)
            </button>
          </div>
        </div>

        {/* Theme */}
        <div className="island-shell rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-4">Appearance</h2>
          <div className="space-y-3">
            <button
              onClick={() => setTheme('light')}
              className={`w-full max-w-xs rounded-lg border px-4 py-3 text-left transition-colors ${theme === 'light'
                ? 'border-primary bg-primary/10 font-semibold'
                : 'border-border bg-background hover:bg-accent'
                }`}
            >
              ☀️ Light Mode
            </button>
            <button
              onClick={() => setTheme('dark')}
              className={`w-full max-w-xs rounded-lg border px-4 py-3 text-left transition-colors ${theme === 'dark'
                ? 'border-primary bg-primary/10 font-semibold'
                : 'border-border bg-background hover:bg-accent'
                }`}
            >
              🌙 Dark Mode
            </button>
          </div>
        </div>

        {/* About */}
        <div className="island-shell rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-2">About NESCO Lens</h2>
          <p className="text-sm text-muted-foreground">
            Version 1.0.0 • Built with TanStack Start, React Query, and Recharts
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Real-time NESCO prepaid electricity meter balance, consumption, and recharge tracking.
          </p>
        </div>
      </div>
    </AppShell>
  )
}
