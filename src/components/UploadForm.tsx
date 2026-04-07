'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function UploadForm() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [videoPreview, setVideoPreview] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [feature, setFeature] = useState('')
  const [notes, setNotes] = useState('')
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [existingFeatures, setExistingFeatures] = useState<string[]>([])
  const [showFeatureDropdown, setShowFeatureDropdown] = useState(false)
  const featureRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetch('/api/snapshots')
      .then(r => r.json())
      .then(data => {
        const features: string[] = Array.from(new Set((data.snapshots ?? []).map((s: { feature: string }) => s.feature)))
        setExistingFeatures(features)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (featureRef.current && !featureRef.current.contains(e.target as Node)) {
        setShowFeatureDropdown(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const filteredFeatures = existingFeatures.filter(f =>
    f.toLowerCase().includes(feature.toLowerCase()) && f.toLowerCase() !== feature.toLowerCase()
  )

  const handleFile = (f: File) => {
    if (!f.type.startsWith('video/')) {
      setError('Please upload a video file')
      return
    }
    setFile(f)
    setVideoPreview(URL.createObjectURL(f))
    setError(null)
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }, [])

  const onDragOver = (e: React.DragEvent) => { e.preventDefault(); setDragging(true) }
  const onDragLeave = () => setDragging(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file || !title || !feature) return

    setUploading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('title', title)
      formData.append('feature', feature)
      formData.append('notes', notes)

      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      const data = await res.json()

      if (!res.ok) throw new Error(data.error || 'Upload failed')
      router.push('/')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setUploading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg)' }}>
      {/* Nav */}
      <header
        className="flex items-center justify-between px-6 py-4"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold" style={{ color: 'var(--accent)' }}>Trails</span>
          <span style={{ color: 'var(--border)' }}>·</span>
          <span className="text-sm" style={{ color: 'var(--text)' }}>New snapshot</span>
        </div>
        <button
          onClick={() => router.back()}
          className="text-xs"
          style={{ color: 'var(--text-muted)' }}
        >
          Cancel
        </button>
      </header>

      <div className="flex-1 flex items-start justify-center p-8">
        <form onSubmit={handleSubmit} className="w-full max-w-lg flex flex-col gap-6">

          {/* Drop zone */}
          <div
            className="relative rounded-xl cursor-pointer transition-all duration-150 flex flex-col items-center justify-center gap-3"
            style={{
              minHeight: videoPreview ? 'auto' : 220,
              border: `1.5px dashed ${dragging ? 'var(--accent)' : 'var(--border)'}`,
              background: dragging ? 'var(--accent-dim)' : 'var(--surface)',
            }}
            onClick={() => !videoPreview && fileInputRef.current?.click()}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
          >
            {videoPreview ? (
              <div className="w-full rounded-xl overflow-hidden" style={{ aspectRatio: '9/16', maxHeight: 360 }}>
                <video
                  src={videoPreview}
                  className="w-full h-full object-cover"
                  controls
                  playsInline
                />
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setFile(null); setVideoPreview(null) }}
                  className="absolute top-3 right-3 text-xs px-2 py-1 rounded"
                  style={{ background: 'rgba(0,0,0,0.7)', color: 'var(--text)' }}
                >
                  Remove
                </button>
              </div>
            ) : (
              <>
                <div className="text-3xl opacity-30">↑</div>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  Drop a video or <span style={{ color: 'var(--accent)' }}>click to browse</span>
                </p>
                <p className="text-xs" style={{ color: 'var(--text-muted)', opacity: 0.6 }}>
                  MP4, MOV, any video format
                </p>
              </>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            className="hidden"
            onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f) }}
          />

          {/* Fields */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                Title
              </label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Map pins redesign"
                required
                className="w-full px-3 py-2.5 rounded-lg text-sm outline-none transition-colors"
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  color: 'var(--text)',
                }}
                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
              />
            </div>

            <div className="flex flex-col gap-1.5" ref={featureRef}>
              <label className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                Feature
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={feature}
                  onChange={e => { setFeature(e.target.value); setShowFeatureDropdown(true) }}
                  onFocus={e => { e.target.style.borderColor = 'var(--accent)'; setShowFeatureDropdown(true) }}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                  placeholder="e.g. Map, Search, Onboarding"
                  required
                  autoComplete="off"
                  className="w-full px-3 py-2.5 rounded-lg text-sm outline-none transition-colors"
                  style={{
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    color: 'var(--text)',
                  }}
                />
                {showFeatureDropdown && filteredFeatures.length > 0 && (
                  <div
                    className="absolute left-0 right-0 top-full mt-1 rounded-lg overflow-hidden z-10"
                    style={{ background: 'var(--surface-raised)', border: '1px solid var(--border)' }}
                  >
                    {filteredFeatures.map(f => (
                      <button
                        key={f}
                        type="button"
                        className="w-full text-left px-3 py-2 text-sm transition-colors"
                        style={{ color: 'var(--text)' }}
                        onMouseEnter={e => (e.currentTarget.style.background = 'var(--accent-dim)')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                        onMouseDown={() => { setFeature(f); setShowFeatureDropdown(false) }}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                Notes <span style={{ opacity: 0.5 }}>(optional)</span>
              </label>
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="What changed in this iteration?"
                rows={3}
                className="w-full px-3 py-2.5 rounded-lg text-sm outline-none resize-none transition-colors"
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  color: 'var(--text)',
                }}
                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
              />
            </div>
          </div>

          {error && (
            <p className="text-xs px-3 py-2 rounded-lg" style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171' }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={!file || !title || !feature || uploading}
            className="w-full py-3 rounded-lg text-sm font-semibold transition-all"
            style={{
              background: !file || !title || !feature || uploading ? 'var(--surface)' : 'var(--accent)',
              color: !file || !title || !feature || uploading ? 'var(--text-muted)' : '#000',
              cursor: !file || !title || !feature || uploading ? 'not-allowed' : 'pointer',
            }}
          >
            {uploading ? 'Uploading…' : 'Save to trail'}
          </button>
        </form>
      </div>
    </div>
  )
}
