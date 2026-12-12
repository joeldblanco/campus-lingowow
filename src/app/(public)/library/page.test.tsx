import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
}))

vi.mock('@/components/public-components/header', () => ({
  default: () => <header data-testid="header" />,
}))

vi.mock('@/components/public-components/footer', () => ({
  default: () => <footer data-testid="footer" />,
}))

import LibraryPage from './page'

describe('Library page', () => {
  const originalFetch = global.fetch

  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    global.fetch = originalFetch
  })

  it('shows a retryable Spanish error banner on non-OK HTTP responses instead of empty-state copy and recovers on retry', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    let libraryCallCount = 0

    global.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.includes('/api/library/categories')) {
        return new Response(JSON.stringify([]), { status: 200 })
      }

      libraryCallCount += 1
      if (libraryCallCount === 1) {
        return new Response('Internal Server Error', { status: 500 })
      }

      return new Response(
        JSON.stringify({
          resources: [
            {
              id: 'res-1',
              slug: 'guia-gramatica',
              title: 'Guía de Gramática',
              description: 'Recurso útil',
              excerpt: 'Resumen',
              type: 'ARTICLE',
              accessLevel: 'PUBLIC',
              thumbnailUrl: null,
              publishedAt: '2026-01-01T00:00:00.000Z',
              viewCount: 12,
              category: { name: 'Gramática' },
            },
          ],
          popularResources: [],
          featuredResource: null,
          pagination: { page: 1, limit: 12, total: 1, totalPages: 1 },
        }),
        { status: 200 }
      )
    }) as typeof fetch

    try {
      render(<LibraryPage />)

      expect(await screen.findByRole('alert')).toBeInTheDocument()
      expect(screen.getByText('No pudimos cargar los recursos')).toBeInTheDocument()
      expect(screen.queryByText('No hay recursos disponibles')).not.toBeInTheDocument()

      fireEvent.click(screen.getByRole('button', { name: /Reintentar/i }))

      await waitFor(() => {
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
      })
      expect(screen.getByText('Guía de Gramática')).toBeInTheDocument()
    } finally {
      consoleErrorSpy.mockRestore()
    }
  })
})
