import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'

const mockUsePathname = vi.fn(() => '/library')
const mockUseSession = vi.fn<() => { data: unknown }>(() => ({ data: null }))

vi.mock('next/navigation', () => ({
  usePathname: () => mockUsePathname(),
}))

vi.mock('next-auth/react', () => ({
  useSession: () => mockUseSession(),
}))

vi.mock('next/image', () => ({
  default: ({ alt, ...props }: { alt: string; src: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} {...props} />
  ),
}))

vi.mock('@/components/shop/cart/cart-drawer', () => ({
  CartDrawer: () => null,
}))

vi.mock('@/stores/useShopStore', () => ({
  useShopStore: () => ({
    cart: [],
    isCartDrawerOpen: false,
    setCartDrawerOpen: vi.fn(),
  }),
}))

import Header from './header'

describe('Public Header mobile navigation sheet', () => {
  beforeEach(() => {
    mockUsePathname.mockReturnValue('/library')
    mockUseSession.mockReturnValue({ data: null })
  })

  it('renders the Spanish mobile menu trigger on /shop and opens site navigation instead of shop filters', () => {
    mockUsePathname.mockReturnValue('/shop')
    render(<Header />)

    const menuButton = screen.getByRole('button', { name: 'Abrir menú' })
    expect(menuButton).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Toggle filters/i })).not.toBeInTheDocument()

    fireEvent.click(menuButton)

    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByText('Menú')).toBeInTheDocument()

    const expectedLinks = [
      { label: 'Inicio', href: '/' },
      { label: 'Cursos', href: '/courses' },
      { label: 'Método', href: '/method' },
      { label: 'Precios', href: '/shop' },
      { label: 'Biblioteca', href: '/library' },
      { label: 'Contacto', href: '/contact' },
    ]

    for (const { label, href } of expectedLinks) {
      const link = within(dialog).getByRole('link', { name: label })
      expect(link).toHaveAttribute('href', href)
    }

    // Active route highlighting on /shop -> Precios
    expect(within(dialog).getByRole('link', { name: 'Precios' })).toHaveAttribute(
      'aria-current',
      'page'
    )

    // Logged-out CTA buttons inside drawer
    expect(within(dialog).getByRole('link', { name: 'Iniciar Sesión' })).toHaveAttribute(
      'href',
      '/auth/signin'
    )
    expect(within(dialog).getByRole('link', { name: 'Prueba Gratuita' })).toHaveAttribute(
      'href',
      '/demo'
    )
  })

  it('shows Dashboard CTA when a user session is active and closes when a nav link is clicked', () => {
    mockUsePathname.mockReturnValue('/library')
    mockUseSession.mockReturnValue({ data: { user: { id: 'u1', name: 'Ana' } } })

    render(<Header />)
    fireEvent.click(screen.getByRole('button', { name: 'Abrir menú' }))

    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
      'href',
      '/dashboard'
    )
    expect(within(dialog).queryByRole('link', { name: 'Iniciar Sesión' })).not.toBeInTheDocument()

    fireEvent.click(within(dialog).getByRole('link', { name: 'Cursos' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
