import type { Metadata } from 'next'
import './globals.css'
import ScreenProtection from '@/components/ScreenProtection'
import RecordingDetector from '@/components/RecordingDetector'

export const metadata: Metadata = {
  title: 'Unur-AIgpt Clone',
  description: 'Unur-AIgpt Clone with OpenAI API',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <ScreenProtection />
        <RecordingDetector />
        {children}
      </body>
    </html>
  )
}
