import { AlertCircle } from 'lucide-react'
import { cn } from '../lib/utils'

export interface ErrorStateProps {
  /**
   * The error message to display
   */
  message: string

  /**
   * Optional callback when the retry button is clicked
   */
  onRetry?: () => void

  /**
   * Display variant
   * - default: Full-sized error display for widget content
   * - compact: Inline error display with minimal spacing
   */
  variant?: 'default' | 'compact'

  /**
   * Optional additional CSS classes
   */
  className?: string
}

/**
 * ErrorState Component
 * 
 * Displays error messages consistently across the application with glassmorphism styling.
 * Uses a subtle red tint and includes an optional retry button.
 * 
 * @example
 * // Basic error display
 * <ErrorState message="Failed to load data" />
 * 
 * @example
 * // With retry functionality
 * <ErrorState 
 *   message="Failed to fetch balance" 
 *   onRetry={() => refetch()} 
 * />
 * 
 * @example
 * // Compact inline variant
 * <ErrorState 
 *   message="Invalid meter number" 
 *   variant="compact" 
 * />
 */
export function ErrorState({ 
  message, 
  onRetry, 
  variant = 'default',
  className 
}: ErrorStateProps) {
  const isCompact = variant === 'compact'

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={cn(
        'flex flex-col items-center justify-center gap-3',
        'rounded-xl border border-destructive/20',
        'backdrop-blur-xl',
        'bg-destructive/5',
        'transition-all duration-300',
        isCompact ? 'p-3' : 'p-6 min-h-[120px]',
        className
      )}
    >
      {/* Error Icon */}
      <AlertCircle 
        className={cn(
          'text-destructive',
          isCompact ? 'h-5 w-5' : 'h-8 w-8'
        )}
        aria-hidden="true"
      />

      {/* Error Message */}
      <p 
        className={cn(
          'text-center text-destructive-foreground/90 font-medium',
          isCompact ? 'text-sm' : 'text-base'
        )}
      >
        {message}
      </p>

      {/* Optional Retry Button */}
      {onRetry && (
        <button
          onClick={onRetry}
          className={cn(
            'btn-secondary',
            'flex items-center gap-2',
            'text-destructive hover:text-destructive-foreground',
            'hover:bg-destructive/10',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
            isCompact ? 'px-3 py-1.5 text-sm' : 'px-4 py-2'
          )}
          type="button"
          aria-label="Retry loading data"
        >
          Retry
        </button>
      )}
    </div>
  )
}
