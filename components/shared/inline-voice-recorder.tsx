"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Mic, Square, Play, Pause, Trash2, Loader2 } from "lucide-react"
import { toast } from "@/components/ui/use-toast"
import { cn } from "@/lib/utils"

interface InlineVoiceRecorderProps {
  onRecordingComplete: (audioBlob: Blob) => void
  onRecordingDelete?: () => void
  existingAudioUrl?: string | null
  maxSizeMB?: number
  className?: string
}

export function InlineVoiceRecorder({
  onRecordingComplete,
  onRecordingDelete,
  existingAudioUrl,
  maxSizeMB = 10,
  className,
}: InlineVoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [audioUrl, setAudioUrl] = useState<string | null>(existingAudioUrl || null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [audioDuration, setAudioDuration] = useState(0)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    return () => {
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current)
      }
      if (audioUrl && !existingAudioUrl) {
        URL.revokeObjectURL(audioUrl)
      }
    }
  }, [audioUrl, existingAudioUrl])

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: "audio/webm;codecs=opus",
      })

      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" })
        
        const sizeMB = audioBlob.size / (1024 * 1024)
        if (sizeMB > maxSizeMB) {
          toast({
            title: "Recording too large",
            description: `Recording size (${sizeMB.toFixed(2)} MB) exceeds the ${maxSizeMB} MB limit.`,
            variant: "destructive",
          })
          setIsRecording(false)
          setRecordingTime(0)
          return
        }

        const url = URL.createObjectURL(audioBlob)
        setAudioUrl(url)
        onRecordingComplete(audioBlob)

        const audio = new Audio(url)
        audio.addEventListener("loadedmetadata", () => {
          setAudioDuration(audio.duration)
        })

        stream.getTracks().forEach((track) => track.stop())
      }

      mediaRecorder.start()
      setIsRecording(true)
      setRecordingTime(0)

      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1)
      }, 1000)
    } catch (error) {
      console.error("Error accessing microphone:", error)
      toast({
        title: "Microphone access denied",
        description: "Please allow microphone access to record voice notes.",
        variant: "destructive",
      })
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current)
      }
    }
  }

  const playAudio = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause()
        setIsPlaying(false)
      } else {
        audioRef.current.play()
        setIsPlaying(true)
      }
    }
  }

  const deleteRecording = () => {
    if (audioUrl && !existingAudioUrl) {
      URL.revokeObjectURL(audioUrl)
    }
    setAudioUrl(null)
    setAudioDuration(0)
    setIsPlaying(false)
    setRecordingTime(0)
    onRecordingDelete?.()
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {!audioUrl && !isRecording && (
        <Button
          type="button"
          onClick={startRecording}
          variant="ghost"
          size="icon"
          className="h-9 w-9 shrink-0"
          title="Record voice note"
        >
          <Mic className="h-4 w-4" />
        </Button>
      )}

      {isRecording && (
        <>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-red-50 border border-red-200">
            <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-sm font-mono text-red-700">{formatTime(recordingTime)}</span>
          </div>
          <Button
            type="button"
            onClick={stopRecording}
            variant="ghost"
            size="icon"
            className="h-9 w-9 shrink-0"
            title="Stop recording"
          >
            <Square className="h-4 w-4 fill-current" />
          </Button>
        </>
      )}

      {audioUrl && !isRecording && (
        <>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-green-50 border border-green-200">
            <Button
              type="button"
              onClick={playAudio}
              variant="ghost"
              size="icon"
              className="h-6 w-6 shrink-0"
            >
              {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            </Button>
            <span className="text-xs text-green-700">
              {audioDuration > 0 ? formatTime(audioDuration) : "Voice note"}
            </span>
          </div>
          <Button
            type="button"
            onClick={deleteRecording}
            variant="ghost"
            size="icon"
            className="h-9 w-9 shrink-0 text-destructive hover:text-destructive"
            title="Delete voice note"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
          <audio
            ref={audioRef}
            src={audioUrl}
            onEnded={() => setIsPlaying(false)}
            onLoadedMetadata={(e) => {
              const audio = e.target as HTMLAudioElement
              setAudioDuration(audio.duration)
            }}
          />
        </>
      )}
    </div>
  )
}
