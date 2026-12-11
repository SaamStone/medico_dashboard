import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Chraka AI Dashboard · Connected care',
  description: 'Organise health records, explore care options, and manage your family health with Chraka AI.',
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return children
}
