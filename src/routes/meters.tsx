/**
 * My Meters Page
 * Manage saved meters (add, edit, switch, delete)
 */

import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Plus, Trash2, Edit2, Pin, PinOff } from 'lucide-react'
import { AppShell } from '#/shared/components/app-shell'
import { TopBar } from '#/shared/components/top-bar'
import { useMeterManager } from '#/features/meters/hooks/use-meter-manager'
import { useI18n } from '#/features/i18n/context/i18n-context'
import { cn } from '#/lib/utils'

export const Route = createFileRoute('/meters')({ component: MetersPage })

function MetersPage() {
  const { t } = useI18n()
  const {
    savedMeters,
    activeMeterNumber,
    addMeter,
    removeMeter,
    updateMeterNickname,
    togglePin,
    setActiveMeter,
  } = useMeterManager()

  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [newNumber, setNewNumber] = useState('')
  const [newNickname, setNewNickname] = useState('')
  const [editNickname, setEditNickname] = useState('')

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

  const sortedMeters = [...savedMeters].sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1
    return b.addedAt.getTime() - a.addedAt.getTime()
  })

  return (
    <AppShell topBar={<TopBar />}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">{t.meters.title}</h1>
          <button
            onClick={() => setIsAdding(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Plus className="size-4" />
            {t.meters.addMeter}
          </button>
        </div>

        {/* Add Meter Form */}
        {isAdding && (
          <div className="island-shell rounded-xl p-6">
            <h2 className="mb-4 text-lg font-semibold">{t.meters.addMeter}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">{t.customer.customerNumber}</label>
                <input
                  type="text"
                  value={newNumber}
                  onChange={(e) => setNewNumber(e.target.value)}
                  className="w-full rounded-lg border border-input bg-background px-4 py-2 text-sm"
                  placeholder="Enter customer number"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">{t.meters.nickname}</label>
                <input
                  type="text"
                  value={newNickname}
                  onChange={(e) => setNewNickname(e.target.value)}
                  className="w-full rounded-lg border border-input bg-background px-4 py-2 text-sm"
                  placeholder="e.g., Home, Shop, Parents"
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleAdd}
                  className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                  {t.common.save}
                </button>
                <button
                  onClick={() => {
                    setIsAdding(false)
                    setNewNumber('')
                    setNewNickname('')
                  }}
                  className="rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium hover:bg-accent"
                >
                  {t.common.cancel}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Saved Meters List */}
        {sortedMeters.length === 0 ? (
          <div className="island-shell rounded-xl p-12 text-center">
            <p className="text-lg text-muted-foreground">{t.meters.noSavedMeters}</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {sortedMeters.map((meter) => (
              <div
                key={meter.id}
                className={cn(
                  'island-shell rounded-xl p-6 transition-all',
                  meter.customerNumber === activeMeterNumber && 'ring-2 ring-primary',
                )}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    {editingId === meter.id ? (
                      <input
                        type="text"
                        value={editNickname}
                        onChange={(e) => setEditNickname(e.target.value)}
                        className="w-full rounded-lg border border-input bg-background px-3 py-1 text-lg font-semibold"
                        autoFocus
                        onKeyPress={(e) => e.key === 'Enter' && handleEdit(meter.id)}
                      />
                    ) : (
                      <h3 className="text-lg font-semibold">{meter.nickname}</h3>
                    )}
                    <p className="text-sm text-muted-foreground tabular-nums mt-1">
                      {meter.customerNumber}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => togglePin(meter.id)}
                      className="rounded-lg p-2 transition-colors hover:bg-accent"
                      aria-label="Toggle pin"
                    >
                      {meter.isPinned ? (
                        <PinOff className="size-4" />
                      ) : (
                        <Pin className="size-4" />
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
                      className="rounded-lg p-2 transition-colors hover:bg-accent"
                      aria-label="Edit nickname"
                    >
                      <Edit2 className="size-4" />
                    </button>
                    <button
                      onClick={() => removeMeter(meter.id)}
                      className="rounded-lg p-2 text-destructive transition-colors hover:bg-destructive/10"
                      aria-label="Delete meter"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => setActiveMeter(meter.customerNumber)}
                  disabled={meter.customerNumber === activeMeterNumber}
                  className={cn(
                    'w-full rounded-lg px-4 py-2 text-sm font-medium transition-colors',
                    meter.customerNumber === activeMeterNumber
                      ? 'bg-primary text-primary-foreground cursor-default'
                      : 'border border-border bg-background hover:bg-accent',
                  )}
                >
                  {meter.customerNumber === activeMeterNumber
                    ? t.meters.activeMeter
                    : 'Set as Active'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  )
}
