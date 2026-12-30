'use client'

import { useState, useEffect, useTransition } from 'react'
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  ExternalLink,
  UserPlus,
  UserCheck,
  FileText,
  Upload,
  Star,
  ClipboardList,
  Coins,
  CreditCard,
  CheckSquare,
  Clock,
  XCircle,
  CalendarDays,
  Video,
  Megaphone,
  User,
  LucideIcon
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { NotificationType } from '@prisma/client'
import {
  getUserNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from '@/lib/actions/notifications'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import Link from 'next/link'

interface Notification {
  id: string
  type: NotificationType
  title: string
  message: string
  link: string | null
  isRead: boolean
  createdAt: Date
}

const notificationTypeConfig: Record<
  NotificationType,
  { icon: LucideIcon; color: string }
> = {
  NEW_ENROLLMENT: { icon: UserPlus, color: 'bg-blue-500' },
  ENROLLMENT_CONFIRMED: { icon: UserCheck, color: 'bg-green-500' },
  TASK_ASSIGNED: { icon: FileText, color: 'bg-purple-500' },
  TASK_SUBMITTED: { icon: Upload, color: 'bg-indigo-500' },
  TASK_GRADED: { icon: Star, color: 'bg-yellow-500' },
  EXAM_ASSIGNED: { icon: ClipboardList, color: 'bg-violet-500' },
  PAYMENT_RECEIVED: { icon: Coins, color: 'bg-emerald-500' },
  PAYMENT_CONFIRMED: { icon: CreditCard, color: 'bg-green-500' },
  TEACHER_PAYMENT_CONFIRMED: { icon: CheckSquare, color: 'bg-teal-500' },
  CLASS_REMINDER: { icon: Clock, color: 'bg-orange-500' },
  CLASS_CANCELLED: { icon: XCircle, color: 'bg-red-500' },
  CLASS_RESCHEDULED: { icon: CalendarDays, color: 'bg-amber-500' },
  RECORDING_READY: { icon: Video, color: 'bg-blue-600' },
  SYSTEM_ANNOUNCEMENT: { icon: Megaphone, color: 'bg-slate-500' },
  ACCOUNT_UPDATE: { icon: User, color: 'bg-gray-500' },
}

export function NotificationDropdown() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isOpen, setIsOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  const fetchNotifications = async () => {
    const [notifResult, countResult] = await Promise.all([
      getUserNotifications(20),
      getUnreadNotificationCount(),
    ])

    if (notifResult.success && notifResult.data) {
      setNotifications(notifResult.data as Notification[])
    }
    if (countResult.success) {
      setUnreadCount(countResult.count)
    }
  }

  useEffect(() => {
    fetchNotifications()
    
    // Polling cada 30 segundos para nuevas notificaciones
    const interval = setInterval(fetchNotifications, 30000)
    return () => clearInterval(interval)
  }, [])

  const handleMarkAsRead = (notificationId: string) => {
    startTransition(async () => {
      const result = await markNotificationAsRead(notificationId)
      if (result.success) {
        setNotifications((prev) =>
          prev.map((n) =>
            n.id === notificationId ? { ...n, isRead: true } : n
          )
        )
        setUnreadCount((prev) => Math.max(0, prev - 1))
      }
    })
  }

  const handleMarkAllAsRead = () => {
    startTransition(async () => {
      const result = await markAllNotificationsAsRead()
      if (result.success) {
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
        setUnreadCount(0)
      }
    })
  }

  const handleDelete = (notificationId: string) => {
    startTransition(async () => {
      const result = await deleteNotification(notificationId)
      if (result.success) {
        const notification = notifications.find((n) => n.id === notificationId)
        setNotifications((prev) => prev.filter((n) => n.id !== notificationId))
        if (notification && !notification.isRead) {
          setUnreadCount((prev) => Math.max(0, prev - 1))
        }
      }
    })
  }

  const notificationsAriaLabel =
    unreadCount > 0
      ? `Notificaciones (${unreadCount} ${unreadCount === 1 ? 'no leída' : 'no leídas'})`
      : 'Notificaciones'

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={notificationsAriaLabel}
        >
          <Bell className="h-5 w-5" aria-hidden="true" />
          {unreadCount > 0 && (
            <Badge
              aria-hidden="true"
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Notificaciones</span>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-auto p-1 text-xs text-muted-foreground hover:text-foreground"
              onClick={handleMarkAllAsRead}
              disabled={isPending}
            >
              <CheckCheck className="h-3 w-3 mr-1" />
              Marcar todas como leídas
            </Button>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <ScrollArea className="h-[400px]">
          {notifications.length === 0 ? (
            <div className="p-4 text-center text-muted-foreground">
              <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No tienes notificaciones</p>
            </div>
          ) : (
            notifications.map((notification) => {
              const config = notificationTypeConfig[notification.type]
              return (
                <div
                  key={notification.id}
                  className={cn(
                    'p-3 border-b last:border-b-0 hover:bg-muted/50 transition-colors',
                    !notification.isRead && 'bg-muted/30'
                  )}
                >
                  <div className="flex gap-3">
                    <div
                      className={cn(
                        'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white text-sm',
                        config.color
                      )}
                    >
                      <config.icon className="h-4 w-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={cn(
                            'text-sm font-medium truncate',
                            !notification.isRead && 'font-semibold'
                          )}
                        >
                          {notification.title}
                        </p>
                        {!notification.isRead && (
                          <div className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0 mt-1.5" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                        {notification.message}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(notification.createdAt), {
                            addSuffix: true,
                            locale: es,
                          })}
                        </span>
                        <div className="flex items-center gap-1">
                          {notification.link && (
                            <Link href={notification.link}>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                onClick={() => {
                                  if (!notification.isRead) {
                                    handleMarkAsRead(notification.id)
                                  }
                                  setIsOpen(false)
                                }}
                              >
                                <ExternalLink className="h-3 w-3" />
                              </Button>
                            </Link>
                          )}
                          {!notification.isRead && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() => handleMarkAsRead(notification.id)}
                              disabled={isPending}
                            >
                              <Check className="h-3 w-3" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-destructive hover:text-destructive"
                            onClick={() => handleDelete(notification.id)}
                            disabled={isPending}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </ScrollArea>
        {notifications.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild className="cursor-pointer">
              <Link
                href="/dashboard/notifications"
                className="w-full text-center text-sm text-muted-foreground hover:text-foreground"
                onClick={() => setIsOpen(false)}
              >
                Ver todas las notificaciones
              </Link>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
