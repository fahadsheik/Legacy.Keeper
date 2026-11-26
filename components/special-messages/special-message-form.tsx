"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { X, Plus, Upload, FileText, AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { getNominees, createSpecialMessage, updateSpecialMessage } from "@/app/actions/special-messages"
import { toast } from "@/components/ui/use-toast"
import { VoiceRecorder } from "./voice-recorder"
import { InlineVoiceRecorder } from "../shared/inline-voice-recorder"

interface Nominee {
  id: string
  name: string
  email: string
  status: string
}

interface SpecialMessageFormProps {
  existingMessage?: any
  onSuccess?: () => void
  onCancel?: () => void
}

export function SpecialMessageForm({
  existingMessage,
  onSuccess,
  onCancel,
}: SpecialMessageFormProps) {
  const [message, setMessage] = useState(existingMessage?.message || "")
  const [recipientType, setRecipientType] = useState(existingMessage?.recipient_type || "nominees")
  const [selectedNominees, setSelectedNominees] = useState<string[]>(
    existingMessage?.nominee_ids ? JSON.parse(existingMessage.nominee_ids) : []
  )
  const [customEmails, setCustomEmails] = useState<string[]>(
    existingMessage?.custom_emails ? JSON.parse(existingMessage.custom_emails) : []
  )
  const [externalEmails, setExternalEmails] = useState<string[]>(
    existingMessage?.external_emails ? JSON.parse(existingMessage.external_emails) : []
  )
  const [newExternalEmail, setNewExternalEmail] = useState("")
  const [newEmail, setNewEmail] = useState("")
  const [nominees, setNominees] = useState<Nominee[]>([])
  const [file, setFile] = useState<File | null>(null)
  const [voiceNote, setVoiceNote] = useState<Blob | null>(null)
  const [loading, setLoading] = useState(false)
  const [loadingNominees, setLoadingNominees] = useState(true)
  const [deliveryTiming, setDeliveryTiming] = useState(existingMessage?.delivery_trigger || "after_death")
  const [scheduledDate, setScheduledDate] = useState(existingMessage?.scheduled_date || "")

  useEffect(() => {
    loadNominees()
  }, [])

  const loadNominees = async () => {
    setLoadingNominees(true)
    const data = await getNominees()
    setNominees(data)
    setLoadingNominees(false)
  }

  const handleAddEmail = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!newEmail.trim()) {
      toast({
        title: "Error",
        description: "Please enter an email address",
        variant: "destructive",
      })
      return
    }
    if (!emailRegex.test(newEmail)) {
      toast({
        title: "Error",
        description: "Please enter a valid email address",
        variant: "destructive",
      })
      return
    }
    if (customEmails.includes(newEmail)) {
      toast({
        title: "Error",
        description: "This email is already added",
        variant: "destructive",
      })
      return
    }
    setCustomEmails([...customEmails, newEmail])
    setNewEmail("")
  }

  const handleRemoveEmail = (email: string) => {
    setCustomEmails(customEmails.filter((e) => e !== email))
  }

  const handleAddExternalEmail = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!newExternalEmail.trim()) {
      toast({
        title: "Error",
        description: "Please enter an email address",
        variant: "destructive",
      })
      return
    }
    if (!emailRegex.test(newExternalEmail)) {
      toast({
        title: "Error",
        description: "Please enter a valid email address",
        variant: "destructive",
      })
      return
    }
    if (externalEmails.includes(newExternalEmail)) {
      toast({
        title: "Error",
        description: "This email is already added",
        variant: "destructive",
      })
      return
    }
    setExternalEmails([...externalEmails, newExternalEmail])
    setNewExternalEmail("")
  }

  const handleRemoveExternalEmail = (email: string) => {
    setExternalEmails(externalEmails.filter((e) => e !== email))
  }

  const handleNomineeToggle = (nomineeId: string) => {
    if (selectedNominees.includes(nomineeId)) {
      setSelectedNominees(selectedNominees.filter((id) => id !== nomineeId))
    } else {
      setSelectedNominees([...selectedNominees, nomineeId])
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0]
      if (selectedFile.size > 10 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Maximum file size is 10 MB",
          variant: "destructive",
        })
        return
      }
      setFile(selectedFile)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!message.trim()) {
      toast({
        title: "Error",
        description: "Please enter a message",
        variant: "destructive",
      })
      return
    }

    if (recipientType === "nominees" && selectedNominees.length === 0 && externalEmails.length === 0) {
      toast({
        title: "Error",
        description: "Please select at least one nominee or add an external email",
        variant: "destructive",
      })
      return
    }

    if (recipientType === "custom_emails" && customEmails.length === 0) {
      toast({
        title: "Error",
        description: "Please add at least one email address",
        variant: "destructive",
      })
      return
    }

    if (recipientType === "both" && selectedNominees.length === 0 && externalEmails.length === 0) {
      toast({
        title: "Error",
        description: "Please select at least one nominee or add an external email",
        variant: "destructive",
      })
      return
    }

    if (deliveryTiming === "scheduled" && !scheduledDate) {
      toast({
        title: "Error",
        description: "Please select a scheduled delivery date",
        variant: "destructive",
      })
      return
    }

    if (deliveryTiming === "scheduled" && new Date(scheduledDate) <= new Date()) {
      toast({
        title: "Error",
        description: "Scheduled date must be in the future",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

    const formData = new FormData()
    formData.append("message", message)
    formData.append("recipientType", recipientType)
    formData.append("deliveryTrigger", deliveryTiming)
    if (deliveryTiming === "scheduled" && scheduledDate) {
      formData.append("scheduledDate", scheduledDate)
    }

    console.log("=== Form Submission ===")
    console.log("Recipient Type:", recipientType)
    console.log("Delivery Timing:", deliveryTiming)

    if (recipientType === "nominees") {
      console.log("Selected Nominees:", selectedNominees)
      console.log("External Emails:", externalEmails)
      formData.append("nomineeIds", JSON.stringify(selectedNominees))
      if (externalEmails.length > 0) {
        formData.append("externalEmails", JSON.stringify(externalEmails))
      }
    } else if (recipientType === "custom_emails") {
      console.log("Custom Emails:", customEmails)
      formData.append("customEmails", JSON.stringify(customEmails))
    } else if (recipientType === "both") {
      console.log("Selected Nominees:", selectedNominees)
      console.log("External Emails:", externalEmails)
      formData.append("nomineeIds", JSON.stringify(selectedNominees))
      formData.append("externalEmails", JSON.stringify(externalEmails))
    }

    if (file) {
      console.log("File attached:", file.name)
      formData.append("file", file)
    }

    if (voiceNote) {
      console.log("Voice note attached")
      formData.append("voiceNote", voiceNote, "voice-note.webm")
    }

    const result = existingMessage
      ? await updateSpecialMessage(existingMessage.id, formData)
      : await createSpecialMessage(formData)

    setLoading(false)

    if (result.success) {
      toast({
        title: "Success",
        description: existingMessage
          ? "Special message updated successfully"
          : "Special message created successfully",
      })
      
      // If immediate delivery, trigger email sending in background
      if (deliveryTiming === "immediate" && result.data?.id) {
        console.log("Triggering immediate email delivery for message:", result.data.id)
        fetch("/api/special-messages/send-immediate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messageId: result.data.id }),
        })
          .then(res => res.json())
          .then(data => {
            console.log("Email delivery response:", data)
            if (data.success) {
              toast({
                title: "Emails Sending",
                description: `Sending to ${data.totalRecipients} recipient(s)`,
              })
            }
          })
          .catch((e) => {
            console.error("Error triggering email send:", e)
            toast({
              title: "Note",
              description: "Message saved. Emails will be sent shortly.",
            })
          })
      }
      
      onSuccess?.()
    } else {
      toast({
        title: "Error",
        description: result.error || "Failed to save special message",
        variant: "destructive",
      })
    }
  }

  const acceptedNominees = nominees.filter((n) => n.status === "accepted")

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-4">
          <Label>Delivery Timing</Label>
          <RadioGroup value={deliveryTiming} onValueChange={setDeliveryTiming}>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="immediate" id="immediate" />
              <Label htmlFor="immediate" className="font-normal cursor-pointer">
                Send immediately
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="scheduled" id="scheduled" />
              <Label htmlFor="scheduled" className="font-normal cursor-pointer">
                Schedule for a specific date
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="after_death" id="after_death" />
              <Label htmlFor="after_death" className="font-normal cursor-pointer">
                Send after my death (confirmed by trustee)
              </Label>
            </div>
          </RadioGroup>

          {deliveryTiming === "scheduled" && (
            <div className="ml-6 mt-2">
              <Label htmlFor="scheduledDate">Select Date & Time</Label>
              <Input
                id="scheduledDate"
                type="datetime-local"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="mt-2"
                min={new Date().toISOString().slice(0, 16)}
              />
            </div>
          )}

          {deliveryTiming === "after_death" && (
            <Alert className="ml-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                This message will only be delivered after your death is confirmed by your trustee.
              </AlertDescription>
            </Alert>
          )}

          {deliveryTiming === "immediate" && (
            <Alert className="ml-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                This message will be sent to all recipients as soon as you submit this form.
              </AlertDescription>
            </Alert>
          )}
        </div>
        <div>
          <Label htmlFor="message">Your Message</Label>
          <div className="flex items-start gap-2 mt-2">
            <Textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your special message here..."
              rows={8}
              className="flex-1"
              required
            />
            <InlineVoiceRecorder
              onRecordingComplete={(blob) => setVoiceNote(blob)}
              onRecordingDelete={() => setVoiceNote(null)}
              existingAudioUrl={existingMessage?.voice_note_url}
              maxSizeMB={10}
              className="shrink-0 pt-2"
            />
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            You can type your message and/or record a voice note using the microphone button
          </p>
        </div>

        <div>
          <Label>Attachment (Optional)</Label>
          <div className="mt-2">
            {file ? (
              <div className="flex items-center justify-between rounded-md border border-gray-200 bg-gray-50 px-3 py-2">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="h-4 w-4 text-blue-500 shrink-0" />
                  <span className="text-sm text-gray-700 truncate">{file.name}</span>
                  <span className="text-xs text-gray-400 shrink-0">
                    ({(file.size / 1024 / 1024).toFixed(2)} MB)
                  </span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setFile(null)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed border-gray-300 p-6 cursor-pointer hover:border-gray-400 transition-colors">
                <Upload className="h-6 w-6 text-gray-400" />
                <span className="text-sm font-medium text-gray-600">
                  Click to upload or drag & drop
                </span>
                <span className="text-xs text-gray-400">PDF, JPG, PNG — max 10 MB</span>
                <input
                  type="file"
                  className="hidden"
                  onChange={handleFileChange}
                  accept=".pdf,.jpg,.jpeg,.png"
                />
              </label>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <Label>Recipients</Label>
          <RadioGroup value={recipientType} onValueChange={setRecipientType}>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="nominees" id="nominees" />
              <Label htmlFor="nominees" className="font-normal cursor-pointer">
                Send to my nominees (+ optional external emails)
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="custom_emails" id="custom_emails" />
              <Label htmlFor="custom_emails" className="font-normal cursor-pointer">
                Send to external email addresses only
              </Label>
            </div>
          </RadioGroup>
        </div>

        {recipientType === "nominees" && (
          <>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Select Nominees</CardTitle>
                <CardDescription>
                  Choose which nominees should receive this message
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loadingNominees ? (
                  <p className="text-sm text-muted-foreground">Loading nominees...</p>
                ) : acceptedNominees.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No accepted nominees found. Please add and invite nominees first.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {acceptedNominees.map((nominee) => (
                      <div
                        key={nominee.id}
                        className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                      >
                        <Checkbox
                          id={nominee.id}
                          checked={selectedNominees.includes(nominee.id)}
                          onCheckedChange={() => handleNomineeToggle(nominee.id)}
                        />
                        <Label
                          htmlFor={nominee.id}
                          className="flex-1 cursor-pointer font-normal"
                        >
                          <div className="font-medium">{nominee.name}</div>
                          <div className="text-sm text-muted-foreground">{nominee.email}</div>
                        </Label>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Additional External Recipients (Optional)</CardTitle>
                <CardDescription>
                  Add email addresses of external people who should also receive this message
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    type="email"
                    placeholder="external@example.com"
                    value={newExternalEmail}
                    onChange={(e) => setNewExternalEmail(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault()
                        handleAddExternalEmail()
                      }
                    }}
                  />
                  <Button type="button" onClick={handleAddExternalEmail} variant="outline">
                    <Plus className="h-4 w-4 mr-2" />
                    Add
                  </Button>
                </div>

                {externalEmails.length > 0 && (
                  <div className="space-y-2">
                    {externalEmails.map((email) => (
                      <div
                        key={email}
                        className="flex items-center justify-between p-2 rounded-md border bg-muted/50"
                      >
                        <span className="text-sm">{email}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveExternalEmail(email)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}

        {recipientType === "custom_emails" && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Email Addresses</CardTitle>
              <CardDescription>
                Add email addresses of people who should receive this message
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  type="email"
                  placeholder="email@example.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      handleAddEmail()
                    }
                  }}
                />
                <Button type="button" onClick={handleAddEmail} variant="outline">
                  <Plus className="h-4 w-4 mr-2" />
                  Add
                </Button>
              </div>

              {customEmails.length > 0 && (
                <div className="space-y-2">
                  {customEmails.map((email) => (
                    <div
                      key={email}
                      className="flex items-center justify-between p-2 rounded-md border bg-muted/50"
                    >
                      <span className="text-sm">{email}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveEmail(email)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Debug Info - Remove in production */}
      {process.env.NODE_ENV === "development" && (
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-sm">Debug Info (Dev Only)</CardTitle>
          </CardHeader>
          <CardContent className="text-xs space-y-2">
            <div>
              <strong>Recipient Type:</strong> {recipientType}
            </div>
            <div>
              <strong>Delivery Timing:</strong> {deliveryTiming}
            </div>
            {recipientType === "nominees" && (
              <>
                <div>
                  <strong>Selected Nominees:</strong> {selectedNominees.length} ({selectedNominees.join(", ") || "none"})
                </div>
                <div>
                  <strong>External Emails:</strong> {externalEmails.length} ({externalEmails.join(", ") || "none"})
                </div>
              </>
            )}
            {recipientType === "custom_emails" && (
              <div>
                <strong>Custom Emails:</strong> {customEmails.length} ({customEmails.join(", ") || "none"})
              </div>
            )}
            <div className="pt-2 border-t border-blue-300">
              <strong>Total Recipients:</strong>{" "}
              {recipientType === "nominees"
                ? selectedNominees.length + externalEmails.length
                : customEmails.length}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={loading}>
          {loading ? "Saving..." : existingMessage ? "Update Message" : "Create Message"}
        </Button>
      </div>
    </form>
  )
}
