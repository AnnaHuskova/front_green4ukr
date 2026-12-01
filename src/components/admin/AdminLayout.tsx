import type { ReactNode } from 'react'
import { LogOut } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../contexts/AuthContext'

interface AdminLayoutProps {
  sidebar: ReactNode
  children: ReactNode
}

export default function AdminLayout({
  sidebar,
  children,
}: AdminLayoutProps) {
  const { t } = useTranslation()
  const { signOut } = useAuth()

  return (
    <div className="min-h-screen bg-[#f5f8f8]">
      <div className="mx-auto flex min-h-screen max-w-[1920px] flex-col lg:flex-row">

        <aside className="w-full shrink-0 border-b border-[#dce5e3] bg-white lg:w-64 lg:border-b-0 lg:border-r">
          {sidebar}
        </aside>

        <main className="min-w-0 flex-1 p-4 md:p-6 lg:p-8">

          <div className="mb-4 flex justify-end">
            <button
              type="button"
              onClick={() => void signOut().catch(console.error)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#dce5e3] bg-white px-4 py-2 text-sm font-medium text-[#123d3c] transition-colors hover:bg-[#e8f0ee]"
            >
              <LogOut size={16} />
              {t('common.signOut')}
            </button>
          </div>

          {children}

        </main>

      </div>
    </div>
  )
}