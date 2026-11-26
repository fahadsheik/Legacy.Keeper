"use client";

import { useState, useTransition } from "react";
import { Bell, Search, Trash2, CheckCircle, Mail, Eye, ExternalLink, UserCheck, Shield, AlertCircle, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import {
  markNotificationAsRead,
  markAllNotificationsRead,
  deleteNotification as deleteNotificationAction,
} from "@/app/actions/notifications";
import { verifyInvitation } from "@/app/actions/nominees";
import type { Notification } from "@/app/actions/notifications";

interface NotificationsClientProps {
  notifications: Notification[];
}

const TYPE_ICON: Record<string, React.ReactNode> = {
  invitation_received: <UserCheck className="h-4 w-4" />,
  invitation_sent: <Mail className="h-4 w-4" />,
  alert: <AlertCircle className="h-4 w-4" />,
  nominee_request: <UserCheck className="h-4 w-4" />,
  nominee_request_sent: <Mail className="h-4 w-4" />,
  system: <Info className="h-4 w-4" />,
};

const TYPE_COLOR: Record<string, string> = {
  invitation_received: "bg-blue-100 text-blue-700",
  invitation_sent: "bg-indigo-100 text-indigo-700",
  alert: "bg-amber-100 text-amber-700",
  nominee_request: "bg-purple-100 text-purple-700",
  nominee_request_sent: "bg-purple-100 text-purple-700",
  system: "bg-gray-100 text-gray-600",
};

const TYPE_LABEL: Record<string, string> = {
  invitation_received: "Invitation",
  invitation_sent: "Sent",
  alert: "Alert",
  nominee_request: "Request",
  nominee_request_sent: "Request",
  system: "System",
};

export function NotificationsClient({ notifications: initial }: NotificationsClientProps) {
  const [notifications, setNotifications] = useState<Notification[]>(initial);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  // Track which invitation notifications are being acted on
  const [inviteLoading, setInviteLoading] = useState<Record<string, "accept" | "reject" | null>>({});
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const router = useRouter();

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filtered = notifications.filter((n) => {
    const q = search.toLowerCase();
    const matchSearch = n.title.toLowerCase().includes(q) || n.message.toLowerCase().includes(q);
    const matchType = filterType === "all" || n.type === filterType;
    const matchStatus =
      filterStatus === "all" ||
      (filterStatus === "unread" && !n.read) ||
      (filterStatus === "read" && n.read);
    return matchSearch && matchType && matchStatus;
  });

  const markRead = (id: string) => {
    // Optimistically update local state
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    // Update in database
    startTransition(async () => {
      await markNotificationAsRead(id);
      // Refresh to ensure consistency
      router.refresh();
    });
  };

  const markAllRead = () => {
    // Optimistically update local state
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    // Update in database
    startTransition(async () => {
      await markAllNotificationsRead();
      // Refresh to ensure consistency
      router.refresh();
    });
    toast({ title: "All notifications marked as read" });
  };

  const remove = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    startTransition(() => deleteNotificationAction(id));
    toast({ title: "Notification removed" });
  };

  const clearRead = () => {
    const readIds = notifications.filter((n) => n.read).map((n) => n.id);
    setNotifications((prev) => prev.filter((n) => !n.read));
    startTransition(async () => {
      for (const id of readIds) await deleteNotificationAction(id);
    });
    toast({ title: "Read notifications cleared" });
  };

  // Handle inline accept/reject for invitation_received notifications
  const handleInviteAction = async (notif: Notification, action: "accept" | "reject") => {
    const token = notif.data?.invitationToken;
    if (!token) {
      // No token — redirect to the invitation link
      const link = notif.data?.invitationLink;
      if (link) router.push(link);
      return;
    }

    setInviteLoading((prev) => ({ ...prev, [notif.id]: action }));
    try {
      const result = await verifyInvitation(token, action);
      if (result.success) {
        // Mark notification as read and update its data to reflect the response
        setNotifications((prev) =>
          prev.map((n) =>
            n.id === notif.id
              ? { ...n, read: true, data: { ...n.data, status: action === "accept" ? "accepted" : "rejected" } }
              : n
          )
        );
        markRead(notif.id);
        toast({
          title: action === "accept" ? "Invitation accepted" : "Invitation declined",
          description:
            action === "accept"
              ? "You are now a nominee. The owner has been notified."
              : "You have declined the nomination.",
        });
        router.refresh();
      } else {
        toast({ title: "Error", description: result.error, variant: "destructive" });
      }
    } catch {
      toast({ title: "Something went wrong", variant: "destructive" });
    } finally {
      setInviteLoading((prev) => ({ ...prev, [notif.id]: null }));
    }
  };

  // Handle inline approve/decline for debt/loan approval notifications
  const handleDebtLoanAction = async (notif: Notification, action: "approve" | "reject") => {
    const approvalToken = notif.data?.approvalToken;
    if (!approvalToken) {
      toast({ title: "Error", description: "Approval token not found", variant: "destructive" });
      return;
    }

    setInviteLoading((prev) => ({ ...prev, [notif.id]: action }));
    try {
      // Call the debt/loan approval API
      const appUrl = window.location.origin;
      const url = `${appUrl}/debt-loan-approval?token=${approvalToken}&action=${action}`;
      const response = await fetch(url, { method: "GET" });
      
      if (response.ok) {
        // Mark notification as read and update its data to reflect the response
        setNotifications((prev) =>
          prev.map((n) =>
            n.id === notif.id
              ? { ...n, read: true, data: { ...n.data, status: action === "approve" ? "approved" : "rejected" } }
              : n
          )
        );
        markRead(notif.id);
        toast({
          title: action === "approve" ? "Debt/Loan Approved" : "Debt/Loan Declined",
          description:
            action === "approve"
              ? "The debt/loan entry has been approved and locked."
              : "You have declined this debt/loan entry.",
        });
        router.refresh();
      } else {
        const data = await response.json();
        toast({ title: "Error", description: data.error || "Failed to process request", variant: "destructive" });
      }
    } catch {
      toast({ title: "Something went wrong", variant: "destructive" });
    } finally {
      setInviteLoading((prev) => ({ ...prev, [notif.id]: null }));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-gray-500 text-sm">Stay updated with your latest activities</p>
        </div>
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-gray-400" />
          <Badge variant={unreadCount > 0 ? "default" : "secondary"}>{unreadCount} unread</Badge>
        </div>
      </div>

      <div className="bg-white rounded-xl border shadow-sm">
        {/* Toolbar */}
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <div>
            <p className="font-semibold text-gray-800">All Notifications</p>
            <p className="text-xs text-gray-500">Manage and view all your notifications</p>
          </div>
          <div className="flex gap-2">
            {unreadCount > 0 && (
              <Button variant="outline" size="sm" onClick={markAllRead} disabled={isPending}>
                <CheckCircle className="h-4 w-4 mr-1.5" /> Mark All Read
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={clearRead} disabled={isPending}>
              <Trash2 className="h-4 w-4 mr-1.5" /> Clear Read
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 px-6 py-4 border-b bg-gray-50">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search notifications…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-white"
            />
          </div>
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-full sm:w-44 bg-white">
              <SelectValue placeholder="All types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="invitation_received">Invitations</SelectItem>
              <SelectItem value="alert">Alerts</SelectItem>
              <SelectItem value="nominee_request">Requests</SelectItem>
              <SelectItem value="system">System</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-full sm:w-36 bg-white">
              <SelectValue placeholder="All status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="unread">Unread</SelectItem>
              <SelectItem value="read">Read</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* List */}
        <div className="divide-y">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
              <Bell className="h-12 w-12 mb-3 text-gray-200" />
              <p className="font-medium text-gray-500">No notifications found</p>
              <p className="text-sm mt-1">
                {search || filterType !== "all" || filterStatus !== "all"
                  ? "Try adjusting your filters."
                  : "You're all caught up!"}
              </p>
            </div>
          ) : (
            filtered.map((notif) => {
              const isInvite = notif.type === "invitation_received";
              const isDebtLoanApproval = notif.data?.type === "debt_loan_approval";
              const alreadyResponded = notif.data?.status === "accepted" || notif.data?.status === "rejected" || notif.data?.status === "approved";
              const actionLoading = inviteLoading[notif.id];
              const inviteLink = notif.data?.invitationLink;

              return (
                <div
                  key={notif.id}
                  className={`flex items-start gap-4 px-6 py-4 transition-colors ${
                    !notif.read ? "bg-blue-50/60" : "hover:bg-gray-50"
                  }`}
                >
                  {/* Icon */}
                  <div
                    className={`mt-0.5 shrink-0 rounded-full p-2 ${
                      TYPE_COLOR[notif.type] ?? "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {TYPE_ICON[notif.type] ?? <Bell className="h-4 w-4" />}
                  </div>

                  {/* Body */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className={`text-sm font-semibold ${!notif.read ? "text-gray-900" : "text-gray-700"}`}>
                          {notif.title}
                        </p>
                        <p className="text-sm text-gray-500 mt-0.5">{notif.message}</p>

                        {/* Inline accept/reject for invitation_received */}
                        {isInvite && !alreadyResponded && (
                          <div className="flex gap-2 mt-3">
                            <Button
                              size="sm"
                              className="h-7 text-xs bg-green-600 hover:bg-green-700 text-white"
                              disabled={!!actionLoading}
                              onClick={() => handleInviteAction(notif, "accept")}
                            >
                              {actionLoading === "accept" ? "Accepting…" : "Accept"}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs border-red-300 text-red-600 hover:bg-red-50"
                              disabled={!!actionLoading}
                              onClick={() => handleInviteAction(notif, "reject")}
                            >
                              {actionLoading === "reject" ? "Declining…" : "Decline"}
                            </Button>
                            {inviteLink && (
                              <Button size="sm" variant="ghost" className="h-7 text-xs text-gray-500" asChild>
                                <Link href={inviteLink}>View Details</Link>
                              </Button>
                            )}
                          </div>
                        )}

                        {/* Inline approve/decline for debt/loan approval */}
                        {isDebtLoanApproval && !alreadyResponded && (
                          <div className="flex gap-2 mt-3">
                            <Button
                              size="sm"
                              className="h-7 text-xs bg-green-600 hover:bg-green-700 text-white"
                              disabled={!!actionLoading}
                              onClick={() => handleDebtLoanAction(notif, "approve")}
                            >
                              {actionLoading === "approve" ? "Approving…" : "Approve"}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs border-red-300 text-red-600 hover:bg-red-50"
                              disabled={!!actionLoading}
                              onClick={() => handleDebtLoanAction(notif, "reject")}
                            >
                              {actionLoading === "reject" ? "Declining…" : "Decline"}
                            </Button>
                          </div>
                        )}

                        {/* Already responded badge */}
                        {isInvite && alreadyResponded && (
                          <span
                            className={`inline-block mt-2 text-xs font-medium px-2 py-0.5 rounded-full ${
                              notif.data?.status === "accepted"
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-600"
                            }`}
                          >
                            {notif.data?.status === "accepted" ? "✓ Accepted" : "✕ Declined"}
                          </span>
                        )}

                        {/* Already responded badge for debt/loan */}
                        {isDebtLoanApproval && alreadyResponded && (
                          <span
                            className={`inline-block mt-2 text-xs font-medium px-2 py-0.5 rounded-full ${
                              notif.data?.status === "approved"
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-600"
                            }`}
                          >
                            {notif.data?.status === "approved" ? "✓ Approved" : "✕ Declined"}
                          </span>
                        )}

                        <div className="flex items-center gap-3 mt-2">
                          <span className="text-xs text-gray-400">
                            {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true })}
                          </span>
                          <Badge variant="outline" className="text-xs py-0">
                            {TYPE_LABEL[notif.type] ?? notif.type}
                          </Badge>
                          {!notif.read && (
                            <span className="h-1.5 w-1.5 rounded-full bg-blue-500 inline-block" />
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1 shrink-0">
                        {notif.data?.invitationLink && !isInvite && (
                          <Button variant="ghost" size="icon" className="h-7 w-7" asChild>
                            <Link href={notif.data.invitationLink}>
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Link>
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          title={notif.read ? "Mark unread" : "Mark read"}
                          onClick={() => markRead(notif.id)}
                          disabled={notif.read}
                        >
                          {notif.read ? (
                            <Mail className="h-3.5 w-3.5 text-gray-400" />
                          ) : (
                            <Eye className="h-3.5 w-3.5 text-blue-500" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-gray-400 hover:text-red-500"
                          onClick={() => remove(notif.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {filtered.length > 0 && (
          <div className="px-6 py-3 border-t text-center">
            <p className="text-xs text-gray-400">
              Showing {filtered.length} of {notifications.length} notifications
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
