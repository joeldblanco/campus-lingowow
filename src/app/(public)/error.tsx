'use client'

import { RouteErrorFallback } from '@/components/shared/route-error-fallback'

export default function PublicError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <RouteErrorFallback
      error={error}
      reset={reset}
      homeHref="/"
      homeLabel="Ir al inicio"
    />
  )
}
