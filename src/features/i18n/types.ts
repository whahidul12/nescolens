/**
 * i18n type definitions
 */

export type Locale = 'en' | 'bn'

export interface Translation {
  common: {
    loading: string
    error: string
    retry: string
    cancel: string
    save: string
    edit: string
    delete: string
    confirm: string
    back: string
    next: string
    close: string
    copy: string
    copied: string
    search: string
    filter: string
    sort: string
    clear: string
    noData: string
    currency: string
  }
  nav: {
    dashboard: string
    history: string
    consumption: string
    meters: string
    settings: string
    account: string
    rechargeHistory: string
  }
  balance: {
    title: string
    current: string
    lastChecked: string
    checkNow: string
    dailyAverage: string
    daysRemaining: string
    lowBalance: string
    history: string
  }
  customer: {
    title: string
    name: string
    customerNumber: string
    meterNumber: string
    address: string
    office: string
    feeder: string
    approvedLoad: string
    tariff: string
    meterType: string
    installation: string
    minRecharge: string
    contact: string
  }
  recharge: {
    title: string
    amount: string
    token: string
    channel: string
    date: string
    status: string
    powerCredit: string
    copyToken: string
    statusSuccess: string
    statusPending: string
    statusFailed: string
  }
  consumption: {
    title: string
    month: string
    year: string
    usage: string
    recharge: string
    discount: string
    netSpend: string
    totalSpent: string
    monthlyAverage: string
    peakMonth: string
    average: string
  }
  meters: {
    title: string
    addMeter: string
    editMeter: string
    deleteMeter: string
    nickname: string
    activeMeter: string
    savedMeters: string
    noSavedMeters: string
  }
  errors: {
    invalidCustomer: string
    networkError: string
    timeout: string
    parseError: string
    unknown: string
  }
}
