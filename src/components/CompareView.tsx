'use client'

import { useState, useRef, useCallback } from 'react'
import Link from 'next/link'
import type { Snapshot } from '@/types'

interface CompareViewProps {
  snapshots: Snapshot[]
}

export default function CompareView({ snapshots }: CompareViewProps) {
  const [selected, setSelected] = useState<Snapshot[]>([])
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([])

  const toggleSelect = (snapshot: Snapshot) => {
    setSelected(prev => {
      const exists = prev.find(s => s.id === snapshot.id)
      if (exists) return prev.filter(s => s.id !== snapshot.id)
      if (prev.length >= 3) return prev
      return [...prev, snapshot]
    })
  }

  const syncPlay = useCallback(() => {
    videoRefs.current.forEach(v => v?.play())
  }, [])

  const syncPause = useCallback(() => {
    videoRefs.current.forEach(v => v?.pause())
  }, [])

  const syncReset = useCallback(() => {
    videoRefs.current.forEach(v => {
      if (v) { v.currentTime = 0; v.pause() }
    })
  }, [])

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

  return (
    <div className="flex flex-col h-screen overflow-hidden" style={{ background: 'var(--bg)' }}>

      {/* Nav */}
      <header
        className="flex items-center justify-between px-6 py-4 shrink-0"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div className="flex items-center gap-3">
          <Link href="/" className="text-sm" style={{ color: 'var(--text-muted)' }}>← Back</Link>
          <span style={{ color: 'var(--border)' }}>·</span>
          <span className="text-sm font-medium" style={{ color: 'var(--text)' }}>Compare</span>
        </div>
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
          {selected.length}/3 selected
        </span>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Snapshot picker — left sidebar */}
        <div
          className="w-56 shrink-0 overflow-y-auto flex flex-col gap-1 p-3"
          style={{ borderRight: '1px solid var(--border)' }}
        >
          <p className="text-xs px-2 pb-2" style={{ color: 'var(--text-muted)' }}>Pick up to 3</p>
          {snapshots.map(s => {
            const isSelected = !!selected.find(sel => sel.id === s.id)
            const selIndex = selected.findIndex(sel => sel.id === s.id)
            return (
              <button
                key={s.id}
                onClick={() => toggleSelect(s)}
                className="w-full text-left px-3 py-2.5 rounded-lg transition-all"
                style={{
                  background: isSelected ? 'var(--accent-dim)' : 'transparent',
                  border: `1px solid ${isSelected ? 'var(--accent)' : 'transparent'}`,
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate" style={{ color: isSelected ? 'var(--accent)' : 'var(--text)' }}>
                      {s.title}
                    </p>
                    <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
                      {s.feature}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)', opacity: 0.6 }}>
                      {formatDate(s.created_at)}
                    </p>
                  </div>
                  {isSelected && (
                    <span
                      className="shrink-0 text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold"
                      style={{ background: 'var(--accent)', color: '#000' }}
                    >
                      {selIndex + 1}
                    </span>
                  )}
                </div>
              </button>
            )
          })}
        </div>

        {/* Video area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {selected.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                Select snapshots from the left to compare
              </p>
            </div>
          ) : (
            <>
              {/* Videos */}
              <div className="flex-1 flex items-center justify-center gap-4 p-6 overflow-hidden">
                {selected.map((s, i) => (
                  <div key={s.id} className="flex flex-col items-center gap-3" style={{ flex: 1, maxWidth: 260 }}>
                    <div
                      className="w-full rounded-3xl overflow-hidden"
                      style={{
                        aspectRatio: '9/19.5',
                        background: 'var(--surface)',
                        border: '2px solid var(--border)',
                        maxHeight: 'calc(100vh - 240px)',
                      }}
                    >
                      <video
                        ref={el => { videoRefs.current[i] = el }}
                        src={s.video_url}
                        className="w-full h-full object-cover"
                        playsInline
                        loop
                      />
                    </div>
                    <div className="text-center">
                      <span
                        className="text-xs px-2 py-0.5 rounded-full"
                        style={{ background: 'var(--accent-dim)', color: 'var(--accent)' }}
                      >
                        {s.feature}
                      </span>
                      <p className="text-xs font-medium mt-1" style={{ color: 'var(--text)' }}>{s.title}</p>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{formatDate(s.created_at)}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Sync controls */}
              <div
                className="shrink-0 flex items-center justify-center gap-3 py-4"
                style={{ borderTop: '1px solid var(--border)', background: 'var(--surface)' }}
              >
                <button
                  onClick={syncPlay}
                  className="text-xs px-4 py-2 rounded-lg font-medium"
                  style={{ background: 'var(--accent)', color: '#000' }}
                >
                  ▶ Play all
                </button>
                <button
                  onClick={syncPause}
                  className="text-xs px-4 py-2 rounded-lg"
                  style={{ background: 'var(--surface-raised)', color: 'var(--text)', border: '1px solid var(--border)' }}
                >
                  ⏸ Pause
                </button>
                <button
                  onClick={syncReset}
                  className="text-xs px-4 py-2 rounded-lg"
                  style={{ background: 'var(--surface-raised)', color: 'var(--text)', border: '1px solid var(--border)' }}
                >
                  ↺ Reset
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
