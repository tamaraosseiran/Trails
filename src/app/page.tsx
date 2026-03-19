import { createClient } from '@supabase/supabase-js'
import Timeline from '@/components/timeline/Timeline'
import type { Recording } from '@/types'

async function getRecordings(): Promise<Recording[]> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const { data } = await supabase
    .from('recordings')
    .select('*')
    .order('recorded_at', { ascending: true })

  return data ?? []
}

export const dynamic = 'force-dynamic'

export default async function Home() {
  const recordings = await getRecordings()
  return <Timeline initialRecordings={recordings} />
}
