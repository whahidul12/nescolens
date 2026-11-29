/**
 * Widget Component
 * 
 * Standardized container for dashboard widgets with glassmorphism styling.
 * Extends GlassCard with consistent header, content, and footer sections.
 * 
 * Features:
 * - Optional icon and title in header
 * - Loading state with SkeletonLoader
 * - Error state with ErrorState component
 * - Optional footer with border-top
 * - Optional actions in header
 * - Responsive padding (16px mobile, 20px tablet, 24px desktop)
 * 
 * @requirements 10.1-10.7, 16.1-16.7
 */

import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { GlassCard } from './glass-card'
import { SkeletonLoader } from './skeleton-loader'
import { ErrorState } from './error-state'
import { cn } from '../lib/utils'

export interface WidgetProps {
  /**
   * Widget title displayed in header
   */
  title: string

  /**
   * Optional icon displayed next to title
   */
  icon?: LucideIcon

  /**
   * Widget content
   */
  children: ReactNode

  /**
   * Optional footer content with border-top separator
   */
  footer?: ReactNode

  /**
   * Optional action buttons/controls in header
   */
  actions?: ReactNode

  /**
   * Loading state - displays SkeletonLoader when true
   */
  isLoading?: boolean

  /**
   * Error message - displays ErrorState when provided
   */
  error?: string | null

  /**
   * Optional CSS classes for the wrapper
   */
  className?: string

  /**
   * Optional retry handler passed to ErrorState
   */
  onRetry?: () => void
}

/**
 * Widget Component
 * 
 * Main container for all dashboard widgets with consistent styling and behavior.
 * 
 * @example
 * // Basic widget
 * <Widget title="Balance" icon={Wallet}>
 *   <BalanceDisplay value={1500} />
 * </Widget>
 * 
 * @example
 * // Widget with loading state
 * <Widget title="Consumption" icon={TrendingUp} isLoading={isPending}>
 *   <ConsumptionChart data={data} />
 * </Widget>
 * 
 * @example
 * // Widget with error handling
 * <Widget 
 *   title="History" 
 *   icon={History}
 *   error={error?.message}
 *   onRetry={refetch}
 * >
 *   <HistoryList items={items} />
 * </Widget>
 * 
 * @example
 * // Widget with footer and actions
 * <Widget 
 *   title="Statistics"
 *   icon={BarChart}
 *   actions={<button>View All</button>}
 *   footer={<p>Last updated: {timestamp}</p>}
 * >
 *   <StatsDisplay />
 * </Widget>
 */
export function Widget({
  title,
  icon: Icon,
  children,
  footer,
  actions,
  isLoading = false,
  error = null,
  className,
  onRetry,
}: WidgetProps) {
  return (
    <GlassCard 
      variant="elevated" 
      padding="lg"
      className={cn('flex flex-col', className)}
    >
      {/* Header Section */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {/* Icon */}
          {Icon && (
            <Icon 
              className="h-6 w-6 text-primary md:h-7 md:w-7 lg:h-8 lg:w-8" 
              aria-hidden="true"
            />
          )}
          
          {/* Title */}
          <h3 className="text-base font-semibold text-foreground md:text-lg lg:text-xl">
            {title}
          </h3>
        </div>

        {/* Actions */}
        {actions && (
          <div className="flex items-center gap-2">
            {actions}
          </div>
        )}
      </div>

      {/* Content Section */}
      <div className="min-h-[120px] flex-1">
        {isLoading ? (
          <SkeletonLoader variant="card" />
        ) : error ? (
          <ErrorState message={error} onRetry={onRetry} />
        ) : (
          children
        )}
      </div>

      {/* Footer Section (Optional) */}
      {footer && !isLoading && !error && (
        <div className="mt-4 border-t border-border pt-4">
          {footer}
        </div>
      )}
    </GlassCard>
  )
}
