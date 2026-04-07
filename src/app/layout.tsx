import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Trails — Spots',
  description: 'Visual iteration history for Spots',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen" style={{ background: 'var(--bg)' }}>
        {children}
      </body>
    </html>
  )
}
