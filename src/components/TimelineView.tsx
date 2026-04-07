'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import Scrubber from './Scrubber'
import type { Snapshot } from '@/types'

interface TimelineViewProps {
  initialSnapshots: Snapshot[]
}

export default function TimelineView({ initialSnapshots }: TimelineViewProps) {
  const [snapshots] = useState<Snapshot[]>(initialSnapshots)
  const [activeIndex, setActiveIndex] = useState(initialSnapshots.length - 1)
  const [selectedFeature, setSelectedFeature] = useState<string | null>(null)

  const features = useMemo(() => {
    const set = new Set(snapshots.map(s => s.feature))
    return Array.from(set).sort()
  }, [snapshots])

  const filtered = useMemo(() => {
    if (!selectedFeature) return snapshots
    return snapshots.filter(s => s.feature === selectedFeature)
  }, [snapshots, selectedFeature])

  // Clamp activeIndex when filter changes
  const safeIndex = Math.min(activeIndex, filtered.length - 1)
  const active = filtered[safeIndex] ?? null

  const formatDate = (iso: string) => {
    return new Date(iso).toLocaleDateString('en-US', {
      weekday: 'short', month: 'long', day: 'numeric', year: 'numeric',
    })
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden" style={{ background: 'var(--bg)' }}>

      {/* Nav */}
      <header
        className="flex items-center justify-between px-6 py-4 shrink-0"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold tracking-tight" style={{ color: 'var(--accent)' }}>
            Trails
          </span>
          <span style={{ color: 'var(--border)' }}>·</span>
          <span className="text-sm font-medium" style={{ color: 'var(--text)' }}>Spots</span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/compare"
            className="text-xs px-3 py-1.5 rounded-md transition-colors"
            style={{ color: 'var(--text-muted)', border: '1px solid var(--border)' }}
          >
            Compare
          </Link>
          <Link
            href="/upload"
            className="text-xs px-3 py-1.5 rounded-md font-medium transition-colors"
            style={{ background: 'var(--accent)', color: '#000' }}
          >
            + Add snapshot
          </Link>
        </div>
      </header>

      {/* Feature filter */}
      {features.length > 1 && (
        <div
          className="flex items-center gap-2 px-6 py-3 shrink-0 overflow-x-auto"
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          <button
            onClick={() => setSelectedFeature(null)}
            className="text-xs px-3 py-1 rounded-full whitespace-nowrap transition-all"
            style={{
              background: !selectedFeature ? 'var(--accent-dim)' : 'transparent',
              color: !selectedFeature ? 'var(--accent)' : 'var(--text-muted)',
              border: `1px solid ${!selectedFeature ? 'var(--accent)' : 'var(--border)'}`,
            }}
          >
            All
          </button>
          {features.map(f => (
            <button
              key={f}
              onClick={() => setSelectedFeature(f)}
              className="text-xs px-3 py-1 rounded-full whitespace-nowrap transition-all"
              style={{
                background: selectedFeature === f ? 'var(--accent-dim)' : 'transparent',
                color: selectedFeature === f ? 'var(--accent)' : 'var(--text-muted)',
                border: `1px solid ${selectedFeature === f ? 'var(--accent)' : 'var(--border)'}`,
              }}
            >
              {f}
            </button>
          ))}
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {filtered.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4">
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No snapshots yet</p>
            <Link
              href="/upload"
              className="text-xs px-4 py-2 rounded-md font-medium"
              style={{ background: 'var(--accent)', color: '#000' }}
            >
              Add your first snapshot
            </Link>
          </div>
        ) : (
          <>
            {/* Video player area */}
            <div className="flex-1 flex items-center justify-center p-6 overflow-hidden">
              <div className="flex flex-col items-center gap-4 w-full max-w-sm">
                {/* Phone-shaped video container */}
                <div
                  className="relative rounded-[2.5rem] overflow-hidden w-full"
                  style={{
                    aspectRatio: '9/19.5',
                    background: 'var(--surface)',
                    border: '2px solid var(--border)',
                    boxShadow: '0 32px 64px rgba(0,0,0,0.6)',
                    maxHeight: 'calc(100vh - 320px)',
                    maxWidth: '280px',
                  }}
                >
                  {active && (
                    <video
                      key={active.id}
                      src={active.video_url}
                      className="w-full h-full object-cover"
                      controls
                      playsInline
                    />
                  )}
                </div>

                {/* Metadata */}
                {active && (
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <span
                        className="text-xs px-2 py-0.5 rounded-full"
                        style={{ background: 'var(--accent-dim)', color: 'var(--accent)' }}
                      >
                        {active.feature}
                      </span>
                    </div>
                    <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>{active.title}</p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      {formatDate(active.created_at)}
                    </p>
                    {active.notes && (
                      <p className="text-xs mt-2 max-w-xs" style={{ color: 'var(--text-muted)' }}>
                        {active.notes}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Scrubber */}
            <div
              className="shrink-0"
              style={{ borderTop: '1px solid var(--border)', background: 'var(--surface)' }}
            >
              <Scrubber
                snapshots={filtered}
                activeIndex={safeIndex}
                onSelect={setActiveIndex}
              />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
