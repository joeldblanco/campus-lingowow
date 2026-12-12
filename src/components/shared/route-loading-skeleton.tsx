import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

export interface RouteLoadingSkeletonProps {
  variant?: 'default' | 'public' | 'classroom'
  label?: string
  className?: string
}

export function RouteLoadingSkeleton({
  variant = 'default',
  label = 'Cargando contenido...',
  className,
}: RouteLoadingSkeletonProps) {
  if (variant === 'classroom') {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label={label}
        className={cn(
          'flex h-screen w-full flex-col justify-between bg-[#202124] p-6 text-white',
          className
        )}
      >
        <span className="sr-only">{label}</span>
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48 bg-white/10" />
          <div className="flex items-center gap-3">
            <Skeleton className="h-8 w-24 rounded-full bg-white/10" />
            <Skeleton className="h-8 w-8 rounded-full bg-white/10" />
          </div>
        </div>

        <div className="my-6 grid flex-1 grid-cols-1 gap-4 lg:grid-cols-3">
          <Skeleton className="h-full min-h-[260px] rounded-xl bg-white/10 lg:col-span-2" />
          <div className="flex flex-col gap-4">
            <Skeleton className="h-44 rounded-xl bg-white/10" />
            <Skeleton className="flex-1 rounded-xl bg-white/10" />
          </div>
        </div>

        <div className="flex items-center justify-center gap-4">
          <Skeleton className="h-12 w-12 rounded-full bg-white/10" />
          <Skeleton className="h-12 w-12 rounded-full bg-white/10" />
          <Skeleton className="h-12 w-12 rounded-full bg-white/10" />
          <Skeleton className="h-12 w-28 rounded-full bg-white/10" />
        </div>
      </div>
    )
  }

  if (variant === 'public') {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label={label}
        className={cn('container mx-auto max-w-7xl space-y-10 px-4 py-12', className)}
      >
        <span className="sr-only">{label}</span>
        <div className="mx-auto max-w-2xl space-y-3 text-center">
          <Skeleton className="mx-auto h-10 w-72 sm:w-96" />
          <Skeleton className="mx-auto h-5 w-full max-w-md" />
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Card key={index} className="overflow-hidden">
              <CardHeader className="space-y-2">
                <Skeleton className="h-40 w-full rounded-lg" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
              </CardHeader>
              <CardContent className="space-y-3">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-10 w-full rounded-lg" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={label}
      className={cn('space-y-6 p-6', className)}
    >
      <span className="sr-only">{label}</span>
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Card key={index}>
            <CardHeader className="space-y-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-8 w-20" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-3 w-36" />
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="space-y-2">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </CardContent>
      </Card>
    </div>
  )
}
