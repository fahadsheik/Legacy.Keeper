"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { InlineVoiceRecorder } from "./inline-voice-recorder"
import { cn } from "@/lib/utils"

interface InputWithVoiceProps {
  label?: string
  placeholder?: string
  value?: string
  onChange?: (value: string) => void
  onVoiceRecording?: (audioBlob: Blob) => void
  existingVoiceUrl?: string | null
  multiline?: boolean
  rows?: number
  required?: boolean
  className?: string
  inputClassName?: string
  disabled?: boolean
  maxSizeMB?: number
}

export function InputWithVoice({
  label,
  placeholder,
  value,
  onChange,
  onVoiceRecording,
  existingVoiceUrl,
  multiline = false,
  rows = 3,
  required = false,
  className,
  inputClassName,
  disabled = false,
  maxSizeMB = 10,
}: InputWithVoiceProps) {
  const [voiceNote, setVoiceNote] = useState<Blob | null>(null)

  const handleVoiceRecording = (blob: Blob) => {
    setVoiceNote(blob)
    onVoiceRecording?.(blob)
  }

  const handleVoiceDelete = () => {
    setVoiceNote(null)
    onVoiceRecording?.(null as any)
  }

  return (
    <div className={cn("space-y-2", className)}>
      {label && (
        <Label>
          {label}
          {required && <span className="text-destructive ml-1">*</span>}
        </Label>
      )}
      <div className="flex items-start gap-2">
        {multiline ? (
          <Textarea
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            placeholder={placeholder}
            rows={rows}
            required={required}
            disabled={disabled}
            className={cn("flex-1", inputClassName)}
          />
        ) : (
          <Input
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            className={cn("flex-1", inputClassName)}
          />
        )}
        <InlineVoiceRecorder
          onRecordingComplete={handleVoiceRecording}
          onRecordingDelete={handleVoiceDelete}
          existingAudioUrl={existingVoiceUrl}
          maxSizeMB={maxSizeMB}
          className="shrink-0"
        />
      </div>
      {(voiceNote || existingVoiceUrl) && (
        <p className="text-xs text-muted-foreground">
          Voice note attached
        </p>
      )}
    </div>
  )
}
