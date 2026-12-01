import type { ReactNode } from 'react'
import Header from './Header'
import Footer from './Footer'

interface LayoutProps {
  children: ReactNode
  onOpenAdmin: () => void
  onSignIn: () => void
}

export default function Layout({
  children,
  onOpenAdmin,
  onSignIn,
}: LayoutProps) {
  return (
    <>
      <Header
        onOpenAdmin={onOpenAdmin}
        onSignIn={onSignIn}
      />

      <main className="min-w-0 flex-1">
        {children}
      </main>

      <Footer />
    </>
  )
}