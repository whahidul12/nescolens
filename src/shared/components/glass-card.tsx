import type { ReactNode } from 'react'
import { cn } from '../lib/utils'

export interface GlassCardProps {
  children: ReactNode
  className?: string
  variant?: 'default' | 'elevated' | 'flat'
  padding?: 'sm' | 'md' | 'lg'
  onClick?: () => void
}

const paddingClasses = {
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-6 md:p-8',
}

const variantClasses = {
  default: 'glass-card',
  elevated: 'glass-card-elevated',
  flat: 'glass-card-flat',
}

export function GlassCard({
  children,
  className,
  variant = 'default',
  padding = 'md',
  onClick,
}: GlassCardProps) {
  const baseClasses = 'rounded-2xl transition-all duration-300 ease-out'
  const paddingClass = paddingClasses[padding]
  const variantClass = variantClasses[variant]
  const interactiveClass = onClick ? 'cursor-pointer' : ''

  return (
    <div
      className={cn(baseClasses, variantClass, paddingClass, interactiveClass, className)}
      onClick={onClick}
    >
      {children}
    </div>
  )
}
