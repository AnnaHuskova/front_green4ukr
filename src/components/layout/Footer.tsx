import { Heart } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export default function Footer() {
  const { t } = useTranslation()

  return (
    <footer className="mt-auto border-t border-brand-border bg-brand-background px-5 py-6 text-sm text-brand-muted sm:px-7">
      <div className="mx-auto max-w-platform space-y-5">

        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">

          <div className="max-w-2xl">
            <p>
              <strong className="text-brand-dark">
                Green4UKR
              </strong>
              {' · '}
              {t('footer.description')}
            </p>

            <p className="mt-1">
              {t('footer.programme')}
            </p>
          </div>

          <nav
            aria-label={t('footer.navigation')}
            className="flex shrink-0 flex-col items-start gap-2"
          >
            <a
              href="https://www.linkedin.com/groups/40614496/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Green4UKR LinkedIn"
              className="inline-flex items-center gap-2 text-brand-primary hover:underline"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-5 w-5 shrink-0"
                aria-hidden="true"
              >
                <path d="M19 0H5C2.239 0 0 2.239 0 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5V5c0-2.761-2.238-5-5-5zM8 19H5V8h3v11zM6.5 6.732a1.75 1.75 0 1 1 0-3.5 1.75 1.75 0 0 1 0 3.5zM20 19h-3v-5.604c0-3.368-4-3.113-4 0V19h-3V8h3v1.765c1.396-2.586 7-2.777 7 2.476V19z" />
              </svg>

              <span>LinkedIn</span>
            </a>

            <a
              href="#privacy"
              className="font-medium text-brand-primary hover:underline"
            >
              {t('footer.privacyPolicy')}
            </a>
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(
                  new Event('open-cookie-settings')
                )
              }
              className="text-left font-medium
                        text-brand-primary hover:underline"
            >
              {t('cookies.settings')}
            </button>
          </nav>
        </div>

        <div className="flex flex-col justify-between gap-3 border-t border-brand-border pt-4 sm:flex-row sm:items-center">
          <p className="text-xs">
            © 2026 · Green4UKR 
          </p>

          <p className="flex flex-wrap items-center gap-1 text-xs">
            <span>{t('footer.creditBefore')}</span>

            <Heart
              size={13}
              className="text-brand-primary"
              aria-hidden="true"
            />
            <span>{t('footer.creditAfter')}</span>
          
            <a
              href="https://www.linkedin.com/in/anna-huskova-nebopolelabs/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand-primary underline underline-offset-2"
            >
              Anna Huskova
            </a>
          </p>
        </div>

      </div>
    </footer>
  )
}