import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { UserRole } from '@prisma/client'
import ClassroomPage from './page'

const mockSearchParams = vi.fn()
const mockSetCurrentClass = vi.fn()
const mockGetClassroomData = vi.fn()

vi.mock('next/navigation', () => ({
  useSearchParams: () => mockSearchParams(),
}))

vi.mock('next-auth/react', () => ({
  useSession: () => ({
    data: {
      user: {
        id: 'student-1',
        name: 'María',
        roles: [UserRole.STUDENT],
      },
    },
  }),
}))

vi.mock('@/context/current-class', () => ({
  useCurrentClass: () => ({
    currentClassId: null,
    setCurrentClass: mockSetCurrentClass,
  }),
}))

vi.mock('@/hooks/use-timezone', () => ({
  useTimezone: () => ({ timezone: 'America/Lima' }),
}))

vi.mock('@/lib/actions/dashboard', () => ({
  getClassroomData: (...args: unknown[]) => mockGetClassroomData(...args),
}))

vi.mock('@/lib/utils/class-access', () => ({
  validateClassAccess: () => ({ canAccess: true, reason: '' }),
  shouldRemainInClassroom: () => true,
}))

vi.mock('@/lib/actions/audit-log', () => ({
  trackEvent: vi.fn(),
}))

vi.mock('@/components/classroom/student-classroom-layout', () => ({
  StudentClassroomLayout: ({ classId, bookingId }: { classId: string; bookingId: string }) => (
    <div data-testid="student-classroom-layout">
      {classId}:{bookingId}
    </div>
  ),
}))

vi.mock('@/components/classroom/teacher-classroom-layout', () => ({
  TeacherClassroomLayout: () => <div data-testid="teacher-classroom-layout" />,
}))

describe('ClassroomPage query parameter handling', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetClassroomData.mockImplementation(async (id: string) => ({
      studentId: 'student-1',
      teacherId: 'teacher-1',
      studentName: 'María',
      studentImage: null,
      teacherName: 'Carlos',
      teacherImage: null,
      courseName: 'Inglés B1',
      lessonName: 'Conversación',
      bookingId: id,
      dayUTC: '2026-12-09',
      timeSlotUTC: '16:00-17:00',
      day: '2026-12-09',
      timeSlot: '16:00-17:00',
    }))
  })

  it('loads the booking when classId is provided', async () => {
    mockSearchParams.mockReturnValue(new URLSearchParams('classId=booking-123'))

    render(<ClassroomPage />)

    await waitFor(() => {
      expect(screen.getByTestId('student-classroom-layout')).toHaveTextContent(
        'booking-123:booking-123'
      )
    })
    expect(mockSetCurrentClass).toHaveBeenCalledWith('booking-123')
    expect(mockGetClassroomData).toHaveBeenCalledWith('booking-123', 'student-1')
    expect(screen.queryByText('Selecciona una clase')).not.toBeInTheDocument()
  })

  it('accepts lessonId as a fallback query parameter for legacy links', async () => {
    mockSearchParams.mockReturnValue(new URLSearchParams('lessonId=booking-legacy'))

    render(<ClassroomPage />)

    await waitFor(() => {
      expect(screen.getByTestId('student-classroom-layout')).toHaveTextContent(
        'booking-legacy:booking-legacy'
      )
    })
    expect(mockSetCurrentClass).toHaveBeenCalledWith('booking-legacy')
    expect(mockGetClassroomData).toHaveBeenCalledWith('booking-legacy', 'student-1')
    expect(screen.queryByText('Selecciona una clase')).not.toBeInTheDocument()
  })
})
