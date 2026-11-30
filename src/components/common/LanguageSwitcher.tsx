import { useTranslation } from 'react-i18next'

const languages = [
  { code: 'en', label: 'EN' },
  { code: 'uk', label: 'UA' },
] as const

export default function LanguageSwitcher() {
  const { i18n } = useTranslation()

  const currentLanguage =
    i18n.resolvedLanguage ?? i18n.language

  return (
    <div className="inline-flex items-center gap-1 rounded-md border border-white/25 p-1">
      {languages.map(({ code, label }) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={currentLanguage === code}
          onClick={() => void i18n.changeLanguage(code)}
          className={`cursor-pointer rounded px-2.5 py-1 text-xs font-semibold transition-colors ${
            currentLanguage === code
              ? 'bg-white text-[#123d3c]'
              : 'bg-transparent text-white hover:bg-white/10'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}