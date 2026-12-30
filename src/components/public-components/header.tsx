'use client'

import { useState } from 'react'
import { MobileFilterSheet } from '@/components/filters/mobile-filter-sheet'
import { CartDrawer } from '@/components/shop/cart/cart-drawer'
import { useShopStore } from '@/stores/useShopStore'
import { Menu, ShoppingCart } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useSession } from 'next-auth/react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const NAV_LINKS = [
  { href: '/', label: 'Inicio' },
  { href: '/courses', label: 'Cursos' },
  { href: '/method', label: 'Método' },
  { href: '/shop', label: 'Precios' },
  { href: '/library', label: 'Biblioteca', highlight: true },
  { href: '/contact', label: 'Contacto' },
] as const

const Header = ({ compactOnMobile = false }: { compactOnMobile?: boolean }) => {
  const { data: session } = useSession()
  const pathname = usePathname() ?? ''
  const isShopRoute = pathname.startsWith('/shop')
  const { cart, isCartDrawerOpen, setCartDrawerOpen } = useShopStore()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const cartAriaLabel =
    cart.length > 0
      ? `Carrito de compras (${cart.length} ${cart.length === 1 ? 'artículo' : 'artículos'})`
      : 'Carrito de compras'

  const isActiveLink = (href: string) => {
    if (href === '/') return pathname === '/'
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between gap-2 py-4">
        <div className="flex items-center gap-2 min-w-0">
          {isShopRoute && <MobileFilterSheet />}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <Image
              src="/branding/logo.png"
              alt="Lingowow"
              width={32}
              height={32}
              className="h-8 w-8 rounded-lg shrink-0"
            />
            <span className={cn('text-xl font-bold whitespace-nowrap', compactOnMobile && 'hidden sm:inline')}>
              Lingowow
            </span>
          </Link>
        </div>

        <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActiveLink(item.href) ? 'page' : undefined}
              className={cn(
                'text-sm font-medium hover:underline',
                'highlight' in item && item.highlight && 'text-primary'
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className={cn('flex items-center gap-2 md:gap-4 shrink-0', compactOnMobile && 'gap-2 sm:gap-4')}>
          <div className="hidden md:flex items-center gap-4">
            {!session ? (
              <>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/auth/signin">Iniciar Sesión</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link href="/demo">Prueba Gratuita</Link>
                </Button>
              </>
            ) : (
              <Button size="sm" asChild>
                <Link href="/dashboard">Dashboard</Link>
              </Button>
            )}
          </div>

          <Button
            variant="outline"
            size="icon"
            className="relative"
            aria-label={cartAriaLabel}
            onClick={() => setCartDrawerOpen(true)}
          >
            <ShoppingCart className="h-5 w-5" aria-hidden="true" />
            {cart.length > 0 && (
              <Badge
                aria-hidden="true"
                className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
              >
                {cart.length}
              </Badge>
            )}
          </Button>
          <CartDrawer
            open={isCartDrawerOpen}
            onOpenChange={setCartDrawerOpen}
            suggestedProducts={[]}
          />

          <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="md:hidden"
                aria-label="Abrir menú de navegación"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="flex flex-col gap-0 p-0 w-3/4 max-w-[300px] sm:max-w-sm"
            >
              <SheetHeader className="border-b px-5 py-4 text-left">
                <SheetTitle className="text-base font-bold">Menú de navegación</SheetTitle>
              </SheetHeader>

              <nav
                aria-label="Navegación móvil"
                className="flex-1 overflow-y-auto px-3 py-4"
              >
                <ul className="space-y-1">
                  {NAV_LINKS.map((item) => {
                    const active = isActiveLink(item.href)
                    const isHighlighted = 'highlight' in item && item.highlight
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          aria-current={active ? 'page' : undefined}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className={cn(
                            'block rounded-xl px-3.5 py-3 text-[15px] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
                            active
                              ? 'bg-primary/10 text-primary font-semibold'
                              : isHighlighted
                                ? 'text-primary font-semibold hover:bg-primary/10'
                                : 'text-foreground/80 font-medium hover:bg-accent hover:text-accent-foreground'
                          )}
                        >
                          {item.label}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </nav>

              <div className="border-t p-4 flex flex-col gap-2.5 bg-background">
                {!session ? (
                  <>
                    <Button variant="outline" size="lg" className="w-full" asChild>
                      <Link
                        href="/auth/signin"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Iniciar Sesión
                      </Link>
                    </Button>
                    <Button size="lg" className="w-full" asChild>
                      <Link
                        href="/demo"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Prueba Gratuita
                      </Link>
                    </Button>
                  </>
                ) : (
                  <Button size="lg" className="w-full" asChild>
                    <Link
                      href="/dashboard"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      Dashboard
                    </Link>
                  </Button>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}

export default Header
