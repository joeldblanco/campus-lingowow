import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'

vi.mock('@sentry/nextjs', () => ({ captureException: vi.fn() }))

import * as Sentry from '@sentry/nextjs'
import GlobalError from './global-error'

function makeError(message = 'Critical root crash') {
  return new Error(message) as Error & { digest?: string }
}

describe('GlobalError boundary', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('sets lang="es" on the html element and renders Spanish copy without leaking raw error messages', () => {
    const error = makeError('SECRET_ROOT_ERROR')
    const markup = renderToStaticMarkup(<GlobalError error={error} reset={vi.fn()} />)

    expect(markup).toContain('<html lang="es">')
    expect(markup).toContain('Ocurrió un error inesperado')
    expect(markup).toContain('Reintentar')
    expect(markup).toContain('Ir al inicio')
    expect(markup).not.toContain('SECRET_ROOT_ERROR')
  })

  it('reports the error to Sentry and calls reset() when clicking "Reintentar"', () => {
    const error = makeError()
    const reset = vi.fn()

    // Suppress jsdom warning about rendering <html> inside a <div> container
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      render(<GlobalError error={error} reset={reset} />)
    } finally {
      consoleErrorSpy.mockRestore()
    }

    expect(Sentry.captureException).toHaveBeenCalledWith(error)

    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(reset).toHaveBeenCalledTimes(1)

    const homeLink = screen.getByRole('link', { name: 'Ir al inicio' })
    expect(homeLink).toHaveAttribute('href', '/')
  })
})
