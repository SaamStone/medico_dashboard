import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Medico | Your Health, Organised in One Calm Place',
  description:
    'Medico is a personal health platform that keeps medical records, lab results, blood profiles and family health details together. A calm, trustworthy product prototype.',
  openGraph: {
    title: 'Medico | Your Health, Organised in One Calm Place',
    description:
      'Medico is a personal health platform that keeps medical records, lab results, blood profiles and family health details together.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,500;0,700;1,400;1,700&family=Inter:wght@400;500;600&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
