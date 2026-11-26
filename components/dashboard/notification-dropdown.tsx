"use client"

import { useState, useEffect, useRef } from "react"
import { Bell, X, CheckCheck, Trash2, Clock } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  getNotifications,
  type Notification,
  markAllNotificationsRead,
  deleteNotification,
  markNotificationAsRead,
} from "@/app/actions/notifications"
import { resendInvitation } from "@/app/actions/nominees"
import { verifyInvitation } from "@/app/actions/nominees"
import { useToast } from "@/components/ui/use-toast"
import Link from "next/link"
import { useBodyScrollLock } from "@/hooks/use-body-scroll-lock"
import { useTouchDevice } from "@/hooks/use-touch-device"

function timeAgo(dateStr: string) {
  if (!dateStr) return ""
  const diff = Date.now() - new Date(dateStr).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return "just now"
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

function NotificationItem({
  notification,
  onDelete,
  onResend,
  onInviteAction,
  inviteLoading,
  isTouch,
}: {
  notification: Notification
  onDelete: (id: string) => void
  onResend: (nomineeId: string) => void
  onInviteAction: (notif: Notification, action: "accept" | "reject") => void
  inviteLoading: "accept" | "reject" | null
  isTouch: boolean
}) {
  const isUnread = !notification.read
  const isInvite = notification.type === "invitation_received"
  const alreadyResponded =
    notification.data?.status === "accepted" || notification.data?.status === "rejected"

  return (
    <div
      className={cn(
        "group relative flex gap-3 rounded-xl px-4 py-3 transition-colors",
        isUnread ? "bg-blue-50/60" : "bg-white hover:bg-gray-50"
      )}
    >
      {/* Unread dot */}
      {isUnread && (
        <span className="absolute left-1.5 top-4 h-1.5 w-1.5 rounded-full bg-blue-500" />
      )}

      {/* Icon */}
      <div className={cn(
        "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm",
        notification.type === "nominee_request" ? "bg-amber-100 text-amber-600" :
        notification.type === "invitation_sent" ? "bg-blue-100 text-blue-600" :
        notification.type === "invitation_received" ? "bg-green-100 text-green-600" :
        "bg-gray-100 text-gray-500"
      )}>
        <Bell className="h-4 w-4" />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 leading-snug">
          {notification.title || "Notification"}
        </p>
        {notification.message && (
          <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{notification.message}</p>
        )}

        {/* Action buttons */}
        <div className="mt-2 flex flex-wrap gap-2">
          {notification.type === "invitation_sent" && notification.data?.nomineeId && (
            <>
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs"
                onClick={() => onResend(notification.data!.nomineeId!)}
              >
                Resend
              </Button>
              <Link href="/dashboard/nominees">
                <Button size="sm" variant="secondary" className="h-7 text-xs">View</Button>
              </Link>
            </>
          )}

          {/* Inline accept/reject for invitation_received */}
          {isInvite && !alreadyResponded && (
            <>
              <Button
                size="sm"
                className="h-7 text-xs bg-green-600 hover:bg-green-700 text-white"
                disabled={!!inviteLoading}
                onClick={() => onInviteAction(notification, "accept")}
              >
                {inviteLoading === "accept" ? "Accepting…" : "Accept"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="h-7 text-xs border-red-300 text-red-600 hover:bg-red-50"
                disabled={!!inviteLoading}
                onClick={() => onInviteAction(notification, "reject")}
              >
                {inviteLoading === "reject" ? "Declining…" : "Decline"}
              </Button>
              {notification.data?.invitationLink && (
                <Link href={notification.data.invitationLink}>
                  <Button size="sm" variant="ghost" className="h-7 text-xs text-gray-500">Details</Button>
                </Link>
              )}
            </>
          )}

          {isInvite && alreadyResponded && (
            <span className={cn(
              "text-xs font-medium px-2 py-0.5 rounded-full",
              notification.data?.status === "accepted"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-600"
            )}>
              {notification.data?.status === "accepted" ? "✓ Accepted" : "✕ Declined"}
            </span>
          )}
        </div>

        <p className="mt-1.5 flex items-center gap-1 text-[11px] text-gray-400">
          <Clock className="h-3 w-3" />
          {timeAgo(notification.createdAt)}
        </p>
      </div>

      {/* Delete button - Always visible on touch devices, hover-visible on desktop */}
      <button
        className={cn(
          "absolute right-3 top-3 rounded p-1 text-gray-300 transition-opacity hover:bg-gray-100 hover:text-red-400 min-w-[44px] min-h-[44px] flex items-center justify-center",
          isTouch ? "opacity-100" : "opacity-0 group-hover:opacity-100"
        )}
        onClick={() => onDelete(notification.id)}
        aria-label="Delete notification"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}

export function NotificationDropdown() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState<"new" | "all">("new")
  const [inviteLoading, setInviteLoading] = useState<Record<string, "accept" | "reject" | null>>({})
  const { toast } = useToast()
  const panelRef = useRef<HTMLDivElement>(null)
  const isTouch = useTouchDevice()
  
  // Lock body scroll when notification panel is open
  useBodyScrollLock(open);

  const fetchNotifications = async () => {
    setLoading(true)
    try {
      const all = await getNotifications()
      setNotifications(all)
    } catch {}
    finally { setLoading(false) }
  }

  useEffect(() => {
    fetchNotifications()
    const interval = setInterval(fetchNotifications, 2 * 60 * 1000)
    return () => clearInterval(interval)
  }, [])

  // Close on outside click
  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [open])

  const unreadCount = notifications.filter(n => !n.read).length
  const newNotifs = notifications.filter(n => !n.read)
  const allNotifs = notifications

  const handleDelete = async (id: string) => {
    const result = await deleteNotification(id)
    if (result.success) {
      setNotifications(prev => prev.filter(n => n.id !== id))
    } else {
      toast({ title: "Error", description: "Failed to delete notification.", variant: "destructive" })
    }
  }

  const handleResend = async (nomineeId: string) => {
    const result = await resendInvitation(nomineeId)
    if (result.success) {
      toast({ title: "Invitation resent", description: "Resent successfully." })
      fetchNotifications()
    } else {
      toast({ title: "Error", description: `Failed: ${result.error}`, variant: "destructive" })
    }
  }

  const handleInviteAction = async (notif: Notification, action: "accept" | "reject") => {
    const token = notif.data?.invitationToken
    if (!token) {
      const link = notif.data?.invitationLink
      if (link) window.location.href = link
      return
    }
    setInviteLoading((prev) => ({ ...prev, [notif.id]: action }))
    try {
      const result = await verifyInvitation(token, action)
      if (result.success) {
        setNotifications((prev) =>
          prev.map((n) =>
            n.id === notif.id
              ? { ...n, read: true, data: { ...n.data, status: action === "accept" ? "accepted" : "rejected" } }
              : n
          )
        )
        await markNotificationAsRead(notif.id)
        toast({
          title: action === "accept" ? "Invitation accepted" : "Invitation declined",
          description:
            action === "accept"
              ? "You are now a nominee. The owner has been notified."
              : "You have declined the nomination.",
        })
      } else {
        toast({ title: "Error", description: result.error, variant: "destructive" })
      }
    } catch {
      toast({ title: "Something went wrong", variant: "destructive" })
    } finally {
      setInviteLoading((prev) => ({ ...prev, [notif.id]: null }))
    }
  }

  const displayed = tab === "new" ? newNotifs : allNotifs

  return (
    <>
      {/* Bell trigger - Minimum 44x44px touch target */}
      <button
        className="relative rounded-full p-2 text-gray-500 hover:bg-gray-100 min-w-[44px] min-h-[44px] flex items-center justify-center"
        onClick={() => setOpen(v => !v)}
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <Badge className="absolute -top-1 -right-1 px-1.5 py-0.5 text-xs bg-red-500 text-white" variant="destructive">
            {unreadCount}
          </Badge>
        )}
      </button>

      {/* Backdrop + modal */}
      {open && (
        <div
          className="fixed inset-0 z-[9998] flex items-start justify-center pt-20"
          style={{ backdropFilter: "blur(4px)", backgroundColor: "rgba(0,0,0,0.2)" }}
        >
          <div
            ref={panelRef}
            className="relative w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-gray-100 flex flex-col overflow-hidden"
            style={{ maxHeight: "75vh" }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-[#0a2642]" />
                <h2 className="text-base font-semibold text-gray-900">Notifications</h2>
                {unreadCount > 0 && (
                  <span className="rounded-full bg-red-500 px-2 py-0.5 text-xs font-medium text-white">
                    {unreadCount}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600"
                    onClick={async () => {
                      await markAllNotificationsRead()
                      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
                    }}
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark all read
                  </button>
                )}
                <button
                  className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                  onClick={() => setOpen(false)}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-100 px-5">
              <button
                onClick={() => setTab("new")}
                className={cn(
                  "py-3 text-sm font-medium border-b-2 mr-6 transition-colors",
                  tab === "new"
                    ? "border-[#0a2642] text-[#0a2642]"
                    : "border-transparent text-gray-400 hover:text-gray-600"
                )}
              >
                New
                {newNotifs.length > 0 && (
                  <span className="ml-1.5 rounded-full bg-blue-100 px-1.5 py-0.5 text-xs text-blue-600">
                    {newNotifs.length}
                  </span>
                )}
              </button>
              <button
                onClick={() => setTab("all")}
                className={cn(
                  "py-3 text-sm font-medium border-b-2 transition-colors",
                  tab === "all"
                    ? "border-[#0a2642] text-[#0a2642]"
                    : "border-transparent text-gray-400 hover:text-gray-600"
                )}
              >
                All
                <span className="ml-1.5 rounded-full bg-gray-100 px-1.5 py-0.5 text-xs text-gray-500">
                  {allNotifs.length}
                </span>
              </button>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              {loading ? (
                <div className="flex items-center justify-center py-12 text-sm text-gray-400">
                  Loading...
                </div>
              ) : displayed.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 gap-2">
                  <Bell className="h-8 w-8 text-gray-200" />
                  <p className="text-sm text-gray-400">
                    {tab === "new" ? "No new notifications" : "No notifications yet"}
                  </p>
                </div>
              ) : (
                displayed.map(n => (
                  <NotificationItem
                    key={n.id}
                    notification={n}
                    onDelete={handleDelete}
                    onResend={handleResend}
                    onInviteAction={handleInviteAction}
                    inviteLoading={inviteLoading[n.id] ?? null}
                    isTouch={isTouch}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
