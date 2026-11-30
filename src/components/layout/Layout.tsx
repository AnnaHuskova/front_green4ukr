import type { ReactNode } from 'react'
import Header from './Header'
import Footer from './Footer'

interface LayoutProps {
  children: ReactNode
  onOpenAdmin: () => void
}

export default function Layout({
  children,
  onOpenAdmin,
}: LayoutProps) {
  return (
    <>
      <Header onOpenAdmin={onOpenAdmin} />

      <main className="min-w-0 flex-1">
        {children}
      </main>

      <Footer />
    </>
  )
}