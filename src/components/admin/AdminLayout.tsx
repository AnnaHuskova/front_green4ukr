import type { ReactNode } from 'react'

interface AdminLayoutProps {
  sidebar: ReactNode
  children: ReactNode
}

export default function AdminLayout({
  sidebar,
  children,
}: AdminLayoutProps) {
  return (
    <div className="min-h-screen bg-[#f5f8f8]">
      <div className="mx-auto flex min-h-screen max-w-[1920px] flex-col lg:flex-row">

        <aside className="w-full shrink-0 border-b border-[#dce5e3] bg-white lg:w-64 lg:border-b-0 lg:border-r">
          {sidebar}
        </aside>

        <main className="min-w-0 flex-1 p-4 md:p-6 lg:p-8">
          {children}
        </main>

      </div>
    </div>
  )
}