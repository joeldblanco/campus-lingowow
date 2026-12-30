'use client'

import AdminDashboard from '@/components/dashboard/admin-dashboard'
import { DashboardSkeleton } from '@/components/dashboard/dashboard-skeleton'
import GuestDashboard from '@/components/dashboard/guest-dashboard'
import StudentDashboard from '@/components/dashboard/student-dashboard'
import TeacherDashboard from '@/components/dashboard/teacher-dashboard'
import { FetchErrorAlert } from '@/components/shared/fetch-error-alert'
import { getAdminDashboardStats, getTeacherDashboardStats } from '@/lib/actions/dashboard'
import type { AdminDashboardData, TeacherDashboardData } from '@/types/dashboard'
import { UserRole } from '@prisma/client'
import { useSession } from 'next-auth/react'
import { useCallback, useEffect, useState } from 'react'

const Dashboard = () => {
  const { data: session, status } = useSession()
  const [adminData, setAdminData] = useState<AdminDashboardData | null>(null)
  const [teacherData, setTeacherData] = useState<TeacherDashboardData | null>(null)
  const [statsError, setStatsError] = useState<string | null>(null)

  // Cargar datos del dashboard según el rol
  const loadDashboardData = useCallback(async () => {
    if (!session?.user) return

    setStatsError(null)
    try {
      if (session.user.roles.includes(UserRole.ADMIN)) {
        const data = await getAdminDashboardStats()
        setAdminData(data)
      } else if (session.user.roles.includes(UserRole.TEACHER) && session.user.id) {
        const data = await getTeacherDashboardStats(session.user.id)
        setTeacherData(data)
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error)
      setStatsError(
        'No pudimos cargar las estadísticas del panel. Por favor, intenta de nuevo.'
      )
    }
  }, [session])

  useEffect(() => {
    loadDashboardData()
  }, [loadDashboardData])

  if (status === 'loading') {
    return <DashboardSkeleton />
  }

  const userRoles = session?.user?.roles

  // Renderizar el dashboard según el rol
  return (
    <div className="p-6 space-y-6">
      {statsError && (
        <FetchErrorAlert
          title="No pudimos cargar los datos del panel"
          description={statsError}
          onRetry={loadDashboardData}
        />
      )}
      {userRoles?.includes(UserRole.ADMIN) && <AdminDashboard dashboardData={adminData} />}
      {userRoles?.includes(UserRole.TEACHER) && <TeacherDashboard dashboardData={teacherData} />}
      {userRoles?.includes(UserRole.STUDENT) && <StudentDashboard />}
      {userRoles?.includes(UserRole.GUEST) && <GuestDashboard />}
    </div>
  )
}

export default Dashboard
