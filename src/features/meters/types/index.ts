/**
 * Meter management types
 */

export interface SavedMeter {
  id: string
  customerNumber: string
  nickname: string
  isPinned: boolean
  addedAt: Date
}

export interface MeterSettings {
  lowBalanceThreshold: number // Alert when balance drops below this
  autoRefreshInterval: number | null // Auto-refresh interval in ms, null = disabled
}

export interface MeterManagerState {
  savedMeters: SavedMeter[]
  activeMeterNumber: string | null
  settings: MeterSettings
}
