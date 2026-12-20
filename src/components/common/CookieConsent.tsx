import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Cookie } from 'lucide-react'
import {
  initAnalytics,
  disableAnalytics,
} from '../../services/analytics.service'

const CONSENT_KEY = 'green4ukr-cookie-consent'

export default function CookieConsent() {
  const { t } = useTranslation()

  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const consent = localStorage.getItem(CONSENT_KEY)

    if (consent === 'accepted') {
      initAnalytics()
    } else if (consent !== 'rejected') {
      setVisible(true)
    }

    const openSettings = () => setVisible(true)

    window.addEventListener(
      'open-cookie-settings',
      openSettings
    )

    return () => {
      window.removeEventListener(
        'open-cookie-settings',
        openSettings
      )
    }
  }, [])

  function acceptAnalytics() {
    localStorage.setItem(CONSENT_KEY, 'accepted')
    initAnalytics()
    setVisible(false)
  }

  function rejectAnalytics() {
  const previouslyAccepted =
    localStorage.getItem(CONSENT_KEY) === 'accepted'

  localStorage.setItem(CONSENT_KEY, 'rejected')

  disableAnalytics()
  setVisible(false)

  if (previouslyAccepted) {
    window.location.reload()
  }
}

  if (!visible) return null

  return (
    <section
      aria-label={t('cookies.title')}
      className="fixed inset-x-0 bottom-0 z-50 border-t
                 border-brand-border bg-white p-4
                 shadow-lg sm:p-6"
    >
      <div className="mx-auto flex max-w-platform
                      flex-col gap-4 lg:flex-row
                      lg:items-center lg:justify-between">

        <div className="flex items-start gap-3">

          <Cookie
            size={24}
            className="mt-1 shrink-0 text-brand-primary"
            aria-hidden="true"
          />

          <div>
            <h2 className="font-semibold text-brand-dark">
              {t('cookies.title')}
            </h2>

            <p className="mt-1 max-w-3xl text-sm
                          text-brand-muted">
              {t('cookies.description')}
            </p>
            <a
                href="#privacy"
                className="mt-2 inline-block text-sm font-medium text-brand-primary underline underline-offset-2"
                >
                {t('footer.privacyPolicy')}
            </a>
          </div>

        </div>

        <div className="flex flex-wrap gap-2 lg:shrink-0">

          <button
            type="button"
            onClick={rejectAnalytics}
            className="flex-1 rounded-lg border
                       border-brand-primary px-4 py-2.5
                       text-sm font-medium text-brand-primary
                       transition-colors hover:bg-brand-soft"
          >
            {t('cookies.reject')}
          </button>

          <button
            type="button"
            onClick={acceptAnalytics}
            className="flex-1 rounded-lg border
                       border-brand-primary px-4 py-2.5
                       text-sm font-medium text-brand-primary
                       transition-colors hover:bg-brand-soft"
          >
            {t('cookies.accept')}
          </button>

        </div>
      </div>
    </section>
  )
}