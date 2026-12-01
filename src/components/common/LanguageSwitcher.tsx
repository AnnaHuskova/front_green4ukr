import { useTranslation } from 'react-i18next'

const languages = [
  { code: 'en', label: 'EN' },
  { code: 'uk', label: 'UA' },
] as const

interface LanguageSwitcherProps {
  variant?: 'dark' | 'light'
}

export default function LanguageSwitcher({
  variant = 'dark',
}: LanguageSwitcherProps) {
  const { i18n } = useTranslation()

  const currentLanguage =
    i18n.resolvedLanguage ?? i18n.language

  const dark = variant === 'dark'

  return (
    <div
      className={`inline-flex shrink-0 items-center gap-1 rounded-lg border p-1 ${
        dark
          ? 'border-white/30'
          : 'border-[#dce5e3] bg-white'
      }`}
    >
      {languages.map(({ code, label }) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={currentLanguage === code}
          onClick={() => void i18n.changeLanguage(code)}
          className={`cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
            currentLanguage === code
              ? dark
                ? 'bg-white text-[#123d3c]'
                : 'bg-[#17644e] text-white'
              : dark
                ? 'text-white hover:bg-white/10'
                : 'text-[#123d3c] hover:bg-[#edf4f0]'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}