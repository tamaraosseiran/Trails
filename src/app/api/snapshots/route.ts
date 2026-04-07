import { NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase-server'

export async function GET() {
  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('snapshots')
    .select('*')
    .order('created_at', { ascending: true })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ snapshots: data ?? [] })
}

export async function POST(request: Request) {
  const body = await request.json()
  const { title, feature, notes, video_url } = body

  if (!title || !feature || !video_url) {
    return NextResponse.json({ error: 'title, feature, and video_url are required' }, { status: 400 })
  }

  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('snapshots')
    .insert({ title: title.trim(), feature: feature.trim(), notes: notes?.trim() || null, video_url })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ snapshot: data })
}
