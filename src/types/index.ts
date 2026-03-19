export interface Recording {
  id: string
  title: string
  notes: string | null
  version_tag: string | null
  recorded_at: string
  video_url: string
  thumbnail_url: string | null
  duration: number | null
  created_at: string
}

export type RecordingStatus =
  | 'idle'
  | 'starting'
  | 'recording'
  | 'stopping'
  | 'uploading'
  | 'done'
  | 'error'
