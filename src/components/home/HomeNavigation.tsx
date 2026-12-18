import { useTranslation } from 'react-i18next'

const sections = [
  'description',
  'cities',
  'events',
  'partners',
  'contacts',
] as const

export default function HomeNavigation() {
  const { t } = useTranslation()

  return (
    <nav
      aria-label={t('home.sectionNavigation.label')}
      className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 py-2 sm:gap-x-10"
    >
      {sections.map(section => (
        <button
          key={section}
          type="button"
          onClick={() =>
            document.getElementById(section)?.scrollIntoView({
              behavior: 'smooth',
              block: 'start',
            })
          }
          className="text-base font-semibold text-brand-primary transition-colors hover:text-brand-dark hover:underline"
        >
          {t(`home.sectionNavigation.${section}`)}
        </button>
      ))}
    </nav>
  )
}