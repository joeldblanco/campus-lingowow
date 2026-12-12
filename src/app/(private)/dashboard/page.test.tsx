import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { UserRole } from '@prisma/client'

const mockUseSession = vi.fn()
const mockGetAdminDashboardStats = vi.fn()
const mockGetTeacherDashboardStats = vi.fn()

vi.mock('next-auth/react', () => ({
  useSession: () => mockUseSession(),
}))

vi.mock('@/lib/actions/dashboard', () => ({
  getAdminDashboardStats: () => mockGetAdminDashboardStats(),
  getTeacherDashboardStats: (id: string) => mockGetTeacherDashboardStats(id),
}))

vi.mock('@/components/dashboard/dashboard-skeleton', () => ({
  DashboardSkeleton: () => <div data-testid="dashboard-skeleton">Cargando panel...</div>,
}))

vi.mock('@/components/dashboard/admin-dashboard', () => ({
  default: ({ dashboardData }: { dashboardData: unknown }) => (
    <div data-testid="admin-dashboard">{dashboardData ? 'loaded' : 'empty'}</div>
  ),
}))

vi.mock('@/components/dashboard/teacher-dashboard', () => ({
  default: ({ dashboardData }: { dashboardData: unknown }) => (
    <div data-testid="teacher-dashboard">{dashboardData ? 'loaded' : 'empty'}</div>
  ),
}))

vi.mock('@/components/dashboard/student-dashboard', () => ({
  default: () => <div data-testid="student-dashboard" />,
}))

vi.mock('@/components/dashboard/guest-dashboard', () => ({
  default: () => <div data-testid="guest-dashboard" />,
}))

import Dashboard from './page'

describe('Dashboard page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders DashboardSkeleton while session status is loading', () => {
    mockUseSession.mockReturnValue({ data: null, status: 'loading' })

    render(<Dashboard />)

    expect(screen.getByTestId('dashboard-skeleton')).toBeInTheDocument()
  })

  it('displays a retryable Spanish error alert when admin stats fail and recovers on retry', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    mockUseSession.mockReturnValue({
      data: { user: { id: 'admin-1', roles: [UserRole.ADMIN] } },
      status: 'authenticated',
    })
    mockGetAdminDashboardStats
      .mockRejectedValueOnce(new Error('DB timeout'))
      .mockResolvedValueOnce({ totalStudents: 42 })

    try {
      render(<Dashboard />)

      expect(await screen.findByRole('alert')).toBeInTheDocument()
      expect(screen.getByText('No pudimos cargar los datos del panel')).toBeInTheDocument()

      fireEvent.click(screen.getByRole('button', { name: /Reintentar/i }))

      await waitFor(() => {
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
      })
      expect(screen.getByTestId('admin-dashboard')).toHaveTextContent('loaded')
      expect(mockGetAdminDashboardStats).toHaveBeenCalledTimes(2)
    } finally {
      consoleErrorSpy.mockRestore()
    }
  })
})
