"use client"

import { useState } from "react"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Trash2, Download, Calendar, Eye, Pencil, FileText, Mic, Mail, Users } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { SpecialMessageForm } from "./special-message-form"
import { VoiceNotePlayer } from "./voice-note-player"
import { FileViewerModal } from "@/components/file-viewer-modal"

interface SpecialMessageCardProps {
  message: any
  onDelete: () => void
  onUpdate: () => void
}

export function SpecialMessageCard({ message, onDelete, onUpdate }: SpecialMessageCardProps) {
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [viewerUrl, setViewerUrl] = useState<string | null>(null)
  const [viewerTitle, setViewerTitle] = useState("")

  const formatDate = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true })
    } catch (error) {
      return "Unknown date"
    }
  }

  const getAttachmentUrl = () => {
    if (!message.attachment_url) return null
    const pbUrl = (process.env.NEXT_PUBLIC_POCKETBASE_URL ?? "http://127.0.0.1:8090").replace(/\/$/, "")
    const filename = Array.isArray(message.attachment_url) ? message.attachment_url[0] : message.attachment_url
    return `${pbUrl}/api/files/${message.collectionId}/${message.id}/${encodeURIComponent(filename)}`
  }

  const getVoiceNoteUrl = () => {
    if (!message.voice_note_url) return null
    const pbUrl = (process.env.NEXT_PUBLIC_POCKETBASE_URL ?? "http://127.0.0.1:8090").replace(/\/$/, "")
    const filename = Array.isArray(message.voice_note_url) ? message.voice_note_url[0] : message.voice_note_url
    return `${pbUrl}/api/files/${message.collectionId}/${message.id}/${encodeURIComponent(filename)}`
  }

  const attachmentUrl = getAttachmentUrl()
  const voiceNoteUrl = getVoiceNoteUrl()

  const handleViewAttachment = () => {
    if (attachmentUrl) {
      setViewerUrl(attachmentUrl)
      setViewerTitle("Message Attachment")
    }
  }

  const handleDownloadAttachment = () => {
    if (attachmentUrl) {
      window.open(attachmentUrl, "_blank")
    }
  }

  return (
    <>
      <Card className="w-full">
        <CardHeader className="pb-3">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                {message.sender?.name?.charAt(0) || "M"}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium">Special Message</p>
                  {message.is_delivered ? (
                    <Badge variant="secondary" className="bg-green-100 text-green-800">
                      Delivered
                    </Badge>
                  ) : message.delivery_trigger === "immediate" ? (
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                      Sent
                    </Badge>
                  ) : message.delivery_trigger === "scheduled" ? (
                    <Badge variant="secondary" className="bg-purple-100 text-purple-800">
                      Scheduled
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                      Pending
                    </Badge>
                  )}
                  {message.delivery_trigger === "scheduled" && message.scheduled_date && (
                    <Badge variant="outline" className="text-xs">
                      {new Date(message.scheduled_date).toLocaleDateString()}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center text-sm text-muted-foreground">
                  <Calendar className="h-3 w-3 mr-1" />
                  <span>Created {formatDate(message.created)}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsViewModalOpen(true)}
                title="View details"
              >
                <Eye className="h-4 w-4" />
              </Button>
              {!message.is_delivered && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsEditModalOpen(true)}
                  title="Edit message"
                >
                  <Pencil className="h-4 w-4" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={onDelete}
                title="Delete message"
              >
                <Trash2 className="h-4 w-4 text-red-500" />
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          <div className="flex items-start gap-2">
            {message.recipient_type === "nominees" ? (
              <Users className="h-4 w-4 text-muted-foreground mt-0.5" />
            ) : (
              <Mail className="h-4 w-4 text-muted-foreground mt-0.5" />
            )}
            <div className="flex-1">
              <p className="text-sm font-medium text-muted-foreground">Recipients:</p>
              <div className="flex flex-wrap gap-1 mt-1">
                {message.recipients && message.recipients.length > 0 ? (
                  message.recipients.map((recipient: any, index: number) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {recipient.name || recipient.email}
                    </Badge>
                  ))
                ) : (
                  <span className="text-sm text-muted-foreground">No recipients</span>
                )}
              </div>
            </div>
          </div>

          <div className="bg-muted/50 rounded-lg p-4">
            <p className="text-sm whitespace-pre-wrap line-clamp-3">{message.message}</p>
          </div>

          {voiceNoteUrl && (
            <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg border border-green-200">
              <Mic className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium text-green-800">Voice note attached</span>
            </div>
          )}

          {attachmentUrl && (
            <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <FileText className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-800 flex-1">File attached</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleViewAttachment}
                className="h-7 text-xs"
              >
                View
              </Button>
            </div>
          )}
        </CardContent>

        {message.is_delivered && (
          <CardFooter className="border-t pt-4">
            <div className="text-sm text-muted-foreground">
              Delivered {formatDate(message.delivered_at)}
            </div>
          </CardFooter>
        )}
      </Card>

      {/* View Details Modal */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Message Details</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-2">Status:</p>
              <div className="flex flex-wrap gap-2">
                {message.is_delivered ? (
                  <Badge className="bg-green-100 text-green-800">
                    Delivered on {new Date(message.delivered_at).toLocaleDateString()}
                  </Badge>
                ) : message.delivery_trigger === "immediate" ? (
                  <Badge className="bg-blue-100 text-blue-800">
                    Sent (Immediate Delivery)
                  </Badge>
                ) : message.delivery_trigger === "scheduled" && message.scheduled_date ? (
                  <Badge className="bg-purple-100 text-purple-800">
                    Scheduled for {new Date(message.scheduled_date).toLocaleString()}
                  </Badge>
                ) : message.delivery_trigger === "after_death" ? (
                  <Badge className="bg-yellow-100 text-yellow-800">
                    Pending (Awaiting Death Confirmation)
                  </Badge>
                ) : (
                  <Badge className="bg-yellow-100 text-yellow-800">
                    Pending
                  </Badge>
                )}
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-muted-foreground mb-2">Recipients:</p>
              <div className="flex flex-wrap gap-2">
                {message.recipients && message.recipients.length > 0 ? (
                  message.recipients.map((recipient: any, index: number) => (
                    <Badge key={index} variant="outline">
                      {recipient.name || recipient.email}
                    </Badge>
                  ))
                ) : (
                  <span className="text-sm text-muted-foreground">No recipients</span>
                )}
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-muted-foreground mb-2">Message:</p>
              <div className="bg-muted/50 rounded-lg p-4">
                <p className="text-sm whitespace-pre-wrap">{message.message}</p>
              </div>
            </div>

            {voiceNoteUrl && (
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-2">Voice Note:</p>
                <VoiceNotePlayer audioUrl={voiceNoteUrl} />
              </div>
            )}

            {attachmentUrl && (
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-2">Attachment:</p>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleViewAttachment} className="flex-1">
                    <Eye className="h-4 w-4 mr-2" />
                    View Attachment
                  </Button>
                  <Button variant="outline" onClick={handleDownloadAttachment}>
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Special Message</DialogTitle>
          </DialogHeader>
          <SpecialMessageForm
            existingMessage={message}
            onSuccess={() => {
              setIsEditModalOpen(false)
              onUpdate()
            }}
            onCancel={() => setIsEditModalOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {/* File Viewer Modal */}
      {viewerUrl && (
        <FileViewerModal
          url={viewerUrl}
          title={viewerTitle}
          onClose={() => setViewerUrl(null)}
        />
      )}
    </>
  )
}
