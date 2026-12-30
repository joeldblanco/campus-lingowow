'use client'

import { RouteErrorFallback } from '@/components/shared/route-error-fallback'

export default function PrivateError({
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
      homeHref="/dashboard"
      homeLabel="Ir al inicio"
    />
  )
}
