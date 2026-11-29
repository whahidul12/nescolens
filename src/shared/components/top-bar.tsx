/**
 * Top Bar with branding, quick actions, theme and language toggles
 */

import { Moon, Sun, Globe } from 'lucide-react'
import { useI18n } from '#/features/i18n/context/i18n-context'
import { useTheme } from '#/shared/lib/theme'
import { cn } from '#/lib/utils'

interface TopBarProps {
  quickActions?: React.ReactNode
}

export function TopBar({ quickActions }: TopBarProps) {
  const { locale, setLocale } = useI18n()
  const { theme, toggleTheme } = useTheme()

  const toggleLanguage = () => {
    setLocale(locale === 'en' ? 'bn' : 'en')
  }

  return (
    <div className="flex items-center justify-between gap-3">
      {/* Logo */}
      <h1 className="display-title text-xl font-bold bg-linear-to-r from-primary to-purple-400 bg-clip-text text-transparent whitespace-nowrap">
        <span className="hidden sm:inline">NESCO Lens</span>
        <span className="sm:hidden">NL</span>
      </h1>

      {/* Quick Actions (meter input) */}
      <div className="flex items-center gap-3 flex-1 max-w-lg min-w-0">
        {quickActions}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-1.5">
        {/* Language Toggle */}
        <button
          onClick={toggleLanguage}
          className={cn(
            'rounded-xl p-2 transition-all duration-200',
            'hover:bg-primary/10 active:scale-95',
            'text-muted-foreground hover:text-foreground',
            locale === 'bn' && 'text-primary bg-primary/10',
          )}
          aria-label="Toggle language"
        >
          <Globe className="size-4.5" />
        </button>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className={cn(
            'rounded-xl p-2 transition-all duration-200',
            'hover:bg-primary/10 active:scale-95',
            'text-muted-foreground hover:text-foreground',
          )}
          aria-label="Toggle theme"
        >
          {theme === 'light' ? (
            <Moon className="size-4.5" />
          ) : (
            <Sun className="size-4.5" />
          )}
        </button>
      </div>
    </div>
  )
}
