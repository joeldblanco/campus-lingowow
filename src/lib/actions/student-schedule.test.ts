import { describe, expect, it, vi, beforeEach } from 'vitest'
import { getStudentScheduleData, getUpcomingLesson } from './student-schedule'

const mockAuth = vi.fn()
const mockUserFindUnique = vi.fn()
const mockUserFindMany = vi.fn()
const mockClassBookingFindMany = vi.fn()
const mockClassBookingFindFirst = vi.fn()

vi.mock('@/auth', () => ({
  auth: () => mockAuth(),
}))

vi.mock('@/lib/class-booking-auto-completion', () => ({
  syncAutoCompletedClassBookings: vi.fn(),
}))

vi.mock('@/lib/db', () => ({
  db: {
    user: {
      findUnique: (...args: unknown[]) => mockUserFindUnique(...args),
      findMany: (...args: unknown[]) => mockUserFindMany(...args),
    },
    classBooking: {
      findMany: (...args: unknown[]) => mockClassBookingFindMany(...args),
      findFirst: (...args: unknown[]) => mockClassBookingFindFirst(...args),
    },
  },
}))

vi.mock('@/lib/actions/notifications', () => ({
  notifyClassRescheduled: vi.fn(),
}))

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}))

describe('student-schedule server actions courseId', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockAuth.mockResolvedValue({ user: { id: 'student-1' } })
    mockUserFindUnique.mockResolvedValue({ timezone: 'America/Lima' })
    mockUserFindMany.mockResolvedValue([])
  })

  it('includes courseId on StudentScheduleLesson items from getStudentScheduleData', async () => {
    mockClassBookingFindMany.mockResolvedValue([
      {
        id: 'booking-1',
        teacherId: 'teacher-1',
        day: '2026-12-09',
        timeSlot: '21:00-22:00',
        status: 'CONFIRMED',
        completedAt: null,
        notes: 'Conversación',
        teacher: {
          id: 'teacher-1',
          name: 'Carlos',
          lastName: 'Ruiz',
          email: 'carlos@lingowow.com',
          image: null,
        },
        enrollment: {
          courseId: 'course-1',
          course: {
            id: 'course-1',
            title: 'Inglés B1',
            level: 'B1',
          },
        },
        teacherAttendances: [],
      },
      {
        id: 'booking-trial',
        teacherId: 'teacher-1',
        day: '2026-12-10',
        timeSlot: '21:00-22:00',
        status: 'CONFIRMED',
        completedAt: null,
        notes: null,
        teacher: {
          id: 'teacher-1',
          name: 'Carlos',
          lastName: 'Ruiz',
          email: 'carlos@lingowow.com',
          image: null,
        },
        enrollment: null,
        teacherAttendances: [],
      },
    ])

    const result = await getStudentScheduleData(new Date('2026-12-01'), new Date('2026-12-31'))

    expect(result.success).toBe(true)
    expect(result.data?.lessons[0].courseId).toBe('course-1')
    expect(result.data?.lessons[1].courseId).toBeNull()
  })

  it('includes courseId in getUpcomingLesson result', async () => {
    mockClassBookingFindFirst.mockResolvedValue({
      id: 'booking-next',
      day: '2026-12-09',
      timeSlot: '21:00-22:00',
      notes: 'Gramática',
      teacher: {
        id: 'teacher-1',
        name: 'Carlos',
        lastName: 'Ruiz',
        image: null,
      },
      enrollment: {
        courseId: 'course-next',
        course: {
          id: 'course-next',
          title: 'Inglés B1',
        },
      },
    })

    const result = await getUpcomingLesson()

    expect(result.success).toBe(true)
    expect(result.data?.courseId).toBe('course-next')
  })
})
