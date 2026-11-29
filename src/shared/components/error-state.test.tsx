import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { ErrorState } from './error-state'

describe('ErrorState', () => {
  it('displays error message', () => {
    render(<ErrorState message="Test error message" />)
    expect(screen.getByText('Test error message')).toBeInTheDocument()
  })

  it('renders AlertCircle icon', () => {
    render(<ErrorState message="Error" />)
    const icon = screen.getByRole('alert').querySelector('svg')
    expect(icon).toBeInTheDocument()
  })

  it('has role="alert" for accessibility', () => {
    render(<ErrorState message="Error" />)
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })

  it('displays retry button when onRetry is provided', () => {
    const onRetry = vi.fn()
    render(<ErrorState message="Error" onRetry={onRetry} />)
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument()
  })

  it('calls onRetry when retry button is clicked', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    render(<ErrorState message="Error" onRetry={onRetry} />)
    
    const retryButton = screen.getByRole('button', { name: /retry/i })
    await user.click(retryButton)
    
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('does not display retry button when onRetry is not provided', () => {
    render(<ErrorState message="Error" />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('applies default variant styling', () => {
    render(<ErrorState message="Error" />)
    const alert = screen.getByRole('alert')
    expect(alert).toHaveClass('p-6', 'min-h-[120px]')
  })

  it('applies compact variant styling', () => {
    render(<ErrorState message="Error" variant="compact" />)
    const alert = screen.getByRole('alert')
    expect(alert).toHaveClass('p-3')
    expect(alert).not.toHaveClass('min-h-[120px]')
  })

  it('applies glassmorphism styling', () => {
    render(<ErrorState message="Error" />)
    const alert = screen.getByRole('alert')
    expect(alert).toHaveClass('backdrop-blur-xl', 'rounded-xl')
  })

  it('applies destructive color styling', () => {
    render(<ErrorState message="Error" />)
    const alert = screen.getByRole('alert')
    expect(alert).toHaveClass('bg-destructive/5', 'border-destructive/20')
  })

  it('applies custom className', () => {
    render(<ErrorState message="Error" className="custom-class" />)
    expect(screen.getByRole('alert')).toHaveClass('custom-class')
  })

  it('has aria-live="assertive" for screen readers', () => {
    render(<ErrorState message="Error" />)
    expect(screen.getByRole('alert')).toHaveAttribute('aria-live', 'assertive')
  })

  it('icon has aria-hidden="true"', () => {
    const { container } = render(<ErrorState message="Error" />)
    const icon = container.querySelector('svg')
    expect(icon).toHaveAttribute('aria-hidden', 'true')
  })

  it('compact variant uses smaller text and icon', () => {
    render(<ErrorState message="Error" variant="compact" />)
    const alert = screen.getByRole('alert')
    const icon = alert.querySelector('svg')
    
    expect(icon).toHaveClass('h-5', 'w-5')
    const text = screen.getByText('Error')
    expect(text).toHaveClass('text-sm')
  })

  it('default variant uses larger text and icon', () => {
    render(<ErrorState message="Error" />)
    const alert = screen.getByRole('alert')
    const icon = alert.querySelector('svg')
    
    expect(icon).toHaveClass('h-8', 'w-8')
    const text = screen.getByText('Error')
    expect(text).toHaveClass('text-base')
  })
})
