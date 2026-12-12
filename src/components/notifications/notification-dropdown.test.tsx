import { render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { NotificationDropdown } from './notification-dropdown'

const { getUserNotifications, getUnreadNotificationCount } = vi.hoisted(() => ({
  getUserNotifications: vi.fn(),
  getUnreadNotificationCount: vi.fn(),
}))

vi.mock('@/lib/actions/notifications', () => ({
  getUserNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead: vi.fn(),
  markAllNotificationsAsRead: vi.fn(),
  deleteNotification: vi.fn(),
}))

describe('NotificationDropdown accessibility', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getUserNotifications.mockResolvedValue({ success: true, data: [] })
  })

  it('exposes accessible name "Notificaciones" when unread count is 0', async () => {
    getUnreadNotificationCount.mockResolvedValue({ success: true, count: 0 })

    render(<NotificationDropdown />)

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'Notificaciones' })
      ).toBeInTheDocument()
    })
  })

  it('includes unread count in the bell button accessible name when unread items exist', async () => {
    getUnreadNotificationCount.mockResolvedValue({ success: true, count: 3 })

    render(<NotificationDropdown />)

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'Notificaciones (3 no leídas)' })
      ).toBeInTheDocument()
    })
  })
})
