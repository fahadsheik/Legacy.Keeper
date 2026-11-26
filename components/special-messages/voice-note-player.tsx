"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Play, Pause, Volume2 } from "lucide-react"

interface VoiceNotePlayerProps {
  audioUrl: string
  compact?: boolean
}

export function VoiceNotePlayer({ audioUrl, compact = false }: VoiceNotePlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [])

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause()
        setIsPlaying(false)
        if (intervalRef.current) {
          clearInterval(intervalRef.current)
        }
      } else {
        audioRef.current.play()
        setIsPlaying(true)
        intervalRef.current = setInterval(() => {
          if (audioRef.current) {
            setCurrentTime(audioRef.current.currentTime)
          }
        }, 100)
      }
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  if (compact) {
    return (
      <div className="flex items-center gap-2 p-2 rounded-md bg-green-50 border border-green-200">
        <Button
          type="button"
          onClick={togglePlay}
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0"
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </Button>
        <Volume2 className="h-4 w-4 text-green-600 shrink-0" />
        <span className="text-sm text-green-700">Voice Note</span>
        <audio
          ref={audioRef}
          src={audioUrl}
          onEnded={() => {
            setIsPlaying(false)
            setCurrentTime(0)
            if (intervalRef.current) {
              clearInterval(intervalRef.current)
            }
          }}
          onLoadedMetadata={(e) => {
            const audio = e.target as HTMLAudioElement
            setDuration(audio.duration)
          }}
        />
      </div>
    )
  }

  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-green-50 border border-green-200">
      <Button
        type="button"
        onClick={togglePlay}
        variant="ghost"
        size="icon"
        className="shrink-0"
      >
        {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
      </Button>

      <div className="flex-1 space-y-1">
        <div className="flex items-center gap-2">
          <Volume2 className="h-4 w-4 text-green-600" />
          <span className="text-sm font-medium text-green-700">Voice Note</span>
        </div>
        <Progress
          value={duration > 0 ? (currentTime / duration) * 100 : 0}
          className="h-1.5"
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      <audio
        ref={audioRef}
        src={audioUrl}
        onEnded={() => {
          setIsPlaying(false)
          setCurrentTime(0)
          if (intervalRef.current) {
            clearInterval(intervalRef.current)
          }
        }}
        onLoadedMetadata={(e) => {
          const audio = e.target as HTMLAudioElement
          setDuration(audio.duration)
        }}
      />
    </div>
  )
}
