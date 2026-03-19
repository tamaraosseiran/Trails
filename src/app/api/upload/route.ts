import { NextResponse } from 'next/server'
import { validateApiSecret } from '@/lib/auth'
import { createClient } from '@supabase/supabase-js'
import fs from 'fs/promises'
import path from 'path'

export async function POST(request: Request) {
  if (!validateApiSecret(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { filePath, title, notes, version_tag, recorded_at } = body

  if (!filePath || !title) {
    return NextResponse.json({ error: 'filePath and title are required' }, { status: 400 })
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  let fileBuffer: Buffer
  try {
    fileBuffer = await fs.readFile(filePath)
  } catch {
    return NextResponse.json({ error: 'Could not read recording file' }, { status: 500 })
  }

  const fileName = `${Date.now()}_${path.basename(filePath)}`

  const { data: storageData, error: storageError } = await supabase.storage
    .from('recordings')
    .upload(fileName, fileBuffer, { contentType: 'video/mp4', upsert: false })

  if (storageError) {
    return NextResponse.json({ error: storageError.message }, { status: 500 })
  }

  const { data: { publicUrl } } = supabase.storage
    .from('recordings')
    .getPublicUrl(storageData.path)

  const { data, error } = await supabase
    .from('recordings')
    .insert({
      title: title.trim(),
      notes: notes?.trim() || null,
      version_tag: version_tag?.trim() || null,
      recorded_at: recorded_at ?? new Date().toISOString(),
      video_url: publicUrl,
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  // Clean up tmp file
  await fs.unlink(filePath).catch(() => {})

  return NextResponse.json({ recording: data })
}
