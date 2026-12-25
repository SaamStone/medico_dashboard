import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Chraka AI · Connected care',
  description: 'A connected health dashboard for records, doctors, family care and AI support.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
      </head>
      <body>{children}</body>
    </html>
  )
}
