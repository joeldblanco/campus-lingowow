'use client'

import { TeacherClassroomLayout } from '@/components/classroom/teacher-classroom-layout'
import { StudentClassroomLayout } from '@/components/classroom/student-classroom-layout'
import { useCurrentClass } from '@/context/current-class'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { getClassroomData } from '@/lib/actions/dashboard'
import { validateClassAccess, shouldRemainInClassroom } from '@/lib/utils/class-access'
import { useTimezone } from '@/hooks/use-timezone'
import { UserRole } from '@prisma/client'
import { Clock } from 'lucide-react'
import { trackEvent } from '@/lib/actions/audit-log'

type ClassroomData = {
  studentId: string
  teacherId: string
  studentName: string
  studentImage: string | null
  teacherName: string
  teacherImage: string | null
  courseName: string
  lessonName: string
  bookingId: string
  dayUTC: string
  timeSlotUTC: string
  day: string
  timeSlot: string
}

export default function ClassroomPage() {
  const searchParams = useSearchParams()
  const { currentClassId, setCurrentClass } = useCurrentClass()
  const { data: session } = useSession()
  const { timezone } = useTimezone()
  const [classroomData, setClassroomData] = useState<ClassroomData | null>(null)
  const [loading, setLoading] = useState(true)
  const [accessValidation, setAccessValidation] = useState<ReturnType<
    typeof validateClassAccess
  > | null>(null)
  // Una vez que el usuario entra a una clase activa, no se le debe expulsar
  // porque el reloj cruce la hora de fin: el aula solo se cierra manualmente.
  const [hasJoined, setHasJoined] = useState(false)

  const urlClassId = searchParams.get('classId') || searchParams.get('lessonId')
  const effectiveClassId = urlClassId || currentClassId
  const isTeacher = session?.user?.roles?.includes(UserRole.TEACHER) || false

  // Sincronizar el ID de la URL con el estado global
  useEffect(() => {
    if (urlClassId) {
      setCurrentClass(urlClassId)
    }
  }, [urlClassId, setCurrentClass])

  // Cargar datos de la clase
  useEffect(() => {
    const loadClassroomData = async () => {
      if (effectiveClassId && session?.user?.id) {
        setLoading(true)
        try {
          const data = await getClassroomData(effectiveClassId, session.user.id)
          setClassroomData(data)

          // Validar acceso a la clase usando datos UTC y timezone del usuario
          const validation = validateClassAccess(data.dayUTC, data.timeSlotUTC, isTeacher, timezone)
          setAccessValidation(validation)
        } catch (error) {
          console.error('Error cargando datos del aula:', error)
        } finally {
          setLoading(false)
        }
      } else {
        setLoading(false)
      }
    }

    loadClassroomData()
  }, [effectiveClassId, session?.user?.id, isTeacher, timezone])

  // Registrar ingreso y salida del aula
  useEffect(() => {
    if (!classroomData || !session?.user?.id || !hasJoined) return

    const role = isTeacher ? 'profesor' : 'estudiante'
    trackEvent({
      action: 'CLASSROOM_JOIN',
      category: 'CLASSROOM',
      description: `${role} ingresó al aula: ${classroomData.courseName}`,
      metadata: {
        classId: effectiveClassId,
        courseName: classroomData.courseName,
        lessonName: classroomData.lessonName,
        bookingId: classroomData.bookingId,
        role,
      },
    })

    const handleBeforeUnload = () => {
      // Usar sendBeacon para asegurar que se envíe al salir
      navigator.sendBeacon(
        '/api/audit-log',
        new Blob([JSON.stringify({
          action: 'CLASSROOM_LEAVE',
          category: 'CLASSROOM',
          description: `${role} salió del aula: ${classroomData.courseName}`,
          metadata: {
            classId: effectiveClassId,
            courseName: classroomData.courseName,
            bookingId: classroomData.bookingId,
            role,
          },
        })], { type: 'application/json' })
      )
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
      // También trackear al desmontar el componente (navegación SPA)
      trackEvent({
        action: 'CLASSROOM_LEAVE',
        category: 'CLASSROOM',
        description: `${role} salió del aula: ${classroomData.courseName}`,
        metadata: {
          classId: effectiveClassId,
          courseName: classroomData.courseName,
          bookingId: classroomData.bookingId,
          role,
        },
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classroomData?.bookingId, hasJoined])

  // Marcar que el usuario ya entró al aula. A partir de aquí permanece dentro
  // aunque la hora de fin pase: el cierre del aula es siempre manual.
  useEffect(() => {
    if (accessValidation?.canAccess) {
      setHasJoined(true)
    }
  }, [accessValidation?.canAccess])

  // Actualizar validación cada segundo y recargar cuando llegue la hora
  useEffect(() => {
    if (!classroomData) return

    const interval = setInterval(() => {
      const validation = validateClassAccess(
        classroomData.dayUTC,
        classroomData.timeSlotUTC,
        isTeacher,
        timezone
      )
      setAccessValidation(validation)

      // Si la clase ya puede accederse, recargar la página
      if (validation.canAccess && accessValidation && !accessValidation.canAccess) {
        window.location.reload()
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [classroomData, isTeacher, accessValidation, timezone])

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center h-screen bg-[#202124]">
        <div className="text-center">
          <div className="text-lg font-medium text-white">Cargando aula virtual...</div>
          <div className="text-sm text-white/60">Preparando tu clase</div>
        </div>
      </div>
    )
  }

  if (!effectiveClassId) {
    return (
      <div className="flex flex-1 items-center justify-center h-screen bg-[#202124]">
        <div className="text-center">
          <div className="text-lg font-medium text-white">Selecciona una clase</div>
          <div className="text-sm text-white/60">
            Elige una clase desde el panel de control o la barra lateral
          </div>
        </div>
      </div>
    )
  }

  if (!classroomData) {
    return (
      <div className="flex flex-1 items-center justify-center h-screen bg-[#202124]">
        <div className="text-center">
          <div className="text-lg font-medium text-white">Clase no encontrada</div>
          <div className="text-sm text-white/60">
            La clase seleccionada no existe o no tienes acceso a ella
          </div>
        </div>
      </div>
    )
  }

  // Validar acceso basado en horario. Si el usuario ya entró (hasJoined), no se
  // le expulsa aunque la clase haya pasado su hora de fin: el aula solo se cierra
  // manualmente. La compuerta solo bloquea a quien aún no ha entrado (clase no
  // iniciada, o ya finalizada antes de abrir el aula).
  if (accessValidation && !shouldRemainInClassroom(accessValidation.canAccess, hasJoined)) {
    return (
      <div className="flex flex-1 items-center justify-center h-screen bg-[#202124]">
        <div className="bg-[#292a2d] p-8 rounded-lg shadow-md max-w-md w-full text-center">
          <Clock className="h-16 w-16 mx-auto mb-4 text-blue-400" />
          <h1 className="text-2xl font-bold mb-4 text-white">{classroomData.courseName}</h1>
          <p className="text-lg font-medium mb-2 text-white/80">{classroomData.lessonName}</p>
          <p className="text-white/60 mb-6">{accessValidation.reason}</p>
          <div className="text-sm text-white/50">
            {isTeacher ? (
              <p>Como profesor, podrás acceder 10 minutos antes de la clase.</p>
            ) : (
              <p>Podrás acceder cuando la clase comience.</p>
            )}
          </div>
        </div>
      </div>
    )
  }

  // Render Teacher Layout
  if (isTeacher) {
    return (
      <div data-testid="teacher-dashboard">
        <TeacherClassroomLayout
          classId={effectiveClassId}
          studentId={classroomData.studentId}
          teacherId={classroomData.teacherId}
          courseName={classroomData.courseName}
          lessonName={classroomData.lessonName}
          bookingId={classroomData.bookingId}
          day={classroomData.dayUTC}
          timeSlot={classroomData.timeSlotUTC}
          currentUserName={session?.user?.name || 'Profesor'}
        />
      </div>
    )
  }

  // Render Student Layout (Default)
  return (
    <div data-testid="student-dashboard">
      <StudentClassroomLayout
        classId={effectiveClassId}
        studentId={classroomData.studentId}
        teacherId={classroomData.teacherId}
        courseName={classroomData.courseName}
        lessonName={classroomData.lessonName}
        bookingId={classroomData.bookingId}
        day={classroomData.dayUTC}
        timeSlot={classroomData.timeSlotUTC}
        currentUserName={session?.user?.name || 'Estudiante'}
      />
    </div>
  )
}
