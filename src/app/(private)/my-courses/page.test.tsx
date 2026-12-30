import { describe, it, expect, vi, beforeEach } from 'vitest'
import { isValidElement, Suspense } from 'react'

const mockAuth = vi.fn()
const mockGetCoursesForPublicView = vi.fn()

vi.mock('@/auth', () => ({
  auth: () => mockAuth(),
}))

vi.mock('@/lib/actions/courses', () => ({
  getCoursesForPublicView: (userId?: string) => mockGetCoursesForPublicView(userId),
}))

vi.mock('@/components/courses/courses-container', () => ({
  CoursesContainer: () => <div data-testid="courses-container" />,
}))

vi.mock('@/components/courses/courses-loading-skeleton', () => ({
  CoursesLoadingSkeleton: () => <div data-testid="courses-loading-skeleton" />,
}))

import CoursesPage from './page'
import { CoursesLoadingSkeleton } from '@/components/courses/courses-loading-skeleton'

describe('My Courses page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders synchronously with Suspense fallback without awaiting getCoursesForPublicView in the outer page', () => {
    const tree = CoursesPage()

    expect(isValidElement(tree)).toBe(true)
    expect(mockAuth).not.toHaveBeenCalled()
    expect(mockGetCoursesForPublicView).not.toHaveBeenCalled()

    const children = (tree.props as { children: React.ReactNode[] }).children
    const suspenseElement = children.find(
      (child) => isValidElement(child) && child.type === Suspense
    )

    expect(isValidElement(suspenseElement)).toBe(true)
    if (isValidElement(suspenseElement)) {
      const fallback = (suspenseElement.props as { fallback: React.ReactNode }).fallback
      expect(isValidElement(fallback)).toBe(true)
      if (isValidElement(fallback)) {
        expect(fallback.type).toBe(CoursesLoadingSkeleton)
      }
    }
  })
})
