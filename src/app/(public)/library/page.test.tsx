import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
}))

vi.mock('next/image', () => ({
  default: ({ alt, ...props }: { alt: string; src: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} {...props} />
  ),
}))

vi.mock('@/components/public-components/header', () => ({
  default: () => <header data-testid="public-header" />,
}))

vi.mock('@/components/public-components/footer', () => ({
  default: () => <footer data-testid="public-footer" />,
}))

import LibraryPage from './page'

describe('LibraryPage mobile filter drawer and multi-select filtering', () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    fetchMock.mockReset()
    fetchMock.mockImplementation((input: string | URL) => {
      const url = String(input)
      if (url.includes('/api/library/categories')) {
        return Promise.resolve({
          ok: true,
          json: async () => [
            { id: 'cat-1', slug: 'gramatica', name: 'Gramática', icon: 'BookOpen' },
            { id: 'cat-2', slug: 'vocabulario', name: 'Vocabulario', icon: 'List' },
          ],
        })
      }

      const parsed = new URL(url, 'http://localhost')
      const hasMultiFilters =
        parsed.searchParams.get('types') === 'ARTICLE,VIDEO' &&
        parsed.searchParams.get('levels') === 'A1,A2,B1,B2'

      return Promise.resolve({
        ok: true,
        json: async () => ({
          resources: hasMultiFilters ? [] : [],
          featuredResource: null,
          popularResources: [],
          pagination: {
            page: Number(parsed.searchParams.get('page') || '1'),
            limit: 12,
            total: 0,
            totalPages: 0,
          },
        }),
      })
    })
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('opens the mobile Filtros drawer, sends multi-select types and levels, shows active chips, and clears filters from the empty state', async () => {
    render(<LibraryPage />)

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/api/library?'))
    })

    const openFiltersBtn = screen.getByRole('button', { name: 'Abrir filtros' })
    fireEvent.click(openFiltersBtn)

    const drawer = screen.getByRole('dialog')
    expect(within(drawer).getByText('Filtros')).toBeInTheDocument()
    expect(within(drawer).getByText('Categorías')).toBeInTheDocument()
    expect(within(drawer).getByText('Nivel de Competencia')).toBeInTheDocument()
    expect(within(drawer).getByText('Formato')).toBeInTheDocument()
    expect(within(drawer).getByText('Idioma de Aprendizaje')).toBeInTheDocument()

    // Select two proficiency level groups and two formats
    fireEvent.click(within(drawer).getByText('Principiante (A1-A2)'))
    fireEvent.click(within(drawer).getByText('Intermedio (B1-B2)'))
    fireEvent.click(within(drawer).getByRole('button', { name: 'Artículo' }))
    fireEvent.click(within(drawer).getByRole('button', { name: 'Video' }))

    await waitFor(() => {
      const libraryCalls = fetchMock.mock.calls
        .map((call) => String(call[0]))
        .filter((url) => url.startsWith('/api/library?'))
      const latestUrl = libraryCalls[libraryCalls.length - 1]
      const params = new URL(latestUrl, 'http://localhost').searchParams
      expect(params.get('types')).toBe('ARTICLE,VIDEO')
      expect(params.get('levels')).toBe('A1,A2,B1,B2')
      expect(params.get('page')).toBe('1')
    })

    // Close drawer via primary CTA button
    fireEvent.click(within(drawer).getByRole('button', { name: /Ver 0 resultados/i }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    // Badge count on Filtros button should show 4
    expect(screen.getByRole('button', { name: 'Abrir filtros' })).toHaveTextContent('4')

    // Active filter chips bar is visible
    const activeChipsContainer = screen.getByLabelText('Filtros activos')
    expect(within(activeChipsContainer).getByText('Principiante (A1-A2)')).toBeInTheDocument()
    expect(within(activeChipsContainer).getByText('Intermedio (B1-B2)')).toBeInTheDocument()
    expect(within(activeChipsContainer).getByText('Artículo')).toBeInTheDocument()
    expect(within(activeChipsContainer).getByText('Video')).toBeInTheDocument()

    // Empty state shows active filters and working Limpiar filtros button
    expect(screen.getByText('No se encontraron recursos')).toBeInTheDocument()
    const clearButtons = screen.getAllByRole('button', { name: 'Limpiar filtros' })
    fireEvent.click(clearButtons[clearButtons.length - 1])

    await waitFor(() => {
      expect(screen.queryByLabelText('Filtros activos')).not.toBeInTheDocument()
      const libraryCalls = fetchMock.mock.calls
        .map((call) => String(call[0]))
        .filter((url) => url.startsWith('/api/library?'))
      const latestUrl = libraryCalls[libraryCalls.length - 1]
      const params = new URL(latestUrl, 'http://localhost').searchParams
      expect(params.get('types')).toBeNull()
      expect(params.get('levels')).toBeNull()
    })
  })
})
