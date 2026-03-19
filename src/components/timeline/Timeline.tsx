'use client'

import { useState } from 'react'
import type { Recording } from '@/types'
import VideoScrubber from './VideoScrubber'

interface Props {
  initialRecordings: Recording[]
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatTime(dateStr: string): string {
  return new Date(dateStr).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
}

export default function Timeline({ initialRecordings }: Props) {
  const [selected, setSelected] = useState<Recording | null>(
    initialRecordings.length > 0 ? initialRecordings[initialRecordings.length - 1] : null
  )

  if (initialRecordings.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-trail-400 text-sm">No recordings yet.</p>
          <p className="text-trail-300 text-xs mt-1">Start recording at /record</p>
        </div>
      </div>
    )
  }

  // Group by date
  const byDate: Record<string, Recording[]> = {}
  for (const r of initialRecordings) {
    const date = formatDate(r.recorded_at)
    if (!byDate[date]) byDate[date] = []
    byDate[date].push(r)
  }

  return (
    <div className="min-h-screen flex">
      {/* Left — timeline */}
      <aside className="w-72 shrink-0 border-r border-trail-200 overflow-y-auto h-screen sticky top-0">
        <div className="p-6 border-b border-trail-200">
          <h1 className="text-lg font-semibold text-trail-900 tracking-tight">Trails</h1>
          <p className="text-xs text-trail-400 mt-0.5">Spots — {initialRecordings.length} recording{initialRecordings.length !== 1 ? 's' : ''}</p>
        </div>

        <div className="py-4">
          {Object.entries(byDate).reverse().map(([date, recordings]) => (
            <div key={date} className="mb-6">
              <p className="text-[11px] font-semibold text-trail-400 uppercase tracking-widest px-6 mb-2">{date}</p>
              <div className="flex flex-col gap-0.5">
                {[...recordings].reverse().map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setSelected(r)}
                    className={`text-left px-6 py-3 transition-colors ${
                      selected?.id === r.id
                        ? 'bg-trail-100 border-r-2 border-trail-700'
                        : 'hover:bg-trail-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-trail-900 leading-snug">{r.title}</p>
                      {r.version_tag && (
                        <span className="text-[10px] font-medium text-trail-500 bg-trail-100 px-1.5 py-0.5 rounded shrink-0 mt-0.5">
                          {r.version_tag}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-trail-400 mt-0.5">{formatTime(r.recorded_at)}</p>
                    {r.notes && (
                      <p className="text-xs text-trail-500 mt-1 line-clamp-2">{r.notes}</p>
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* Right — player */}
      <main className="flex-1 flex items-center justify-center p-12">
        {selected ? (
          <div className="flex gap-12 items-start max-w-3xl w-full">
            {/* Video */}
            <div className="w-64 shrink-0">
              <VideoScrubber recording={selected} />
            </div>

            {/* Metadata */}
            <div className="flex-1 pt-2">
              <div className="flex items-center gap-3 mb-1">
                <h2 className="text-2xl font-semibold text-trail-900 tracking-tight">{selected.title}</h2>
                {selected.version_tag && (
                  <span className="text-xs font-medium text-trail-600 bg-trail-100 px-2 py-1 rounded-md">
                    {selected.version_tag}
                  </span>
                )}
              </div>
              <p className="text-sm text-trail-400 mb-6">
                {formatDate(selected.recorded_at)} · {formatTime(selected.recorded_at)}
              </p>
              {selected.notes && (
                <p className="text-sm text-trail-700 leading-relaxed">{selected.notes}</p>
              )}
            </div>
          </div>
        ) : null}
      </main>
    </div>
  )
}
