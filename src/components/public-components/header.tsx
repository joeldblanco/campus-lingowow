'use client'

import { useEffect, useState } from 'react'
import { CartDrawer } from '@/components/shop/cart/cart-drawer'
import { useShopStore } from '@/stores/useShopStore'
import { Menu, ShoppingCart } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useSession } from 'next-auth/react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const PUBLIC_NAV_LINKS = [
  { href: '/', label: 'Inicio' },
  { href: '/courses', label: 'Cursos' },
  { href: '/method', label: 'Método' },
  { href: '/shop', label: 'Precios' },
  { href: '/library', label: 'Biblioteca' },
  { href: '/contact', label: 'Contacto' },
] as const

const isNavLinkActive = (pathname: string, href: string) => {
  if (href === '/') {
    return pathname === '/'
  }
  return pathname === href || pathname.startsWith(`${href}/`)
}

const Header = ({ compactOnMobile = false }: { compactOnMobile?: boolean }) => {
  const { data: session } = useSession()
  const pathname = usePathname() ?? ''
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { cart, isCartDrawerOpen, setCartDrawerOpen } = useShopStore()

  useEffect(() => {
    setMobileMenuOpen(false)
  }, [pathname])

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 py-4">
        <div className="flex items-center gap-2">
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="md:hidden"
                aria-label="Abrir menú"
              >
                <Menu className="h-5 w-5" />
                <span className="sr-only">Abrir menú</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex w-[85%] max-w-[320px] flex-col p-0 gap-0">
              <SheetHeader className="border-b px-4 py-4 text-left">
                <SheetTitle>Menú</SheetTitle>
                <SheetDescription className="sr-only">
                  Navegación principal del sitio
                </SheetDescription>
              </SheetHeader>
              <nav aria-label="Navegación principal" className="flex flex-1 flex-col gap-1 p-4">
                {PUBLIC_NAV_LINKS.map((link) => {
                  const active = isNavLinkActive(pathname, link.href)
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'rounded-lg px-3 py-2.5 text-base font-medium transition-colors',
                        active
                          ? 'bg-primary/10 text-primary font-semibold'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                      )}
                    >
                      {link.label}
                    </Link>
                  )
                })}
              </nav>
              <div className="mt-auto flex flex-col gap-2 border-t p-4">
                {!session ? (
                  <>
                    <Button asChild variant="outline" className="w-full">
                      <Link href="/auth/signin" onClick={() => setMobileMenuOpen(false)}>
                        Iniciar Sesión
                      </Link>
                    </Button>
                    <Button asChild className="w-full">
                      <Link href="/demo" onClick={() => setMobileMenuOpen(false)}>
                        Prueba Gratuita
                      </Link>
                    </Button>
                  </>
                ) : (
                  <Button asChild className="w-full">
                    <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                      Dashboard
                    </Link>
                  </Button>
                )}
              </div>
            </SheetContent>
          </Sheet>

          <Link href="/" className="flex items-center gap-2">
            <Image
              src="/branding/logo.png"
              alt="Lingowow"
              width={32}
              height={32}
              className="h-8 w-8 rounded-lg"
            />
            <span className={cn('text-xl font-bold', compactOnMobile && 'hidden sm:inline')}>
              Lingowow
            </span>
          </Link>
        </div>
        <nav className="hidden md:flex items-center gap-6">
          {PUBLIC_NAV_LINKS.map((link) => {
            const active = isNavLinkActive(pathname, link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'text-sm font-medium hover:underline',
                  active && 'text-primary font-semibold'
                )}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>
        <div className={cn('flex items-center gap-2 sm:gap-4', compactOnMobile && 'gap-2 sm:gap-4')}>
          {!session ? (
            <>
              <Link
                href="/auth/signin"
                className="hidden sm:inline-flex text-sm font-medium hover:underline"
              >
                <Button variant="outline" size="sm">
                  Iniciar Sesión
                </Button>
              </Link>
              <Link href="/demo" className="text-sm font-medium hover:underline">
                <Button size="sm">Prueba Gratuita</Button>
              </Link>
            </>
          ) : (
            <Link href="/dashboard" className="text-sm font-medium hover:underline">
              <Button size="sm">Dashboard</Button>
            </Link>
          )}
          <>
            <Button
              variant="outline"
              size="icon"
              className="relative"
              aria-label="Carrito de compras"
              onClick={() => setCartDrawerOpen(true)}
            >
              <ShoppingCart className="h-5 w-5" />
              {cart.length > 0 && (
                <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs">
                  {cart.length}
                </Badge>
              )}
            </Button>
            <CartDrawer
              open={isCartDrawerOpen}
              onOpenChange={setCartDrawerOpen}
              suggestedProducts={[]}
            />
          </>
        </div>
      </div>
    </header>
  )
}

export default Header
