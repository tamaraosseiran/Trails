import { createServerClient } from '@/lib/supabase-server'
import TimelineView from '@/components/TimelineView'
import type { Snapshot } from '@/types'

async function getSnapshots(): Promise<Snapshot[]> {
  const supabase = createServerClient()
  const { data } = await supabase
    .from('snapshots')
    .select('*')
    .order('created_at', { ascending: true })
  return data ?? []
}

export const dynamic = 'force-dynamic'

export default async function Home() {
  const snapshots = await getSnapshots()
  return <TimelineView initialSnapshots={snapshots} />
}
