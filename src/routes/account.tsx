/**
 * Account Page
 * Consolidated view for customer info, meter management, and settings.
 */

import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Plus, Trash2, Edit2, Pin, PinOff, User, ChevronDown, ChevronUp, Zap, Settings } from 'lucide-react'
import { AppShell } from '#/shared/components/app-shell'
import { TopBar } from '#/shared/components/top-bar'
import { CustomerInfoCard } from '#/features/nesco/components/customer-info-card'
import { useMeterManager } from '#/features/meters/hooks/use-meter-manager'
import { useI18n } from '#/features/i18n/context/i18n-context'
import { useTheme } from '#/shared/lib/theme'
import { cn } from '#/lib/utils'

export const Route = createFileRoute('/account')({ component: AccountPage })

function AccountPage() {
  const { t, locale, setLocale } = useI18n()
  const { theme, setTheme } = useTheme()
  const {
    savedMeters,
    activeMeterNumber,
    addMeter,
    removeMeter,
    updateMeterNickname,
    togglePin,
    setActiveMeter,
    settings,
    updateSettings,
  } = useMeterManager()

  // Section toggle state
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    info: true,
    meters: true,
    settings: true,
  })

  // Meter management state
  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [newNumber, setNewNumber] = useState('')
  const [newNickname, setNewNickname] = useState('')
  const [editNickname, setEditNickname] = useState('')
  const [threshold, setThreshold] = useState(settings.lowBalanceThreshold)

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const handleAdd = () => {
    if (newNumber.trim() && newNickname.trim()) {
      addMeter(newNumber.trim(), newNickname.trim())
      setNewNumber('')
      setNewNickname('')
      setIsAdding(false)
    }
  }

  const handleEdit = (id: string) => {
    if (editNickname.trim()) {
      updateMeterNickname(id, editNickname.trim())
      setEditingId(null)
      setEditNickname('')
    }
  }

  const handleSaveThreshold = () => {
    updateSettings({ lowBalanceThreshold: threshold })
  }

  const sortedMeters = [...savedMeters].sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1
    return b.addedAt.getTime() - a.addedAt.getTime()
  })

  return (
    <AppShell topBar={<TopBar />}>
      <div className="space-y-4">
        <h1 className="text-xl font-bold md:text-2xl">{t.nav.account}</h1>

        {/* Section: Customer Information */}
        <div className="island-shell rounded-2xl overflow-hidden">
          <button
            onClick={() => toggleSection('info')}
            className="w-full flex items-center justify-between p-4 md:p-5 hover:bg-primary/5 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
                <User className="size-4 text-primary" />
              </div>
              <span className="font-semibold text-sm">{t.customer.title}</span>
            </div>
            {openSections.info ? (
              <ChevronUp className="size-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="size-4 text-muted-foreground" />
            )}
          </button>
          {openSections.info && (
            <div className="px-4 pb-4 md:px-5 md:pb-5">
              {activeMeterNumber ? (
                <CustomerInfoCard customerNumber={activeMeterNumber} />
              ) : (
                <p className="text-sm text-muted-foreground py-4 text-center">
                  Select a meter to view customer information
                </p>
              )}
            </div>
          )}
        </div>

        {/* Section: My Meters */}
        <div className="island-shell rounded-2xl overflow-hidden">
          <button
            onClick={() => toggleSection('meters')}
            className="w-full flex items-center justify-between p-4 md:p-5 hover:bg-primary/5 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-secondary/10">
                <Zap className="size-4 text-accent-secondary" />
              </div>
              <span className="font-semibold text-sm">{t.meters.title}</span>
            </div>
            {openSections.meters ? (
              <ChevronUp className="size-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="size-4 text-muted-foreground" />
            )}
          </button>
          {openSections.meters && (
            <div className="px-4 pb-4 md:px-5 md:pb-5 space-y-3">
              {/* Add Meter Button */}
              {!isAdding && (
                <button
                  onClick={() => setIsAdding(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-primary/10 px-4 py-2.5 text-sm font-medium text-primary transition-all hover:bg-primary/20 active:scale-95"
                >
                  <Plus className="size-4" />
                  {t.meters.addMeter}
                </button>
              )}

              {/* Add Meter Form */}
              {isAdding && (
                <div className="rounded-xl border border-border/50 p-4 space-y-3 bg-background/50">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                      {t.customer.customerNumber}
                    </label>
                    <input
                      type="text"
                      value={newNumber}
                      onChange={(e) => setNewNumber(e.target.value)}
                      className="w-full glass-input px-3 py-2 text-sm"
                      placeholder="Enter customer number"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                      {t.meters.nickname}
                    </label>
                    <input
                      type="text"
                      value={newNickname}
                      onChange={(e) => setNewNickname(e.target.value)}
                      className="w-full glass-input px-3 py-2 text-sm"
                      placeholder="e.g., Home, Shop, Parents"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button onClick={handleAdd} className="btn-primary text-sm px-4 py-2">
                      {t.common.save}
                    </button>
                    <button
                      onClick={() => {
                        setIsAdding(false)
                        setNewNumber('')
                        setNewNickname('')
                      }}
                      className="btn-secondary text-sm px-4 py-2"
                    >
                      {t.common.cancel}
                    </button>
                  </div>
                </div>
              )}

              {/* Meters List */}
              {sortedMeters.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">
                  {t.meters.noSavedMeters}
                </p>
              ) : (
                <div className="space-y-2">
                  {sortedMeters.map((meter) => (
                    <div
                      key={meter.id}
                      className={cn(
                        'rounded-xl border p-3 md:p-4 transition-all',
                        meter.customerNumber === activeMeterNumber
                          ? 'border-primary/30 bg-primary/5'
                          : 'border-border/50 bg-background/30',
                      )}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          {editingId === meter.id ? (
                            <input
                              type="text"
                              value={editNickname}
                              onChange={(e) => setEditNickname(e.target.value)}
                              className="w-full glass-input px-2 py-1 text-sm font-semibold"
                              autoFocus
                              onKeyDown={(e) =>
                                e.key === 'Enter' && handleEdit(meter.id)
                              }
                            />
                          ) : (
                            <p className="font-semibold text-sm truncate">
                              {meter.nickname}
                            </p>
                          )}
                          <p className="text-xs text-muted-foreground tabular-nums mt-0.5">
                            {meter.customerNumber}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => togglePin(meter.id)}
                            className="rounded-lg p-1.5 hover:bg-primary/10 transition-colors"
                            aria-label="Toggle pin"
                          >
                            {meter.isPinned ? (
                              <PinOff className="size-3.5" />
                            ) : (
                              <Pin className="size-3.5" />
                            )}
                          </button>
                          <button
                            onClick={() => {
                              if (editingId === meter.id) {
                                handleEdit(meter.id)
                              } else {
                                setEditingId(meter.id)
                                setEditNickname(meter.nickname)
                              }
                            }}
                            className="rounded-lg p-1.5 hover:bg-primary/10 transition-colors"
                            aria-label="Edit nickname"
                          >
                            <Edit2 className="size-3.5" />
                          </button>
                          <button
                            onClick={() => removeMeter(meter.id)}
                            className="rounded-lg p-1.5 text-destructive hover:bg-destructive/10 transition-colors"
                            aria-label="Delete meter"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </div>
                      {meter.customerNumber !== activeMeterNumber && (
                        <button
                          onClick={() => setActiveMeter(meter.customerNumber)}
                          className="mt-2 w-full rounded-lg border border-border/50 px-3 py-1.5 text-xs font-medium hover:bg-primary/10 hover:text-primary transition-colors"
                        >
                          Set as Active
                        </button>
                      )}
                      {meter.customerNumber === activeMeterNumber && (
                        <div className="mt-2 flex items-center gap-1.5">
                          <div className="h-1.5 w-1.5 rounded-full bg-green-500" />
                          <span className="text-xs font-medium text-green-600 dark:text-green-400">
                            {t.meters.activeMeter}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Section: Settings */}
        <div className="island-shell rounded-2xl overflow-hidden">
          <button
            onClick={() => toggleSection('settings')}
            className="w-full flex items-center justify-between p-4 md:p-5 hover:bg-primary/5 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-tertiary/10">
                <Settings className="size-4 text-accent-tertiary" />
              </div>
              <span className="font-semibold text-sm">{t.nav.settings}</span>
            </div>
            {openSections.settings ? (
              <ChevronUp className="size-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="size-4 text-muted-foreground" />
            )}
          </button>
          {openSections.settings && (
            <div className="px-4 pb-4 md:px-5 md:pb-5 space-y-5">
              {/* Low Balance Threshold */}
              <div>
                <h3 className="stat-label mb-2">Low Balance Alert</h3>
                <div className="flex items-end gap-3">
                  <div className="flex-1">
                    <input
                      type="number"
                      value={threshold}
                      onChange={(e) => setThreshold(Number(e.target.value))}
                      className="w-full max-w-[200px] glass-input px-3 py-2 text-sm"
                      min="0"
                      step="10"
                    />
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      Alert when balance drops below this amount
                    </p>
                  </div>
                  <button onClick={handleSaveThreshold} className="btn-primary text-xs px-4 py-2">
                    {t.common.save}
                  </button>
                </div>
              </div>

              {/* Language */}
              <div>
                <h3 className="stat-label mb-2">Language / ভাষা</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => setLocale('en')}
                    className={cn(
                      'flex-1 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all',
                      locale === 'en'
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border/50 hover:bg-primary/5',
                    )}
                  >
                    English
                  </button>
                  <button
                    onClick={() => setLocale('bn')}
                    className={cn(
                      'flex-1 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all',
                      locale === 'bn'
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border/50 hover:bg-primary/5',
                    )}
                  >
                    বাংলা
                  </button>
                </div>
              </div>

              {/* Theme */}
              <div>
                <h3 className="stat-label mb-2">Appearance</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => setTheme('light')}
                    className={cn(
                      'flex-1 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all',
                      theme === 'light'
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border/50 hover:bg-primary/5',
                    )}
                  >
                    ☀️ Light
                  </button>
                  <button
                    onClick={() => setTheme('dark')}
                    className={cn(
                      'flex-1 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all',
                      theme === 'dark'
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border/50 hover:bg-primary/5',
                    )}
                  >
                    🌙 Dark
                  </button>
                </div>
              </div>

              {/* About */}
              <div className="pt-3 border-t border-border/30">
                <p className="text-xs text-muted-foreground">
                  NESCO Lens v1.0.0 • Built with TanStack Start, React Query, and Recharts
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  )
}
