import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'

const mockGetPricingPlansForProduct = vi.fn()
const mockGetProducts = vi.fn()
const mockRouterReplace = vi.fn()
const mockRouterPush = vi.fn()

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams('productId=prod-1'),
  useRouter: () => ({
    replace: mockRouterReplace,
    push: mockRouterPush,
  }),
}))

vi.mock('@/lib/actions/commercial', () => ({
  getPricingPlansForProduct: (id: string) => mockGetPricingPlansForProduct(id),
  getProducts: (args: unknown) => mockGetProducts(args),
}))

vi.mock('@/components/public-components/header', () => ({
  default: () => <header data-testid="header" />,
}))

vi.mock('@/components/public-components/footer', () => ({
  default: () => <footer data-testid="footer" />,
}))

vi.mock('@/components/public-components/social-proof', () => ({
  GoogleRatingBadge: () => null,
  InstructorCredentials: () => null,
  StudentTestimonials: () => null,
}))

import PricingPage from './page'

describe('Pricing page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows a retryable Spanish error banner instead of empty-plans copy when fetching plans fails', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    mockGetPricingPlansForProduct
      .mockRejectedValueOnce(new Error('Service unavailable'))
      .mockResolvedValueOnce([
        {
          id: 'plan-1',
          name: 'Plan Pro',
          slug: 'plan-pro',
          description: 'Acceso completo',
          price: 99,
          comparePrice: null,
          duration: 30,
          isActive: true,
          isPopular: false,
          sortOrder: 1,
          productId: 'prod-1',
          includesClasses: true,
          classesPerPeriod: 8,
          classesPerWeek: 2,
          allowProration: false,
          autoRenewal: true,
          billingCycle: 'MONTHLY',
          courseId: null,
          pricing: [],
          features: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ])
    mockGetProducts.mockResolvedValue([
      { id: 'prod-1', name: 'Inglés', description: null, image: null },
    ])

    try {
      render(<PricingPage />)

      expect(await screen.findByRole('alert')).toBeInTheDocument()
      expect(screen.getByText('No pudimos cargar los planes')).toBeInTheDocument()
      expect(
        screen.queryByText('No hay planes disponibles en este momento.')
      ).not.toBeInTheDocument()

      fireEvent.click(screen.getByRole('button', { name: /Reintentar/i }))

      await waitFor(() => {
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
      })
      expect(screen.getByRole('heading', { name: 'Plan Pro' })).toBeInTheDocument()
    } finally {
      consoleErrorSpy.mockRestore()
    }
  })
})
