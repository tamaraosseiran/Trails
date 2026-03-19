'use client'

import { useRef, useEffect, useState } from 'react'
import type { Recording } from '@/types'

interface Props {
  recording: Recording
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

export default function VideoScrubber({ recording }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [duration, setDuration] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    setCurrentTime(0)
    setIsPlaying(false)
    video.load()
  }, [recording.id])

  const handleTimeUpdate = () => {
    const video = videoRef.current
    if (!video) return
    setCurrentTime(video.currentTime)
  }

  const handleLoadedMetadata = () => {
    const video = videoRef.current
    if (!video) return
    setDuration(video.duration)
  }

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current
    if (!video) return
    const t = parseFloat(e.target.value)
    video.currentTime = t
    setCurrentTime(t)
  }

  const togglePlay = () => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      video.play()
      setIsPlaying(true)
    } else {
      video.pause()
      setIsPlaying(false)
    }
  }

  const progress = duration > 0 ? currentTime / duration : 0

  return (
    <div className="flex flex-col gap-4">
      {/* Video */}
      <div className="relative bg-trail-950 rounded-2xl overflow-hidden" style={{ aspectRatio: '9/19.5' }}>
        <video
          ref={videoRef}
          src={recording.video_url}
          className="w-full h-full object-contain"
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={() => setIsPlaying(false)}
          playsInline
          preload="metadata"
        />
        {/* Play/pause overlay */}
        <button
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center group"
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          <div className={`w-14 h-14 rounded-full bg-white/10 backdrop-blur flex items-center justify-center transition-opacity ${isPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'}`}>
            {isPlaying ? (
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            ) : (
              <svg className="w-6 h-6 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </div>
        </button>
      </div>

      {/* Scrub bar */}
      <div className="flex flex-col gap-1.5">
        <div className="relative h-1.5 rounded-full bg-trail-200 overflow-hidden">
          <div
            className="absolute left-0 top-0 h-full bg-trail-700 rounded-full transition-none"
            style={{ width: `${progress * 100}%` }}
          />
          <input
            type="range"
            min={0}
            max={duration || 1}
            step={0.01}
            value={currentTime}
            onChange={handleScrub}
            className="absolute inset-0 w-full opacity-0 cursor-pointer"
            aria-label="Scrub video"
          />
        </div>
        <div className="flex justify-between text-xs text-trail-400 font-medium tabular-nums">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>
    </div>
  )
}
