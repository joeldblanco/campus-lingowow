import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor, act } from '@testing-library/react'

const mockGetProducts = vi.fn()
const mockGetPlans = vi.fn()

vi.mock('@/lib/actions/commercial', () => ({
  getProducts: (args: unknown) => mockGetProducts(args),
  getPlans: () => mockGetPlans(),
}))

import { useFilterCourses } from './use-filter-courses'

describe('useFilterCourses', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('sets an error message when loading products fails and recovers when retry() is called', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    mockGetProducts
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce([
        {
          id: 'prod-1',
          name: 'Curso de Inglés',
          slug: 'curso-ingles',
          description: 'Descripción',
          shortDesc: 'Corto',
          price: 100,
          comparePrice: null,
          sku: 'ENG-1',
          image: null,
          images: [],
          isActive: true,
          isDigital: true,
          stock: 10,
          categoryId: null,
          tags: [],
          sortOrder: 1,
          requiresScheduling: false,
          courseId: 'c-1',
          maxScheduleSlots: null,
          scheduleDuration: null,
          pricingType: 'SINGLE_PRICE',
          paymentType: 'RECURRING',
          creditPrice: null,
          acceptsCredits: false,
          acceptsRealMoney: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          publishedAt: null,
          expiresAt: null,
          category: { name: 'Inglés' },
        },
      ])
    mockGetPlans.mockResolvedValue([])

    try {
      const { result } = renderHook(() => useFilterCourses())

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })

      expect(result.current.error).toBe(
        'No pudimos cargar los productos en este momento. Por favor, intenta de nuevo.'
      )
      expect(result.current.courses).toEqual([])

      await act(async () => {
        await result.current.retry()
      })

      expect(result.current.error).toBeNull()
      expect(result.current.courses).toHaveLength(1)
      expect(result.current.courses[0].name).toBe('Curso de Inglés')
    } finally {
      consoleErrorSpy.mockRestore()
    }
  })

  it('keeps error null when products load successfully with empty results', async () => {
    mockGetProducts.mockResolvedValueOnce([])
    mockGetPlans.mockResolvedValueOnce([])

    const { result } = renderHook(() => useFilterCourses())

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(result.current.error).toBeNull()
    expect(result.current.courses).toEqual([])
  })
})
