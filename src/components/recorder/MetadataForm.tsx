'use client'

interface Props {
  onSubmit: (data: { title: string; notes: string; version_tag: string }) => void
  onDiscard: () => void
  isUploading: boolean
}

export default function MetadataForm({ onSubmit, onDiscard, isUploading }: Props) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    onSubmit({
      title: (data.get('title') as string) || 'Untitled',
      notes: (data.get('notes') as string) || '',
      version_tag: (data.get('version_tag') as string) || '',
    })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-full">
      <div>
        <label className="block text-xs font-medium text-trail-600 mb-1.5" htmlFor="title">
          Title
        </label>
        <input
          id="title"
          name="title"
          type="text"
          required
          placeholder="e.g. Map pin redesign"
          autoFocus
          className="w-full px-3 py-2.5 text-sm bg-white border border-trail-200 rounded-lg text-trail-900 placeholder:text-trail-300 focus:outline-none focus:border-trail-400 transition-colors"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-trail-600 mb-1.5" htmlFor="version_tag">
          Version <span className="text-trail-300 font-normal">(optional)</span>
        </label>
        <input
          id="version_tag"
          name="version_tag"
          type="text"
          placeholder="e.g. v2.1"
          className="w-full px-3 py-2.5 text-sm bg-white border border-trail-200 rounded-lg text-trail-900 placeholder:text-trail-300 focus:outline-none focus:border-trail-400 transition-colors"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-trail-600 mb-1.5" htmlFor="notes">
          Notes <span className="text-trail-300 font-normal">(optional)</span>
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          placeholder="What did you change?"
          className="w-full px-3 py-2.5 text-sm bg-white border border-trail-200 rounded-lg text-trail-900 placeholder:text-trail-300 focus:outline-none focus:border-trail-400 transition-colors resize-none"
        />
      </div>

      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          disabled={isUploading}
          className="flex-1 py-2.5 text-sm font-medium text-white bg-trail-900 rounded-lg hover:bg-trail-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isUploading ? 'Saving...' : 'Save to trail'}
        </button>
        <button
          type="button"
          onClick={onDiscard}
          disabled={isUploading}
          className="px-4 py-2.5 text-sm font-medium text-trail-600 bg-trail-50 rounded-lg hover:bg-trail-100 disabled:opacity-50 transition-colors"
        >
          Discard
        </button>
      </div>
    </form>
  )
}
