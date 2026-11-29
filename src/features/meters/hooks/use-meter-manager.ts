/**
 * Hook for managing saved meters and active meter selection
 * Persists to localStorage with Zod validation
 */

import { useEffect, useState } from 'react'
import { meterManagerStateSchema } from '../schemas'
import type { SavedMeter, MeterSettings, MeterManagerState } from '../types'

const STORAGE_KEY = 'nescolens-meter-manager'

const DEFAULT_STATE: MeterManagerState = {
  savedMeters: [],
  activeMeterNumber: null,
  settings: {
    lowBalanceThreshold: 100,
    autoRefreshInterval: null,
  },
}

/**
 * Load state from localStorage with validation
 */
function loadState(): MeterManagerState {
  if (typeof window === 'undefined') return DEFAULT_STATE

  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return DEFAULT_STATE

    const parsed: unknown = JSON.parse(stored)
    const validated = meterManagerStateSchema.parse(parsed)
    return validated
  } catch (error) {
    console.error('Failed to load meter manager state:', error)
    return DEFAULT_STATE
  }
}

/**
 * Save state to localStorage
 */
function saveState(state: MeterManagerState): void {
  if (typeof window === 'undefined') return

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch (error) {
    console.error('Failed to save meter manager state:', error)
  }
}

/**
 * Hook to manage meters
 */
export function useMeterManager() {
  const [state, setState] = useState<MeterManagerState>(loadState)

  // Persist to localStorage on state change
  useEffect(() => {
    saveState(state)
  }, [state])

  /**
   * Add a new meter
   */
  const addMeter = (customerNumber: string, nickname: string) => {
    const newMeter: SavedMeter = {
      id: `meter-${Date.now()}`,
      customerNumber,
      nickname,
      isPinned: false,
      addedAt: new Date(),
    }

    setState((prev) => ({
      ...prev,
      savedMeters: [...prev.savedMeters, newMeter],
      activeMeterNumber: customerNumber, // Auto-activate new meter
    }))
  }

  /**
   * Remove a meter by ID
   */
  const removeMeter = (meterId: string) => {
    setState((prev) => {
      const updatedMeters = prev.savedMeters.filter((m) => m.id !== meterId)
      const removedMeter = prev.savedMeters.find((m) => m.id === meterId)

      return {
        ...prev,
        savedMeters: updatedMeters,
        // If removed meter was active, switch to first available or null
        activeMeterNumber:
          prev.activeMeterNumber === removedMeter?.customerNumber
            ? (updatedMeters[0]?.customerNumber ?? null)
            : prev.activeMeterNumber,
      }
    })
  }

  /**
   * Update meter nickname
   */
  const updateMeterNickname = (meterId: string, nickname: string) => {
    setState((prev) => ({
      ...prev,
      savedMeters: prev.savedMeters.map((m) =>
        m.id === meterId ? { ...m, nickname } : m,
      ),
    }))
  }

  /**
   * Toggle pin status
   */
  const togglePin = (meterId: string) => {
    setState((prev) => ({
      ...prev,
      savedMeters: prev.savedMeters.map((m) =>
        m.id === meterId ? { ...m, isPinned: !m.isPinned } : m,
      ),
    }))
  }

  /**
   * Set active meter by customer number
   */
  const setActiveMeter = (customerNumber: string | null) => {
    setState((prev) => ({
      ...prev,
      activeMeterNumber: customerNumber,
    }))
  }

  /**
   * Update settings
   */
  const updateSettings = (settings: Partial<MeterSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...settings },
    }))
  }

  return {
    savedMeters: state.savedMeters,
    activeMeterNumber: state.activeMeterNumber,
    settings: state.settings,
    addMeter,
    removeMeter,
    updateMeterNickname,
    togglePin,
    setActiveMeter,
    updateSettings,
  }
}
