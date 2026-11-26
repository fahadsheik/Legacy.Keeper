"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { PlusCircle } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { SpecialMessageForm } from "./special-message-form"
import { SpecialMessageCard } from "./special-message-card"
import { getSpecialMessages, deleteSpecialMessage } from "@/app/actions/special-messages"
import { useSuccessModal } from "@/components/providers/success-modal-provider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface SpecialMessagesClientProps {
  initialMessages: any[]
}

export function SpecialMessagesClient({ initialMessages }: SpecialMessagesClientProps) {
  const [messages, setMessages] = useState<any[]>(initialMessages)
  const [isLoading, setIsLoading] = useState(false)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState("5")
  const { showSuccess, showDeleteConfirm } = useSuccessModal()

  // Pagination logic
  const totalPages = Math.ceil(messages.length / Number(itemsPerPage))
  const startIndex = (currentPage - 1) * Number(itemsPerPage)
  const endIndex = startIndex + Number(itemsPerPage)
  const currentMessages = messages.slice(startIndex, endIndex)

  // Reset to first page when itemsPerPage changes
  const handleItemsPerPageChange = (value: string) => {
    setItemsPerPage(value)
    setCurrentPage(1)
  }

  const fetchMessages = async () => {
    setIsLoading(true)
    try {
      const data = await getSpecialMessages()
      if (Array.isArray(data)) {
        setMessages(data)
      } else {
        console.error("Error fetching messages:", data.error)
      }
    } catch (error) {
      console.error("Error fetching messages:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteMessage = (id: string) => {
    showDeleteConfirm("Are you sure you want to delete this message? This action cannot be undone.", async () => {
      try {
        const result = await deleteSpecialMessage(id)
        if (result.success) {
          setMessages((prev) => prev.filter((m) => m.id !== id))
          showSuccess("Message deleted successfully")
        }
      } catch (error) {
        console.error("Error deleting message:", error)
      }
    })
  }

  const handleMessageCreated = () => {
    fetchMessages()
    setIsCreateModalOpen(false)
  }

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">Special Messages</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Create messages to be delivered to your nominees after your passing
          </p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)} className="bg-[#0a2642] hover:bg-[#0a2642]/90">
          <PlusCircle className="mr-2 h-4 w-4" />
          Create Message
        </Button>
      </div>

      <Alert className="mb-6">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Special messages are only delivered after your trustee confirms your passing. They remain private until that time.
        </AlertDescription>
      </Alert>

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
        </div>
      ) : messages.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed rounded-lg">
          <p className="text-muted-foreground mb-4">No special messages yet</p>
          <Button onClick={() => setIsCreateModalOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Create Your First Message
          </Button>
        </div>
      ) : (
        <>
        <div className="grid grid-cols-1 gap-6">
            {currentMessages.map((message) => (
            <SpecialMessageCard key={message.id} message={message} onDelete={() => handleDeleteMessage(message.id)} onUpdate={fetchMessages} />
          ))}
        </div>
          {/* Pagination Controls */}
          <div className="flex flex-col items-center justify-between gap-4 border-t px-4 py-4 sm:flex-row mt-6">
            <div className="flex items-center gap-2">
              <p className="text-sm text-gray-500">
                Showing {startIndex + 1} to {Math.min(endIndex, messages.length)} of {messages.length} entries
              </p>
              <Select value={itemsPerPage} onValueChange={handleItemsPerPageChange}>
                <SelectTrigger className="h-8 w-[70px]">
                  <SelectValue placeholder="5" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5</SelectItem>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="25">25</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                const pageNumber = i + 1
                return (
                  <Button
                    key={i}
                    variant={currentPage === pageNumber ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentPage(pageNumber)}
                  >
                    {pageNumber}
                  </Button>
                )
              })}
              {totalPages > 5 && <span>...</span>}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages || totalPages === 0}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}

      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Special Message</DialogTitle>
          </DialogHeader>
          <SpecialMessageForm
            onSuccess={handleMessageCreated}
            onCancel={() => setIsCreateModalOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
