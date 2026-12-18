import { useTranslation } from 'react-i18next'

export type AdminSection =
  | 'overview'
  | 'participants'
  | 'lectures'
  | 'events'
  | 'statistics'
  

interface AdminSidebarProps {
  activeSection: AdminSection
  onSectionChange: (section: AdminSection) => void
  onExit: () => void
}

const sections: AdminSection[] = [
  'overview',
  'participants',
  'lectures',
  'events',
  'statistics',
]

export default function AdminSidebar({
  activeSection,
  onSectionChange,
  onExit,
}: AdminSidebarProps) {
  const { t } = useTranslation()

  return (
    <div className="flex h-full flex-col">

      <div className="bg-[#123d3c] px-6 py-7 text-white">
        <h2 className="text-xl font-bold">
          Green4UKR
        </h2>

        <p className="mt-1 text-sm text-[#dcebe5]">
          {t('admin.title')}
        </p>
      </div>

      <nav className="flex-1 space-y-2 p-4">

        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-[#718581]">
          {t('admin.navigation.title')}
        </p>

        {sections.map((section) => (
          <button
            key={section}
            type="button"
            onClick={() => onSectionChange(section)}
            className={`w-full rounded-lg px-4 py-3 text-left text-sm font-medium transition-colors ${
              activeSection === section
                ? 'bg-[#17644e] text-white'
                : 'text-[#123d3c] hover:bg-[#edf4f0]'
            }`}
          >
            {t(`admin.navigation.${section}`)}
          </button>
        ))}

      </nav>

      <div className="border-t border-[#dce5e3] p-4">
        <button
          type="button"
          onClick={onExit}
          className="w-full rounded-lg border border-[#17644e] px-4 py-3 text-sm font-medium text-[#17644e] transition-colors hover:bg-[#edf4f0]"
        >
          {t('admin.navigation.backToHub')}
        </button>
      </div>

    </div>
  )
}