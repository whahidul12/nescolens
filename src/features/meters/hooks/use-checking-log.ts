/**
 * Hook for managing checking history log (balance snapshots)
 * Tracks balance checks over time with delta calculations
 */

import { useEffect, useState } from 'react'
import { checkingLogSchema } from '../schemas'
import type { CheckingLogEntry } from '../../nesco/types'

const STORAGE_KEY = 'nescolens-checking-log'
const MAX_LOG_ENTRIES = 100 // Keep last 100 checks

/**
 * Load checking log from localStorage
 */
function loadLog(): CheckingLogEntry[] {
  if (typeof window === 'undefined') return []

  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return []

    const parsed: unknown = JSON.parse(stored)
    const validated = checkingLogSchema.parse(parsed)
    return validated
  } catch (error) {
    console.error('Failed to load checking log:', error)
    return []
  }
}

/**
 * Save checking log to localStorage
 */
function saveLog(log: CheckingLogEntry[]): void {
  if (typeof window === 'undefined') return

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(log))
  } catch (error) {
    console.error('Failed to save checking log:', error)
  }
}

/**
 * Hook to manage checking log
 */
export function useCheckingLog(customerNumber: string | null) {
  const [log, setLog] = useState<CheckingLogEntry[]>(loadLog)

  // Persist to localStorage on log change
  useEffect(() => {
    saveLog(log)
  }, [log])

  /**
   * Add a new balance check entry
   */
  const addCheckEntry = (balance: number) => {
    if (!customerNumber) return

    setLog((prev) => {
      // Find previous check for same customer to calculate delta
      const previousCheck = prev
        .filter((entry) => entry.customerNumber === customerNumber)
        .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())[0]

      const delta = previousCheck ? balance - previousCheck.balance : null

      const newEntry: CheckingLogEntry = {
        id: `check-${Date.now()}`,
        customerNumber,
        balance,
        timestamp: new Date(),
        delta,
      }

      // Keep only last MAX_LOG_ENTRIES
      const updated = [newEntry, ...prev].slice(0, MAX_LOG_ENTRIES)
      return updated
    })
  }

  /**
   * Clear log entries for a specific customer or all
   */
  const clearLog = (specificCustomer?: string) => {
    if (specificCustomer) {
      setLog((prev) =>
        prev.filter((entry) => entry.customerNumber !== specificCustomer),
      )
    } else {
      setLog([])
    }
  }

  /**
   * Get log entries for specific customer, sorted by timestamp desc
   */
  const getCustomerLog = (number: string): CheckingLogEntry[] => {
    return log
      .filter((entry) => entry.customerNumber === number)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
  }

  return {
    log,
    addCheckEntry,
    clearLog,
    getCustomerLog,
  }
}
