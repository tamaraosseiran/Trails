'use client'

import { useState, useEffect, useRef } from 'react'
import RecorderPanel from '@/components/recorder/RecorderPanel'
import MetadataForm from '@/components/recorder/MetadataForm'
import type { RecordingStatus } from '@/types'

const SECRET_KEY = 'trails_api_secret'

export default function RecordPage() {
  const [secret, setSecret] = useState('')
  const [secretInput, setSecretInput] = useState('')
  const [status, setStatus] = useState<RecordingStatus>('idle')
  const [recordingPath, setRecordingPath] = useState<string | null>(null)
  const [startedAt, setStartedAt] = useState<Date | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Load secret from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(SECRET_KEY)
    if (stored) setSecret(stored)
  }, [])

  const headers = { 'x-api-secret': secret, 'Content-Type': 'application/json' }

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault()
    localStorage.setItem(SECRET_KEY, secretInput)
    setSecret(secretInput)
  }

  const handleStart = async () => {
    setError(null)
    setStatus('starting')
    try {
      const res = await fetch('/api/record/start', { method: 'POST', headers })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)
      setRecordingPath(json.path)
      setStartedAt(new Date())
      setStatus('recording')
    } catch (err) {
      setError(String(err))
      setStatus('error')
    }
  }

  const handleStop = async () => {
    setStatus('stopping')
    try {
      const res = await fetch('/api/record/stop', { method: 'POST', headers })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)
      setStatus('idle')
      setShowForm(true)
    } catch (err) {
      setError(String(err))
      setStatus('error')
    }
  }

  const handleSave = async (data: { title: string; notes: string; version_tag: string }) => {
    if (!recordingPath) return
    setStatus('uploading')
    setShowForm(false)
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          filePath: recordingPath,
          title: data.title,
          notes: data.notes,
          version_tag: data.version_tag,
          recorded_at: startedAt?.toISOString() ?? new Date().toISOString(),
        }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)
      setStatus('done')
      setRecordingPath(null)
      setStartedAt(null)
      setTimeout(() => setStatus('idle'), 3000)
    } catch (err) {
      setError(String(err))
      setStatus('error')
    }
  }

  const handleDiscard = () => {
    setShowForm(false)
    setRecordingPath(null)
    setStartedAt(null)
    setStatus('idle')
  }

  if (!secret) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <form onSubmit={handleUnlock} className="flex flex-col gap-4 w-80">
          <div>
            <h1 className="text-lg font-semibold text-trail-900 mb-1">Trails</h1>
            <p className="text-sm text-trail-500">Enter your API secret to record</p>
          </div>
          <input
            type="password"
            value={secretInput}
            onChange={(e) => setSecretInput(e.target.value)}
            placeholder="API secret"
            autoFocus
            className="px-3 py-2.5 text-sm bg-white border border-trail-200 rounded-lg focus:outline-none focus:border-trail-400"
          />
          <button
            type="submit"
            className="py-2.5 text-sm font-medium text-white bg-trail-900 rounded-lg hover:bg-trail-800 transition-colors"
          >
            Unlock
          </button>
        </form>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-80 flex flex-col items-center gap-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-lg font-semibold text-trail-900 tracking-tight">Trails</h1>
          <p className="text-xs text-trail-400 mt-0.5">Spots — Screen recorder</p>
        </div>

        {/* Recorder */}
        {!showForm && (
          <RecorderPanel
            status={status}
            onStart={handleStart}
            onStop={handleStop}
            startedAt={startedAt}
          />
        )}

        {/* Metadata form appears after stopping */}
        {showForm && (
          <div className="w-full">
            <p className="text-sm font-medium text-trail-700 mb-4 text-center">Recording saved — add details</p>
            <MetadataForm
              onSubmit={handleSave}
              onDiscard={handleDiscard}
              isUploading={status === 'uploading'}
            />
          </div>
        )}

        {error && (
          <p className="text-xs text-red-500 text-center">{error}</p>
        )}

        {/* Nav */}
        <a
          href="/"
          className="text-xs text-trail-400 hover:text-trail-600 transition-colors"
        >
          View trail →
        </a>
      </div>
    </div>
  )
}
