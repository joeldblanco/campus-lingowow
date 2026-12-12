'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import * as Sentry from '@sentry/nextjs'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export interface RouteErrorFallbackProps {
  error: Error & { digest?: string }
  reset: () => void
  homeHref?: string
  homeLabel?: string
  title?: string
  description?: string
  className?: string
}

export function RouteErrorFallback({
  error,
  reset,
  homeHref = '/',
  homeLabel = 'Ir al inicio',
  title = 'No pudimos cargar esta sección',
  description = 'Ocurrió un problema inesperado al cargar esta página. Intenta de nuevo o vuelve al inicio.',
  className,
}: RouteErrorFallbackProps) {
  useEffect(() => {
    Sentry.captureException(error)
  }, [error])

  return (
    <div
      className={cn(
        'flex min-h-[60vh] w-full flex-1 items-center justify-center p-6',
        className
      )}
    >
      <Card className="w-full max-w-md rounded-xl border bg-card py-0 shadow-sm">
        <CardContent className="p-8 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertTriangle className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="mb-2 text-xl font-semibold tracking-tight text-foreground">
            {title}
          </h1>
          <p className="mb-6 text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
          <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              type="button"
              onClick={() => reset()}
              className="w-full gap-2 sm:w-auto"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Reintentar
            </Button>
            <Button
              variant="outline"
              asChild
              className="w-full sm:w-auto"
            >
              <Link href={homeHref}>{homeLabel}</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
