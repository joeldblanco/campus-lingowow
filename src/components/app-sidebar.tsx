'use client'

import {
  BarChart3,
  Bell,
  Book,
  BookOpenText,
  Calendar,
  CalendarCog,
  ClipboardList,
  CreditCard,
  DollarSign,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Library,
  LineChart,
  Package,
  PieChart,
  Receipt,
  ScrollText,
  Shapes,
  ShoppingCart,
  Smartphone,
  Store,
  Tag,
  TrendingUp,
  Trophy,
  UserCheck,
  Users,
  UserCog,
  Wallet,
  Zap,
  FolderOpen,
  Video,
} from 'lucide-react'
import * as React from 'react'

import { NavAdmin } from '@/components/nav-admin'
import { NavClasses } from '@/components/nav-classes'
import { NavMain } from '@/components/nav-main'
import { NavUser } from '@/components/nav-user'
import { NavStudent } from '@/components/nav-student'
import CompanySidebarHeader from '@/components/sidebar/company-sidebar-header'
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader } from '@/components/ui/sidebar'
import { NavMessages } from '@/components/nav-messages'
import { hasRole } from '@/lib/utils/roles'
import { UserRole } from '@prisma/client'
import { useSession } from 'next-auth/react'
import Link from 'next/link'

const data = {
  navMain: [
    {
      title: 'Panel de Control',
      url: '/dashboard',
      icon: LayoutDashboard,
      isActive: true,
    },
    {
      title: 'Tienda',
      url: '/shop',
      icon: Store,
    },
    {
      title: 'Actividades',
      url: '/activities',
      icon: Shapes,
    },
    {
      title: 'Biblioteca',
      url: '/library',
      icon: Library,
    },
    {
      title: 'Grabaciones',
      url: '/recordings',
      icon: Video,
    },
  ],
  navStudent: [
    {
      title: 'Mis Exámenes',
      url: '/student/exams',
      icon: ClipboardList,
    },
  ],
  navTeacher: [
    {
      title: 'Mis Ganancias',
      url: '/teacher/earnings',
      icon: DollarSign,
    },
  ],
  navAdmin: [
    {
      title: 'Gestión de Usuarios',
      icon: Users,
      subItems: [
        {
          title: 'Usuarios',
          url: '/admin/users',
          icon: Users,
        },
        {
          title: 'Inscripciones',
          url: '/admin/enrollments',
          icon: UserCheck,
        },
      ],
    },
    {
      title: 'Gestión Académica',
      icon: Book,
      subItems: [
        {
          title: 'Períodos Académicos',
          url: '/admin/academic-periods',
          icon: Calendar,
        },
        {
          title: 'Profesores',
          url: '/admin/teachers',
          icon: UserCog,
        },
        {
          title: 'Cursos',
          url: '/admin/courses',
          icon: BookOpenText,
        },
        {
          title: 'Clases',
          url: '/admin/classes',
          icon: GraduationCap,
        },
        {
          title: 'Calificaciones',
          url: '/admin/grades',
          icon: Trophy,
        },
        {
          title: 'Exámenes',
          url: '/admin/exams',
          icon: FileText,
        },
        {
          title: 'Actividades',
          url: '/admin/activities',
          icon: Shapes,
        },
        {
          title: 'Biblioteca',
          url: '/admin/library',
          icon: Library,
        },
        {
          title: 'Calendario',
          url: '/admin/calendar-settings',
          icon: CalendarCog,
        },
      ],
    },
    {
      title: 'Gestión Comercial',
      icon: ShoppingCart,
      subItems: [
        {
          title: 'Facturas',
          url: '/admin/invoices',
          icon: Receipt,
        },
        {
          title: 'Productos',
          url: '/admin/products',
          icon: Package,
        },
        {
          title: 'Planes',
          url: '/admin/plans',
          icon: CreditCard,
        },
        {
          title: 'Categorías',
          url: '/admin/categories',
          icon: Tag,
        },
        {
          title: 'Características',
          url: '/admin/features',
          icon: Zap,
        },
        {
          title: 'Cupones',
          url: '/admin/coupons',
          icon: Tag,
        },
        {
          title: 'Pagos a Profesores',
          url: '/admin/payments/teachers',
          icon: DollarSign,
        },
        {
          title: 'Finanzas',
          url: '/admin/finance',
          icon: Wallet,
        },
      ],
    },
    {
      title: 'Gestión de Archivos',
      icon: FolderOpen,
      url: '/admin/files',
    },
    {
      title: 'Analytics',
      icon: BarChart3,
      subItems: [
        {
          title: 'Dashboard',
          url: '/admin/analytics',
          icon: LayoutDashboard,
        },
        {
          title: 'Ingresos',
          url: '/admin/analytics/revenue',
          icon: TrendingUp,
        },
        {
          title: 'Gastos',
          url: '/admin/analytics/expenses',
          icon: Wallet,
        },
        {
          title: 'Productos',
          url: '/admin/analytics/products',
          icon: PieChart,
        },
        {
          title: 'Profesores',
          url: '/admin/analytics/teachers',
          icon: GraduationCap,
        },
        {
          title: 'Estudiantes',
          url: '/admin/analytics/students',
          icon: Users,
        },
        {
          title: 'Proyecciones',
          url: '/admin/analytics/projections',
          icon: LineChart,
        },
        {
          title: 'Avanzado',
          url: '/admin/analytics/advanced',
          icon: BarChart3,
        },
      ],
    },
    {
      title: 'Comunicaciones',
      icon: Bell,
      subItems: [
        {
          title: 'Notificaciones Masivas',
          url: '/admin/notifications',
          icon: Bell,
        },
      ],
    },
    {
      title: 'Registro de Actividad',
      icon: ScrollText,
      url: '/admin/audit-logs',
    },
  ],
  navEditor: [
    {
      title: 'Gestión de Contenido',
      icon: Book,
      subItems: [
        {
          title: 'Biblioteca',
          url: '/admin/library',
          icon: Library,
        },
      ],
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { data: session } = useSession()
  const placeholderUser = {
    id: 'guest',
    name: 'Anónimo',
    email: 'usuario@ejemplo.com',
    image: '',
    lastName: '',
    roles: [UserRole.GUEST] as UserRole[],
  }

  let user = placeholderUser

  if (session?.user) {
    user = {
      id: session.user.id ?? placeholderUser.id,
      name: session.user.name ?? placeholderUser.name,
      email: session.user.email ?? placeholderUser.email,
      image: session.user.image ?? placeholderUser.image,
      lastName: session.user.lastName || '',
      roles: session.user.roles ?? placeholderUser.roles,
    }
  }

  const isStudent = hasRole(user.roles, UserRole.STUDENT)
  const isAdmin = user.roles.includes(UserRole.ADMIN)
  const isTeacher = hasRole(user.roles, UserRole.TEACHER)
  const showStudentSidebar = isStudent && !isAdmin && !isTeacher

  return (
    <Sidebar collapsible="icon" {...props} data-tour="sidebar">
      <SidebarHeader>
        <CompanySidebarHeader />
      </SidebarHeader>
      <SidebarContent>
        {showStudentSidebar ? (
          <NavStudent />
        ) : (
          <>
            <NavMain items={data.navMain} />
            <NavMessages />
            {isStudent && <NavClasses />}
            {isStudent && <NavMain items={data.navStudent} />}
            {isTeacher && <NavMain items={data.navTeacher} />}
            {isAdmin && <NavAdmin sections={data.navAdmin} />}
            {hasRole(user.roles, UserRole.EDITOR) && !isAdmin && (
              <NavAdmin sections={data.navEditor} />
            )}
          </>
        )}
      </SidebarContent>
      <SidebarFooter>
        {showStudentSidebar && (
          <div className="group-data-[collapsible=icon]:hidden mx-2 mb-1 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/70 dark:border-slate-800/80 hover:border-primary/40 transition-colors font-nunito">
            <Link
              href="/download-app"
              className="flex items-center gap-3 px-3 py-2.5 text-left w-full"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Smartphone className="h-4 w-4" />
              </div>
              <div className="flex min-w-0 flex-col">
                <span className="font-semibold text-xs text-slate-800 dark:text-slate-200 truncate">
                  Descarga la App
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-tight truncate">
                  Disponible para móvil
                </span>
              </div>
            </Link>
          </div>
        )}
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  )
}
