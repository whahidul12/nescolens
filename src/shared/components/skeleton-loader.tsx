import { cn } from '../lib/utils'

export interface SkeletonLoaderProps {
  variant?: 'card' | 'chart' | 'list' | 'text'
  count?: number
  className?: string
}

/**
 * SkeletonLoader component with glassmorphism styling and shimmer animation
 * 
 * Requirements: 16.1-16.7
 * - Provides loading states for all widget types
 * - Supports multiple variants (card, chart, list, text)
 * - Uses purple-blue gradient colors from theme
 * - Applies shimmer animation with 1.5s duration
 * - Respects prefers-reduced-motion media query
 * 
 * @example
 * // Card variant - for loading card widgets
 * <SkeletonLoader variant="card" count={3} />
 * 
 * @example
 * // Chart variant - for loading chart widgets
 * <SkeletonLoader variant="chart" />
 * 
 * @example
 * // List variant - for loading list items with avatars
 * <SkeletonLoader variant="list" count={5} />
 * 
 * @example
 * // Text variant - for loading text paragraphs
 * <SkeletonLoader variant="text" count={4} />
 */
export function SkeletonLoader({
  variant = 'card',
  count = 1,
  className,
}: SkeletonLoaderProps) {
  // Base shimmer gradient using theme accent colors
  const baseClass = cn(
    'rounded-xl bg-gradient-to-r',
    'from-purple-200/20 via-blue-200/20 to-purple-200/20',
    'dark:from-purple-900/20 dark:via-blue-900/20 dark:to-purple-900/20',
    'bg-[length:200%_100%]',
    'animate-shimmer'
  )

  if (variant === 'card') {
    return (
      <div className={cn('space-y-4', className)}>
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className={cn(baseClass, 'h-32')} />
        ))}
      </div>
    )
  }

  if (variant === 'chart') {
    return (
      <div className={cn('space-y-3', className)}>
        {/* Chart title skeleton */}
        <div className={cn(baseClass, 'h-8 w-1/3')} />
        {/* Chart body skeleton */}
        <div className={cn(baseClass, 'h-64')} />
      </div>
    )
  }

  if (variant === 'list') {
    return (
      <div className={cn('space-y-3', className)}>
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            {/* Avatar/Icon skeleton */}
            <div className={cn(baseClass, 'h-10 w-10 rounded-full')} />
            {/* Content skeleton */}
            <div className="flex-1 space-y-2">
              <div className={cn(baseClass, 'h-4 w-3/4')} />
              <div className={cn(baseClass, 'h-3 w-1/2')} />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (variant === 'text') {
    return (
      <div className={cn('space-y-2', className)}>
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            className={cn(
              baseClass,
              'h-4',
              // Vary width for more natural text appearance
              i % 3 === 0 ? 'w-full' : i % 3 === 1 ? 'w-5/6' : 'w-4/5'
            )}
          />
        ))}
      </div>
    )
  }

  return null
}
