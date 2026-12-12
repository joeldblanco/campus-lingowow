import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'

vi.mock('@sentry/nextjs', () => ({ captureException: vi.fn() }))

import * as Sentry from '@sentry/nextjs'
import { RouteErrorFallback } from './route-error-fallback'

function makeError(message = 'Internal database stack trace secret') {
  return new Error(message) as Error & { digest?: string }
}

describe('RouteErrorFallback', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('reports the error to Sentry and renders Spanish recovery copy without leaking raw error details', () => {
    const error = makeError('SENSITIVE_DB_CONNECTION_STRING')
    render(<RouteErrorFallback error={error} reset={vi.fn()} homeHref="/dashboard" />)

    expect(Sentry.captureException).toHaveBeenCalledWith(error)
    expect(screen.getByText('No pudimos cargar esta sección')).toBeInTheDocument()
    expect(
      screen.getByText(
        'Ocurrió un problema inesperado al cargar esta página. Intenta de nuevo o vuelve al inicio.'
      )
    ).toBeInTheDocument()
    expect(screen.queryByText(/SENSITIVE_DB_CONNECTION_STRING/)).not.toBeInTheDocument()

    const homeLink = screen.getByRole('link', { name: 'Ir al inicio' })
    expect(homeLink).toHaveAttribute('href', '/dashboard')
  })

  it('calls reset() when the user clicks "Reintentar"', () => {
    const reset = vi.fn()
    render(<RouteErrorFallback error={makeError()} reset={reset} />)

    fireEvent.click(screen.getByRole('button', { name: /Reintentar/i }))
    expect(reset).toHaveBeenCalledTimes(1)
  })
})
