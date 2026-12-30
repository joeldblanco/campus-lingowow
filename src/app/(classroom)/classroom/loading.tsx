import { RouteLoadingSkeleton } from '@/components/shared/route-loading-skeleton'

export default function ClassroomLoading() {
  return (
    <RouteLoadingSkeleton
      variant="classroom"
      label="Preparando el aula..."
    />
  )
}
