'use client'

import { useEffect, useRef, useState } from 'react'
import type { RecordingStatus } from '@/types'

interface Props {
  status: RecordingStatus
  onStart: () => void
  onStop: () => void
  startedAt: Date | null
}

function formatElapsed(ms: number): string {
  const total = Math.floor(ms / 1000)
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export default function RecorderPanel({ status, onStart, onStop, startedAt }: Props) {
  const [elapsed, setElapsed] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (status === 'recording' && startedAt) {
      intervalRef.current = setInterval(() => {
        setElapsed(Date.now() - startedAt.getTime())
      }, 500)
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current)
      setElapsed(0)
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [status, startedAt])

  const isRecording = status === 'recording'
  const isBusy = ['starting', 'stopping', 'uploading'].includes(status)

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Record button */}
      <button
        onClick={isRecording ? onStop : onStart}
        disabled={isBusy}
        className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-all ${
          isBusy
            ? 'bg-trail-100 cursor-not-allowed'
            : isRecording
            ? 'bg-red-500 hover:bg-red-600 shadow-lg shadow-red-200'
            : 'bg-trail-900 hover:bg-trail-800 shadow-lg shadow-trail-200'
        }`}
        aria-label={isRecording ? 'Stop recording' : 'Start recording'}
      >
        {isRecording ? (
          <span className="w-6 h-6 bg-white rounded-sm" />
        ) : (
          <span className="w-5 h-5 bg-white rounded-full" />
        )}

        {/* Pulsing ring when recording */}
        {isRecording && (
          <span className="absolute inset-0 rounded-full animate-ping bg-red-400 opacity-30" />
        )}
      </button>

      {/* Status */}
      <div className="text-center">
        {status === 'idle' && (
          <p className="text-sm text-trail-500">Ready to record</p>
        )}
        {status === 'starting' && (
          <p className="text-sm text-trail-500 animate-pulse">Starting...</p>
        )}
        {status === 'recording' && (
          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <p className="text-sm font-medium text-trail-900 tabular-nums">{formatElapsed(elapsed)}</p>
            </div>
            <p className="text-xs text-trail-400">Recording...</p>
          </div>
        )}
        {status === 'stopping' && (
          <p className="text-sm text-trail-500 animate-pulse">Finalizing...</p>
        )}
        {status === 'uploading' && (
          <p className="text-sm text-trail-500 animate-pulse">Uploading...</p>
        )}
        {status === 'done' && (
          <p className="text-sm text-green-600 font-medium">Saved to trail</p>
        )}
        {status === 'error' && (
          <p className="text-sm text-red-600">Something went wrong</p>
        )}
      </div>
    </div>
  )
}
