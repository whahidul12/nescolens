/**
 * Theme management (light/dark mode)
 */

import type { ReactNode } from 'react'
import { createContext, useContext, useEffect, useState } from 'react'

type Theme = 'light' | 'dark'

interface ThemeContextValue {
  theme: Theme
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
  isTransitioning: boolean
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

const STORAGE_KEY = 'nescolens-theme'

/**
 * Load theme from localStorage or system preference
 */
function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light'

  try {
    const stored = localStorage.getItem(STORAGE_KEY) as Theme | null
    if (stored === 'light' || stored === 'dark') return stored

    // Check system preference
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark'
    }
  } catch {
    // Ignore localStorage errors
  }

  return 'light'
}

/**
 * Theme Provider
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme)
  const [isTransitioning, setIsTransitioning] = useState(false)

  useEffect(() => {
    const root = document.documentElement

    // Add transition CSS to root element during theme change
    setIsTransitioning(true)
    root.style.transition = 'background-color 300ms ease, color 300ms ease'

    root.classList.remove('light', 'dark')
    root.classList.add(theme)

    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // Ignore localStorage errors
    }

    // Remove transition after change completes
    const timeout = setTimeout(() => {
      root.style.transition = ''
      setIsTransitioning(false)
    }, 300)

    return () => clearTimeout(timeout)
  }, [theme])

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme)
  }

  const toggleTheme = () => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'))
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme, isTransitioning }}>
      {children}
    </ThemeContext.Provider>
  )
}

/**
 * Hook to access theme context
 */
export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider')
  }
  return context
}
