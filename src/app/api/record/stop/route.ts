import { NextResponse } from 'next/server'
import { validateApiSecret } from '@/lib/auth'
import { stopRecording } from '@/lib/recorder'

export async function POST(request: Request) {
  if (!validateApiSecret(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { path, startedAt } = await stopRecording()
    return NextResponse.json({ status: 'stopped', path, startedAt })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
