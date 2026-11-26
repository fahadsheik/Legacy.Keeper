"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Mail, AlertCircle } from "lucide-react"
import { getUsersWithPendingMessages } from "@/app/actions/special-messages"
import { DeathConfirmationDialog } from "./death-confirmation-dialog"

interface UserWithMessages {
  userId: string
  userName: string
  userEmail: string
  pendingMessagesCount: number
}

interface TrusteePendingMessagesProps {
  initialUsers: UserWithMessages[]
}

export function TrusteePendingMessages({ initialUsers }: TrusteePendingMessagesProps) {
  const [users, setUsers] = useState<UserWithMessages[]>(initialUsers)
  const [loading, setLoading] = useState(false)
  const [selectedUser, setSelectedUser] = useState<UserWithMessages | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  const loadUsers = async () => {
    setLoading(true)
    const result = await getUsersWithPendingMessages()
    if (result.success) {
      setUsers(result.data)
    }
    setLoading(false)
  }

  const handleConfirmDeath = (user: UserWithMessages) => {
    setSelectedUser(user)
    setDialogOpen(true)
  }

  const handleSuccess = () => {
    loadUsers()
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Pending Special Messages</CardTitle>
          <CardDescription>Loading...</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  if (users.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Pending Special Messages</CardTitle>
          <CardDescription>
            Users with undelivered special messages
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Mail className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-sm text-muted-foreground">
              No users have pending special messages at this time.
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Pending Special Messages</CardTitle>
          <CardDescription>
            Users with undelivered special messages that require death confirmation
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {users.map((user) => (
              <div
                key={user.userId}
                className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold">{user.userName}</h4>
                    <Badge variant="secondary">
                      {user.pendingMessagesCount} message{user.pendingMessagesCount !== 1 ? "s" : ""}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{user.userEmail}</p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => handleConfirmDeath(user)}
                  className="ml-4"
                >
                  <AlertCircle className="h-4 w-4 mr-2" />
                  Confirm Death & Deliver
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {selectedUser && (
        <DeathConfirmationDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          userId={selectedUser.userId}
          userName={selectedUser.userName}
          pendingMessagesCount={selectedUser.pendingMessagesCount}
          onSuccess={handleSuccess}
        />
      )}
    </>
  )
}
