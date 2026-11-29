/**
 * Responsive App Shell with glassmorphism navigation
 *
 * 4-tab structure: Dashboard, Recharge History, Consumption, Account
 * - Mobile (<768px): Bottom navigation bar with frosted glass
 * - Desktop (≥1024px): Sidebar with icons + labels
 */

import type { ReactNode } from 'react'
import { Home, History, BarChart3, User } from 'lucide-react'
import { Link, useRouterState } from '@tanstack/react-router'
import { useI18n } from '#/features/i18n/context/i18n-context'
import { cn } from '#/lib/utils'

interface AppShellProps {
  children: ReactNode
  topBar?: ReactNode
}

export function AppShell({ children, topBar }: AppShellProps) {
  const { t } = useI18n()
  const router = useRouterState()
  const currentPath = router.location.pathname

  const navItems = [
    { href: '/', label: t.nav.dashboard, icon: Home },
    { href: '/history', label: t.nav.rechargeHistory, icon: History },
    { href: '/consumption', label: t.nav.consumption, icon: BarChart3 },
    { href: '/account', label: t.nav.account, icon: User },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Top Bar */}
      {topBar && (
        <header
          className={cn(
            'sticky top-0 z-30',
            'backdrop-blur-2xl bg-background/70',
            'border-b border-border/50',
          )}
        >
          <div className="page-wrap py-3 lg:py-4">{topBar}</div>
        </header>
      )}

      {/* Main Layout */}
      <div className="lg:flex">
        {/* Desktop Sidebar */}
        <aside
          className={cn(
            'hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:pt-[73px]',
            'backdrop-blur-2xl bg-background/60',
            'border-r border-border/50',
          )}
        >
          <nav className="flex-1 p-4 space-y-1" aria-label="Main navigation">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = currentPath === item.href
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn(
                    'group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium',
                    'transition-all duration-300 ease-out',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                    isActive
                      ? 'bg-primary/15 text-primary shadow-sm shadow-primary/10'
                      : 'text-muted-foreground hover:bg-primary/5 hover:text-foreground',
                  )}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <div
                    className={cn(
                      'flex items-center justify-center rounded-lg p-1.5 transition-all duration-300',
                      isActive
                        ? 'bg-primary text-white shadow-lg shadow-primary/30'
                        : 'text-muted-foreground group-hover:text-foreground',
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </div>
                  <span>{item.label}</span>
                  {isActive && (
                    <div className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />
                  )}
                </Link>
              )
            })}
          </nav>

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-border/50">
            <p className="text-[10px] text-muted-foreground/60 text-center tracking-wider uppercase">
              NESCO Lens v1.0
            </p>
          </div>
        </aside>

        {/* Main Content */}
        <main className="lg:ml-64 flex-1 pb-24 lg:pb-8">
          <div className="page-wrap py-4 lg:py-6">{children}</div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        className={cn(
          'fixed bottom-0 left-0 right-0 z-30 lg:hidden',
          'backdrop-blur-2xl bg-background/70',
          'border-t border-border/50',
        )}
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        aria-label="Main navigation"
      >
        <div className="flex justify-around items-center py-2 px-2">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = currentPath === item.href
            return (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  'relative flex flex-col items-center gap-0.5 rounded-2xl px-4 py-2 min-w-[60px]',
                  'text-[10px] font-semibold transition-all duration-300',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  'active:scale-95',
                  isActive
                    ? 'text-primary'
                    : 'text-muted-foreground active:text-foreground',
                )}
                aria-current={isActive ? 'page' : undefined}
              >
                {/* Active pill background */}
                {isActive && (
                  <span
                    className="absolute inset-0 rounded-2xl bg-primary/10"
                    aria-hidden="true"
                  />
                )}
                <Icon
                  className={cn(
                    'relative size-5 transition-transform duration-300',
                    isActive && 'scale-110',
                  )}
                  aria-hidden="true"
                />
                <span className="relative truncate max-w-[64px]">
                  {item.label}
                </span>
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
