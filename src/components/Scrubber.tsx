'use client'

import type { Snapshot } from '@/types'

interface ScrubberProps {
  snapshots: Snapshot[]
  activeIndex: number
  onSelect: (index: number) => void
}

export default function Scrubber({ snapshots, activeIndex, onSelect }: ScrubberProps) {
  if (snapshots.length === 0) return null

  const dates = snapshots.map(s => new Date(s.created_at).getTime())
  const minDate = Math.min(...dates)
  const maxDate = Math.max(...dates)
  const range = maxDate - minDate || 1

  const getPosition = (snapshot: Snapshot) => {
    if (snapshots.length === 1) return 50
    const t = new Date(snapshot.created_at).getTime()
    // Clamp between 2% and 98% so edge dots don't clip
    return 2 + ((t - minDate) / range) * 96
  }

  const formatDate = (iso: string) => {
    const d = new Date(iso)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  return (
    <div className="px-8 pb-8 pt-4 select-none">
      {/* Track */}
      <div className="relative h-8 flex items-center">
        {/* Base line */}
        <div className="absolute inset-x-0 h-px" style={{ background: 'var(--border)' }} />

        {/* Progress line */}
        <div
          className="absolute left-0 h-px transition-all duration-200"
          style={{
            background: 'var(--accent)',
            width: `${getPosition(snapshots[activeIndex])}%`,
            opacity: 0.5,
          }}
        />

        {/* Dots */}
        {snapshots.map((s, i) => (
          <button
            key={s.id}
            onClick={() => onSelect(i)}
            className="absolute -translate-x-1/2 transition-all duration-150 group"
            style={{ left: `${getPosition(s)}%` }}
            title={s.title}
          >
            <span
              className="block rounded-full transition-all duration-150"
              style={{
                width: i === activeIndex ? 12 : 8,
                height: i === activeIndex ? 12 : 8,
                background: i === activeIndex ? 'var(--accent)' : 'var(--text-muted)',
                boxShadow: i === activeIndex ? '0 0 0 3px var(--accent-dim)' : 'none',
                marginTop: i === activeIndex ? 0 : 2,
              }}
            />
          </button>
        ))}
      </div>

      {/* Date labels — only show for active and neighbors */}
      <div className="relative h-5 mt-1">
        {snapshots.map((s, i) => {
          const isActive = i === activeIndex
          return (
            <button
              key={s.id}
              onClick={() => onSelect(i)}
              className="absolute -translate-x-1/2 text-xs transition-all duration-150 whitespace-nowrap"
              style={{
                left: `${getPosition(s)}%`,
                color: isActive ? 'var(--accent)' : 'var(--text-muted)',
                opacity: isActive || Math.abs(i - activeIndex) <= 1 ? 1 : 0.4,
              }}
            >
              {formatDate(s.created_at)}
            </button>
          )
        })}
      </div>
    </div>
  )
}
