import { NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase-server'

export async function POST(request: Request) {
  const formData = await request.formData()
  const file = formData.get('file') as File
  const title = formData.get('title') as string
  const feature = formData.get('feature') as string
  const notes = formData.get('notes') as string

  if (!file || !title || !feature) {
    return NextResponse.json({ error: 'file, title, and feature are required' }, { status: 400 })
  }

  const supabase = createServerClient()

  // Ensure bucket exists
  await supabase.storage.createBucket('videos', { public: true }).catch(() => {})

  const ext = file.name.split('.').pop() || 'mp4'
  const fileName = `${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`
  const bytes = await file.arrayBuffer()

  const { data: storageData, error: storageError } = await supabase.storage
    .from('videos')
    .upload(fileName, bytes, { contentType: file.type || 'video/mp4', upsert: false })

  if (storageError) {
    return NextResponse.json({ error: storageError.message }, { status: 500 })
  }

  const { data: { publicUrl } } = supabase.storage.from('videos').getPublicUrl(storageData.path)

  const { data, error } = await supabase
    .from('snapshots')
    .insert({ title: title.trim(), feature: feature.trim(), notes: notes?.trim() || null, video_url: publicUrl })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ snapshot: data })
}
