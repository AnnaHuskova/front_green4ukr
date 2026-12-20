const GA_ID = import.meta.env.VITE_GA_MEASUREMENT_ID

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

let initialized = false

export function initAnalytics() {
  if (!GA_ID || initialized) return

    Object.assign(window, {
    [`ga-disable-${GA_ID}`]: false,
    })

    initialized = true

  window.dataLayer = window.dataLayer || []

  window.gtag = function () {
    window.dataLayer?.push(arguments)
  }

  const script = document.createElement('script')

  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`

  document.head.appendChild(script)

  window.gtag('js', new Date())

    window.gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    })

    window.gtag('config', GA_ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: window.location.origin + window.location.pathname,
    page_referrer: document.referrer
        ? new URL(document.referrer).origin
        : '',
    })
}

export function trackEvent(
  eventName: string,
  parameters: Record<string, unknown> = {}
) {
  if (!initialized) return

  window.gtag?.('event', eventName, parameters)
}
export function disableAnalytics() {
  if (GA_ID) {
    Object.assign(window, {
      [`ga-disable-${GA_ID}`]: true,
    })
  }

  initialized = false

  const cookies = document.cookie.split(';')

  const domains = [
    '',
    window.location.hostname,
    '.green4ukr.org',
  ]

  cookies.forEach((cookie) => {
    const name = cookie.split('=')[0].trim()

    if (
      name === '_ga' ||
      name.startsWith('_ga_') ||
      name === '_gid' ||
      name.startsWith('_gat')
    ) {
      domains.forEach((domain) => {
        document.cookie =
          `${name}=; Max-Age=0; path=/` +
          (domain ? `; domain=${domain}` : '')
      })
    }
  })
}