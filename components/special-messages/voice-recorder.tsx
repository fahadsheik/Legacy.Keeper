"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Mic, Square, Play, Pause, Trash2, Upload } from "lucide-react"
import { toast } from "@/components/ui/use-toast"

interface VoiceRecorderProps {
  onRecordingComplete: (audioBlob: Blob) => void
  existingAudioUrl?: string | null
  maxSizeMB?: number
}

export function VoiceRecorder({
  onRecordingComplete,
  existingAudioUrl,
  maxSizeMB = 10,
}: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
  const [audioUrl, setAudioUrl] = useState<string | null>(existingAudioUrl || null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [audioDuration, setAudioDuration] = useState(0)
  const [currentPlayTime, setCurrentPlayTime] = useState(0)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const playbackIntervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    return () => {
      // Cleanup
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current)
      }
      if (playbackIntervalRef.current) {
        clearInterval(playbackIntervalRef.current)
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
        
        // Check size limit
        const sizeMB = audioBlob.size / (1024 * 1024)
        if (sizeMB > maxSizeMB) {
          toast({
            title: "Recording too large",
            description: `Recording size (${sizeMB.toFixed(2)} MB) exceeds the ${maxSizeMB} MB limit. Please record a shorter message.`,
            variant: "destructive",
          })
          setIsRecording(false)
          setRecordingTime(0)
          return
        }

        setAudioBlob(audioBlob)
        const url = URL.createObjectURL(audioBlob)
        setAudioUrl(url)
        onRecordingComplete(audioBlob)

        // Get duration
        const audio = new Audio(url)
        audio.addEventListener("loadedmetadata", () => {
          setAudioDuration(audio.duration)
        })

        stream.getTracks().forEach((track) => track.stop())
      }

      mediaRecorder.start()
      setIsRecording(true)
      setRecordingTime(0)

      // Update recording time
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
      setIsPaused(false)
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current)
      }
    }
  }

  const pauseRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      if (isPaused) {
        mediaRecorderRef.current.resume()
        setIsPaused(false)
        recordingIntervalRef.current = setInterval(() => {
          setRecordingTime((prev) => prev + 1)
        }, 1000)
      } else {
        mediaRecorderRef.current.pause()
        setIsPaused(true)
        if (recordingIntervalRef.current) {
          clearInterval(recordingIntervalRef.current)
        }
      }
    }
  }

  const playAudio = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause()
        setIsPlaying(false)
        if (playbackIntervalRef.current) {
          clearInterval(playbackIntervalRef.current)
        }
      } else {
        audioRef.current.play()
        setIsPlaying(true)
        playbackIntervalRef.current = setInterval(() => {
          if (audioRef.current) {
            setCurrentPlayTime(audioRef.current.currentTime)
          }
        }, 100)
      }
    }
  }

  const deleteRecording = () => {
    if (audioUrl && !existingAudioUrl) {
      URL.revokeObjectURL(audioUrl)
    }
    setAudioUrl(null)
    setAudioBlob(null)
    setAudioDuration(0)
    setCurrentPlayTime(0)
    setIsPlaying(false)
    if (playbackIntervalRef.current) {
      clearInterval(playbackIntervalRef.current)
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Check file type
    if (!file.type.startsWith("audio/")) {
      toast({
        title: "Invalid file type",
        description: "Please upload an audio file.",
        variant: "destructive",
      })
      return
    }

    // Check size
    const sizeMB = file.size / (1024 * 1024)
    if (sizeMB > maxSizeMB) {
      toast({
        title: "File too large",
        description: `File size (${sizeMB.toFixed(2)} MB) exceeds the ${maxSizeMB} MB limit.`,
        variant: "destructive",
      })
      return
    }

    setAudioBlob(file)
    const url = URL.createObjectURL(file)
    setAudioUrl(url)
    onRecordingComplete(file)

    // Get duration
    const audio = new Audio(url)
    audio.addEventListener("loadedmetadata", () => {
      setAudioDuration(audio.duration)
    })
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const getRecordingSizeMB = () => {
    if (!audioBlob) return 0
    return (audioBlob.size / (1024 * 1024)).toFixed(2)
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="space-y-4">
          {!audioUrl && !isRecording && (
            <div className="flex gap-2">
              <Button
                type="button"
                onClick={startRecording}
                className="flex-1"
                variant="outline"
              >
                <Mic className="h-4 w-4 mr-2" />
                Start Recording
              </Button>
              <div className="relative">
                <input
                  type="file"
                  accept="audio/*"
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <Button type="button" variant="outline">
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Audio
                </Button>
              </div>
            </div>
          )}

          {isRecording && (
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-lg font-mono">{formatTime(recordingTime)}</span>
                </div>
              </div>

              <div className="flex gap-2 justify-center">
                <Button
                  type="button"
                  onClick={pauseRecording}
                  variant="outline"
                  size="sm"
                >
                  {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                </Button>
                <Button
                  type="button"
                  onClick={stopRecording}
                  variant="destructive"
                  size="sm"
                >
                  <Square className="h-4 w-4 mr-2" />
                  Stop
                </Button>
              </div>

              <p className="text-xs text-center text-muted-foreground">
                Maximum recording size: {maxSizeMB} MB
              </p>
            </div>
          )}

          {audioUrl && !isRecording && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Button
                  type="button"
                  onClick={playAudio}
                  variant="outline"
                  size="icon"
                >
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </Button>

                <div className="flex-1 space-y-2">
                  <Progress
                    value={audioDuration > 0 ? (currentPlayTime / audioDuration) * 100 : 0}
                    className="h-2"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{formatTime(currentPlayTime)}</span>
                    <span>{formatTime(audioDuration)}</span>
                  </div>
                </div>

                <Button
                  type="button"
                  onClick={deleteRecording}
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Voice note recorded</span>
                <span>{getRecordingSizeMB()} MB</span>
              </div>

              <audio
                ref={audioRef}
                src={audioUrl}
                onEnded={() => {
                  setIsPlaying(false)
                  setCurrentPlayTime(0)
                  if (playbackIntervalRef.current) {
                    clearInterval(playbackIntervalRef.current)
                  }
                }}
                onLoadedMetadata={(e) => {
                  const audio = e.target as HTMLAudioElement
                  setAudioDuration(audio.duration)
                }}
              />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
