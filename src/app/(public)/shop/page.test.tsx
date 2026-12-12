import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'

const mockUseFilterCourses = vi.fn()

vi.mock('@/hooks/use-filter-courses', () => ({
  useFilterCourses: () => mockUseFilterCourses(),
}))

vi.mock('@/components/public-components/header', () => ({
  default: () => <header data-testid="header" />,
}))

vi.mock('@/components/public-components/footer', () => ({
  default: () => <footer data-testid="footer" />,
}))

vi.mock('@/components/shop/hero-section', () => ({
  HeroSection: () => <div data-testid="hero" />,
}))

vi.mock('@/components/shop/search-filters', () => ({
  SearchFilters: () => <div data-testid="filters" />,
}))

vi.mock('@/components/shop/exit-intent-popup', () => ({
  ExitIntentPopup: () => null,
}))

vi.mock('@/components/shop/cart-abandonment-tracker', () => ({
  CartAbandonmentTracker: () => null,
}))

vi.mock('@/components/shop/cart/cart-drawer', () => ({
  CartDrawer: () => null,
}))

vi.mock('@/components/shop/pagination', () => ({
  Pagination: () => null,
}))

vi.mock('@/components/shop/product/shop-product-card', () => ({
  ShopProductCard: () => <div data-testid="product-card" />,
}))

import ShopPage from './page'

describe('Shop page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders a Spanish error card with retry instead of the empty-results message when fetching fails', () => {
    const retry = vi.fn()
    mockUseFilterCourses.mockReturnValue({
      courses: [],
      allCourses: [],
      totalPages: 0,
      totalResults: 0,
      loading: false,
      error: 'No pudimos cargar los productos en este momento. Por favor, intenta de nuevo.',
      retry,
    })

    render(<ShopPage />)

    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByText('No pudimos cargar el catálogo')).toBeInTheDocument()
    expect(screen.queryByText('No encontramos resultados')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Reintentar/i }))
    expect(retry).toHaveBeenCalledTimes(1)
  })

  it('renders the genuine empty state when there is no error and zero results', () => {
    mockUseFilterCourses.mockReturnValue({
      courses: [],
      allCourses: [],
      totalPages: 0,
      totalResults: 0,
      loading: false,
      error: null,
      retry: vi.fn(),
    })

    render(<ShopPage />)

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByText('No encontramos resultados')).toBeInTheDocument()
  })
})
