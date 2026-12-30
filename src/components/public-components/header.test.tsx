import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Header from './header'

const { useSession, usePathname, useShopStore } = vi.hoisted(() => ({
  useSession: vi.fn(),
  usePathname: vi.fn(),
  useShopStore: vi.fn(),
}))

vi.mock('next-auth/react', () => ({ useSession }))
vi.mock('next/navigation', () => ({ usePathname }))
vi.mock('next/image', () => ({
  default: (props: React.ImgHTMLAttributes<HTMLImageElement>) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img {...props} alt={props.alt ?? ''} />
  ),
}))
vi.mock('@/stores/useShopStore', () => ({ useShopStore }))
vi.mock('@/components/shop/cart/cart-drawer', () => ({
  CartDrawer: () => null,
}))
vi.mock('@/components/filters/mobile-filter-sheet', () => ({
  MobileFilterSheet: () => <button type="button">Filters</button>,
}))

describe('Header accessibility and mobile Sheet drawer', () => {
  const setCartDrawerOpen = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    useSession.mockReturnValue({ data: null })
    usePathname.mockReturnValue('/')
    useShopStore.mockReturnValue({
      cart: [],
      isCartDrawerOpen: false,
      setCartDrawerOpen,
    })
  })

  it('provides accessible names for cart and mobile menu triggers and avoids nested button inside link', () => {
    const { container } = render(<Header />)

    expect(
      screen.getByRole('button', { name: 'Carrito de compras' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Abrir menú de navegación' })
    ).toBeInTheDocument()

    // No <button> nested inside <a>
    expect(container.querySelectorAll('a button')).toHaveLength(0)

    // Auth actions render as native links
    expect(
      screen.getByRole('link', { name: 'Iniciar Sesión' })
    ).toHaveAttribute('href', '/auth/signin')
    expect(
      screen.getByRole('link', { name: 'Prueba Gratuita' })
    ).toHaveAttribute('href', '/demo')
  })

  it('announces cart item count in the cart button accessible name when cart is non-empty', () => {
    useShopStore.mockReturnValue({
      cart: [{ id: '1' }, { id: '2' }],
      isCartDrawerOpen: false,
      setCartDrawerOpen,
    })

    render(<Header />)

    expect(
      screen.getByRole('button', { name: 'Carrito de compras (2 artículos)' })
    ).toBeInTheDocument()
  })

  it('opens the right-side mobile Sheet drawer with all 6 links and auth actions, and closes on link click or Escape', () => {
    render(<Header />)

    const trigger = screen.getByRole('button', {
      name: 'Abrir menú de navegación',
    })
    fireEvent.click(trigger)

    const dialog = screen.getByRole('dialog', { name: 'Menú de navegación' })
    expect(dialog).toBeInTheDocument()

    const expectedLinks = [
      ['Inicio', '/'],
      ['Cursos', '/courses'],
      ['Método', '/method'],
      ['Precios', '/shop'],
      ['Biblioteca', '/library'],
      ['Contacto', '/contact'],
      ['Iniciar Sesión', '/auth/signin'],
      ['Prueba Gratuita', '/demo'],
    ]

    for (const [label, href] of expectedLinks) {
      expect(within(dialog).getByRole('link', { name: label })).toHaveAttribute(
        'href',
        href
      )
    }

    // No nested <button> inside <a> in the drawer either
    expect(dialog.querySelectorAll('a button')).toHaveLength(0)

    // Clicking a link closes the drawer
    fireEvent.click(within(dialog).getByRole('link', { name: 'Cursos' }))
    expect(
      screen.queryByRole('dialog', { name: 'Menú de navegación' })
    ).not.toBeInTheDocument()

    // Re-open and close with Escape
    fireEvent.click(trigger)
    expect(
      screen.getByRole('dialog', { name: 'Menú de navegación' })
    ).toBeInTheDocument()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(
      screen.queryByRole('dialog', { name: 'Menú de navegación' })
    ).not.toBeInTheDocument()
  })

  it('renders Dashboard link as a single native link for authenticated sessions', () => {
    useSession.mockReturnValue({
      data: { user: { name: 'Estudiante' } },
    })

    const { container } = render(<Header />)

    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
      'href',
      '/dashboard'
    )
    expect(container.querySelectorAll('a button')).toHaveLength(0)

    fireEvent.click(
      screen.getByRole('button', { name: 'Abrir menú de navegación' })
    )
    const dialog = screen.getByRole('dialog', { name: 'Menú de navegación' })
    expect(within(dialog).getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
      'href',
      '/dashboard'
    )
  })
})
