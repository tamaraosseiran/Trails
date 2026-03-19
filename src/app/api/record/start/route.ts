import { NextResponse } from 'next/server'
import { validateApiSecret } from '@/lib/auth'
import { startRecording, isRecording } from '@/lib/recorder'

export async function POST(request: Request) {
  if (!validateApiSecret(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if (isRecording()) {
    return NextResponse.json({ error: 'Already recording' }, { status: 409 })
  }

  const outputPath = process.env.RECORDING_TMP_PATH ?? '/tmp/trails_recording.mp4'

  try {
    await startRecording(outputPath)
    return NextResponse.json({ status: 'recording', path: outputPath })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
