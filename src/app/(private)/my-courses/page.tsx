import { Suspense } from 'react'
import { auth } from '@/auth'
import { getCoursesForPublicView } from '@/lib/actions/courses'
import { CoursesContainer } from '@/components/courses/courses-container'
import { CoursesLoadingSkeleton } from '@/components/courses/courses-loading-skeleton'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Mis Cursos | Lingowow',
  description: 'Explora nuestros cursos de idiomas y comienza tu aprendizaje',
}

async function CoursesList() {
  const session = await auth()
  const courses = await getCoursesForPublicView(session?.user?.id)

  return <CoursesContainer courses={courses} isAuthenticated={!!session?.user} />
}

export default function CoursesPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Cursos Disponibles</h1>
        <p className="text-gray-600">
          Explora nuestros cursos de idiomas y comienza tu aprendizaje
        </p>
      </div>

      <Suspense fallback={<CoursesLoadingSkeleton />}>
        <CoursesList />
      </Suspense>
    </div>
  )
}
