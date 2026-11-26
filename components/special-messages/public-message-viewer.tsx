"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download, FileText, Mic, Calendar, User } from "lucide-react"
import { VoiceNotePlayer } from "./voice-note-player"
import { formatDistanceToNow } from "date-fns"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface PublicMessageViewerProps {
  messageId: string
}

export function PublicMessageViewer({ messageId }: PublicMessageViewerProps) {
  const [message, setMessage] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadMessage()
  }, [messageId])

  const loadMessage = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`/api/message/${messageId}`)
      const result = await response.json()
      
      if (result.success && result.data) {
        setMessage(result.data)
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (error || !message) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6">
            <Alert variant="destructive">
              <AlertDescription>
                {error || "Message not found or has been removed."}
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>
    )
  }

  const attachmentUrl = getAttachmentUrl()
  const voiceNoteUrl = getVoiceNoteUrl()

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 py-8 px-4">
      <div className="container mx-auto max-w-3xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white font-bold text-2xl mb-4">
            {message.sender?.name?.charAt(0) || "L"}
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Special Message</h1>
          <p className="text-gray-600">You have received a special message from Legacy Keeper</p>
        </div>

        {/* Message Card */}
        <Card className="shadow-xl">
          <CardHeader className="border-b bg-white">
            <div className="space-y-3">
              <div className="flex items-center justify-center gap-2 text-gray-600">
                <User className="h-4 w-4" />
                <span className="font-medium">From: {message.sender?.name || "A Legacy Keeper user"}</span>
              </div>
              <div className="flex items-center justify-center gap-2 text-gray-500 text-sm">
                <Calendar className="h-4 w-4" />
                <span>Sent {formatDate(message.delivered_at || message.created)}</span>
              </div>
            </div>
          </CardHeader>

          <CardContent className="pt-6 space-y-6">
            {/* Message Text */}
            <div>
              <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg p-6 border-2 border-blue-100">
                <p className="text-base whitespace-pre-wrap leading-relaxed text-gray-800">
                  {message.message}
                </p>
              </div>
            </div>

            {/* Voice Note */}
            {voiceNoteUrl && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Mic className="h-5 w-5 text-green-600" />
                  <h3 className="text-sm font-semibold text-gray-700">Voice Note</h3>
                </div>
                <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                  <VoiceNotePlayer audioUrl={voiceNoteUrl} />
                </div>
              </div>
            )}

            {/* Attachment */}
            {attachmentUrl && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <FileText className="h-5 w-5 text-blue-600" />
                  <h3 className="text-sm font-semibold text-gray-700">Attachment</h3>
                </div>
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                        <FileText className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-sm text-gray-800">Attached File</p>
                        <p className="text-xs text-gray-600">Click to download</p>
                      </div>
                    </div>
                    <Button onClick={handleDownloadAttachment} variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Footer Info */}
            <div className="pt-4 border-t">
              <p className="text-xs text-center text-gray-500">
                This message was sent to you through Legacy Keeper, a secure platform for managing and sharing important information with loved ones.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Branding */}
        <div className="text-center mt-8">
          <p className="text-sm text-gray-600">
            Powered by <span className="font-semibold text-blue-600">Legacy Keeper</span>
          </p>
        </div>
      </div>
    </div>
  )
}
