"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Download, FileText, Mic, Calendar, User, Eye } from "lucide-react"
import { useRouter } from "next/navigation"
import { VoiceNotePlayer } from "./voice-note-player"
import { FileViewerModal } from "@/components/file-viewer-modal"
import { formatDistanceToNow } from "date-fns"
import { getSpecialMessageForViewing, markMessageAsRead } from "@/app/actions/special-messages"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface SpecialMessageViewerProps {
  messageId: string
}

export function SpecialMessageViewer({ messageId }: SpecialMessageViewerProps) {
  const router = useRouter()
  const [message, setMessage] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [viewerUrl, setViewerUrl] = useState<string | null>(null)
  const [viewerTitle, setViewerTitle] = useState("")

  useEffect(() => {
    loadMessage()
  }, [messageId])

  const loadMessage = async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await getSpecialMessageForViewing(messageId)
      if (result.success && result.data) {
        setMessage(result.data)
        // Mark as read
        await markMessageAsRead(messageId)
      } else {
        setError(result.error || "Failed to load message")
      }
    } catch (e) {
      setError("An error occurred while loading the message")
    } finally {
      setLoading(false)
    }
  }

  const getAttachmentUrl = () => {
    if (!message?.attachment_url) return null
    const pbUrl = (process.env.NEXT_PUBLIC_POCKETBASE_URL ?? "http://127.0.0.1:8090").replace(/\/$/, "")
    const filename = Array.isArray(message.attachment_url) ? message.attachment_url[0] : message.attachment_url
    return `${pbUrl}/api/files/${message.collectionId}/${message.id}/${encodeURIComponent(filename)}`
  }

  const getVoiceNoteUrl = () => {
    if (!message?.voice_note_url) return null
    const pbUrl = (process.env.NEXT_PUBLIC_POCKETBASE_URL ?? "http://127.0.0.1:8090").replace(/\/$/, "")
    const filename = Array.isArray(message.voice_note_url) ? message.voice_note_url[0] : message.voice_note_url
    return `${pbUrl}/api/files/${message.collectionId}/${message.id}/${encodeURIComponent(filename)}`
  }

  const formatDate = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true })
    } catch (error) {
      return "Unknown date"
    }
  }

  const handleDownloadAttachment = () => {
    const url = getAttachmentUrl()
    if (url) {
      window.open(url, "_blank")
    }
  }

  const handleViewAttachment = () => {
    const url = getAttachmentUrl()
    if (url) {
      setViewerUrl(url)
      setViewerTitle("Message Attachment")
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto py-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
        </div>
      </div>
    )
  }

  if (error || !message) {
    return (
      <div className="container mx-auto py-6">
        <Button variant="ghost" onClick={() => router.back()} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <Alert variant="destructive">
          <AlertDescription>
            {error || "Message not found or you don't have permission to view it."}
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  const attachmentUrl = getAttachmentUrl()
  const voiceNoteUrl = getVoiceNoteUrl()

  return (
    <div className="container mx-auto py-6 max-w-4xl">
      <Button variant="ghost" onClick={() => router.back()} className="mb-4">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back
      </Button>

      <Card className="shadow-lg">
        <CardHeader className="border-b bg-gradient-to-r from-blue-50 to-purple-50">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold text-lg">
              {message.sender?.name?.charAt(0) || "M"}
            </div>
            <div>
              <CardTitle className="text-2xl">Special Message</CardTitle>
              <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                <div className="flex items-center gap-1">
                  <User className="h-3 w-3" />
                  <span>From: {message.sender?.name || "Unknown"}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  <span>Sent {formatDate(message.delivered_at || message.created)}</span>
                </div>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-6 space-y-6">
          {/* Message Text */}
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground mb-3">Message</h3>
            <div className="bg-muted/50 rounded-lg p-6 border">
              <p className="text-base whitespace-pre-wrap leading-relaxed">{message.message}</p>
            </div>
          </div>

          {/* Voice Note */}
          {voiceNoteUrl && (
            <div>
              <h3 className="text-sm font-semibold text-muted-foreground mb-3 flex items-center gap-2">
                <Mic className="h-4 w-4" />
                Voice Note
              </h3>
              <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                <VoiceNotePlayer audioUrl={voiceNoteUrl} />
              </div>
            </div>
          )}

          {/* Attachment */}
          {attachmentUrl && (
            <div>
              <h3 className="text-sm font-semibold text-muted-foreground mb-3 flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Attachment
              </h3>
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                      <FileText className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">Attached File</p>
                      <p className="text-xs text-muted-foreground">Click to view or download</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={handleViewAttachment} variant="outline" size="sm">
                      <Eye className="h-4 w-4 mr-2" />
                      View
                    </Button>
                    <Button onClick={handleDownloadAttachment} variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Delivery Info */}
          {message.delivery_trigger === "after_death" && (
            <Alert>
              <AlertDescription className="text-sm">
                This message was scheduled to be delivered after the sender's passing.
              </AlertDescription>
            </Alert>
          )}
          {message.delivery_trigger === "immediate" && (
            <Alert>
              <AlertDescription className="text-sm">
                This message was sent immediately.
              </AlertDescription>
            </Alert>
          )}
          {message.delivery_trigger === "scheduled" && message.scheduled_date && (
            <Alert>
              <AlertDescription className="text-sm">
                This message was scheduled for delivery on {new Date(message.scheduled_date).toLocaleString()}.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* File Viewer Modal */}
      {viewerUrl && (
        <FileViewerModal
          url={viewerUrl}
          title={viewerTitle}
          onClose={() => setViewerUrl(null)}
        />
      )}
    </div>
  )
}
