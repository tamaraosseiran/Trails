import { createServerClient } from '@/lib/supabase-server'
import CompareView from '@/components/CompareView'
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

export default async function ComparePage() {
  const snapshots = await getSnapshots()
  return <CompareView snapshots={snapshots} />
}
