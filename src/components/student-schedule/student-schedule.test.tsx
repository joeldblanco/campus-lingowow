import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { StudentSchedule } from './student-schedule'
import type { StudentScheduleLesson } from '@/lib/actions/student-schedule'

const mockPush = vi.fn()
const mockOpenClassroomWindow = vi.fn()
const mockGetStudentScheduleData = vi.fn()
const mockGetUpcomingLesson = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}))

vi.mock('@/lib/open-classroom-window', () => ({
  openClassroomWindow: (url: string) => mockOpenClassroomWindow(url),
}))

vi.mock('@/lib/actions/student-schedule', () => ({
  getStudentScheduleData: (...args: unknown[]) => mockGetStudentScheduleData(...args),
  getUpcomingLesson: (...args: unknown[]) => mockGetUpcomingLesson(...args),
}))

vi.mock('@/components/ui/user-avatar', () => ({
  UserAvatar: () => <div data-testid="user-avatar" />,
}))

vi.mock('@/hooks/use-timezone', () => ({
  useTimezone: () => ({ timezone: 'America/Lima' }),
}))

vi.mock('./student-reschedule-dialog', () => ({
  StudentRescheduleDialog: () => null,
}))

const today = new Date()
const baseLesson: StudentScheduleLesson = {
  id: 'booking-101',
  courseId: 'course-abc',
  courseTitle: 'Inglés B1',
  courseLevel: 'B1',
  teacher: {
    id: 'teacher-1',
    name: 'Carlos',
    lastName: 'Ruiz',
    email: 'carlos@lingowow.com',
    image: null,
  },
  startTime: '16:00',
  endTime: '17:00',
  date: today,
  status: 'in_progress',
  topic: 'Conversación diaria',
  duration: 60,
  color: 'blue',
}

describe('StudentSchedule route handlers', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetStudentScheduleData.mockResolvedValue({
      success: true,
      data: {
        lessons: [baseLesson],
        tutors: [],
        weeklyProgress: { completed: 1, total: 2, percentage: 50 },
      },
    })
    mockGetUpcomingLesson.mockResolvedValue({
      success: true,
      data: {
        id: 'booking-upcoming',
        courseId: 'course-upcoming',
        courseTitle: 'Inglés B1',
        topic: 'Conversación diaria',
        teacher: {
          id: 'teacher-1',
          name: 'Carlos',
          lastName: 'Ruiz',
          image: null,
        },
        startTime: '16:00',
        endTime: '17:00',
        startsIn: '15m',
        date: '2026-12-09',
      },
    })
  })

  it('opens /classroom?classId= and navigates to /my-courses/[courseId] from UpcomingClassCard and WeekView', async () => {
    render(<StudentSchedule />)

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Unirse a Clase/i })).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: /Unirse a Clase/i }))
    expect(mockOpenClassroomWindow).toHaveBeenCalledWith('/classroom?classId=booking-upcoming')

    fireEvent.click(screen.getByRole('button', { name: /Ver Materiales/i }))
    expect(mockPush).toHaveBeenCalledWith('/my-courses/course-upcoming')

    const weekMaterialsBtn = screen.getByRole('button', { name: /^Materiales$/i })
    fireEvent.click(weekMaterialsBtn)
    expect(mockPush).toHaveBeenCalledWith('/my-courses/course-abc')

    const weekJoinBtn = screen.getByRole('button', { name: /^Unirse$/i })
    fireEvent.click(weekJoinBtn)
    expect(mockOpenClassroomWindow).toHaveBeenCalledWith('/classroom?classId=booking-101')
  })

  it('navigates to /my-courses/[courseId] from DayView and LessonDetailsDialog', async () => {
    render(<StudentSchedule />)

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /^Día$/i })).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: /^Día$/i }))

    const materialsButtons = screen.getAllByRole('button', { name: /^Materiales$/i })
    expect(materialsButtons.length).toBeGreaterThanOrEqual(1)
    fireEvent.click(materialsButtons[0])
    expect(mockPush).toHaveBeenCalledWith('/my-courses/course-abc')

    // Open LessonDetailsDialog by clicking the lesson item
    fireEvent.click(screen.getByText(/Tema: Conversación diaria/i))
    await waitFor(() => {
      expect(screen.getByText('Detalles de la Clase')).toBeInTheDocument()
    })

    mockPush.mockClear()
    const dialogMaterialsButtons = screen.getAllByRole('button', { name: /^Materiales$/i })
    fireEvent.click(dialogMaterialsButtons[dialogMaterialsButtons.length - 1])
    expect(mockPush).toHaveBeenCalledWith('/my-courses/course-abc')
  })

  it('falls back to /my-courses when courseId is missing', async () => {
    mockGetUpcomingLesson.mockResolvedValue({
      success: true,
      data: {
        id: 'booking-trial',
        courseId: null,
        courseTitle: 'Clase de prueba',
        topic: 'Evaluación',
        teacher: {
          id: 'teacher-1',
          name: 'Carlos',
          lastName: 'Ruiz',
          image: null,
        },
        startTime: '16:00',
        endTime: '17:00',
        startsIn: '15m',
        date: '2026-12-09',
      },
    })

    render(<StudentSchedule />)

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Ver Materiales/i })).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: /Ver Materiales/i }))
    expect(mockPush).toHaveBeenCalledWith('/my-courses')
  })
})
