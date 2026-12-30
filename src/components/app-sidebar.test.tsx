import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi, beforeEach } from 'vitest'
import type { ReactNode } from 'react'
import { UserRole } from '@prisma/client'
import { AppSidebar } from './app-sidebar'

const mockUseSession = vi.fn()

vi.mock('next-auth/react', () => ({
  useSession: () => mockUseSession(),
}))

vi.mock('next/navigation', () => ({
  usePathname: () => '/schedule',
}))

vi.mock('@/hooks/use-socket-channel', () => ({
  useSocketChannel: vi.fn(),
}))

vi.mock('@/lib/actions/floating-chat', () => ({
  getTotalUnreadCount: vi.fn().mockResolvedValue({ success: true, count: 0 }),
}))

vi.mock('@/lib/actions/auth', () => ({
  logout: vi.fn(),
}))

vi.mock('@/components/sidebar/company-sidebar-header', () => ({
  default: () => <div data-testid="company-header">Lingowow</div>,
}))

vi.mock('@/components/nav-main', () => ({
  NavMain: ({ items }: { items: { title: string }[] }) => (
    <div data-testid="nav-main">{items.map((i) => i.title).join(',')}</div>
  ),
}))

vi.mock('@/components/nav-messages', () => ({
  NavMessages: () => <div data-testid="nav-messages" />,
}))

vi.mock('@/components/nav-classes', () => ({
  NavClasses: () => <div data-testid="nav-classes" />,
}))

vi.mock('@/components/nav-admin', () => ({
  NavAdmin: () => <div data-testid="nav-admin" />,
}))

vi.mock('@/components/ui/user-avatar', () => ({
  UserAvatar: () => <div data-testid="user-avatar" />,
}))

vi.mock('@/components/ui/dropdown-menu', () => {
  const Wrapper = ({ children }: { children: ReactNode }) => <div>{children}</div>
  const Item = ({
    children,
    onClick,
    asChild: _asChild,
    ...rest
  }: {
    children: ReactNode
    onClick?: () => void
    asChild?: boolean
    [key: string]: unknown
  }) => {
    void _asChild
    return (
      <button type="button" onClick={onClick} {...rest}>
        {children}
      </button>
    )
  }
  return {
    DropdownMenu: Wrapper,
    DropdownMenuContent: Wrapper,
    DropdownMenuGroup: Wrapper,
    DropdownMenuItem: Item,
    DropdownMenuLabel: Wrapper,
    DropdownMenuSeparator: () => <hr />,
    DropdownMenuTrigger: Wrapper,
  }
})

vi.mock('@/components/ui/sidebar', () => {
  const Wrapper = ({ children }: { children: ReactNode }) => <div>{children}</div>
  const Button = ({
    children,
    isActive: _isActive,
    asChild: _asChild,
    tooltip: _tooltip,
    size: _size,
    ...rest
  }: {
    children: ReactNode
    isActive?: boolean
    asChild?: boolean
    tooltip?: string
    size?: string
    [key: string]: unknown
  }) => {
    void _isActive
    void _asChild
    void _tooltip
    void _size
    return <div {...rest}>{children}</div>
  }
  return {
    Sidebar: Wrapper,
    SidebarContent: Wrapper,
    SidebarFooter: ({ children }: { children: ReactNode }) => (
      <footer data-testid="sidebar-footer">{children}</footer>
    ),
    SidebarGroup: Wrapper,
    SidebarGroupContent: Wrapper,
    SidebarHeader: Wrapper,
    SidebarMenu: Wrapper,
    SidebarMenuButton: Button,
    SidebarMenuItem: Wrapper,
    useSidebar: () => ({ isMobile: false }),
  }
})

describe('AppSidebar', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders NavUser, Mis Exámenes, Seguridad, and compact /download-app link without fake QR SVG for pure students', () => {
    mockUseSession.mockReturnValue({
      data: {
        user: {
          id: 'student-1',
          name: 'María',
          lastName: 'López',
          email: 'maria@lingowow.com',
          image: '',
          roles: [UserRole.STUDENT],
        },
      },
    })

    const { container } = render(<AppSidebar />)

    expect(screen.getByRole('link', { name: 'Mis Exámenes' })).toHaveAttribute(
      'href',
      '/student/exams'
    )
    expect(screen.getByRole('link', { name: 'Seguridad' })).toHaveAttribute(
      'href',
      '/settings/security'
    )

    const downloadLink = screen.getByRole('link', { name: /Descarga la App/i })
    expect(downloadLink).toHaveAttribute('href', '/download-app')
    expect(container.querySelector('svg[viewBox="0 0 29 29"]')).toBeNull()

    expect(screen.getByTestId('user-menu-trigger')).toBeInTheDocument()
    expect(screen.getByTestId('logout-button')).toHaveTextContent('Cerrar sesión')
  })

  it('keeps non-student sidebar sections unchanged for teachers', () => {
    mockUseSession.mockReturnValue({
      data: {
        user: {
          id: 'teacher-1',
          name: 'Carlos',
          lastName: 'Ruiz',
          email: 'carlos@lingowow.com',
          image: '',
          roles: [UserRole.TEACHER],
        },
      },
    })

    render(<AppSidebar />)

    expect(screen.getAllByTestId('nav-main').length).toBeGreaterThan(0)
    expect(screen.queryByRole('link', { name: /Descarga la App/i })).not.toBeInTheDocument()
    expect(screen.getByTestId('user-menu-trigger')).toBeInTheDocument()
  })
})
