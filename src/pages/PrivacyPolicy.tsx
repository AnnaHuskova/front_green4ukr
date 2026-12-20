import { useTranslation } from 'react-i18next'

type PrivacySection = {
  title: string
  paragraphs?: string[]
  items?: string[]
}

export default function PrivacyPolicy() {
  const { t } = useTranslation()

  const sections = t('privacy.sections', {
    returnObjects: true,
  }) as PrivacySection[]

  return (
    <div className="mx-auto w-full max-w-4xl px-5 py-10 sm:px-7 sm:py-14">

      <div className="mb-8 border-b border-brand-border pb-6">
        <h1 className="text-3xl font-bold text-brand-dark sm:text-4xl">
          {t('privacy.title')}
        </h1>

        <p className="mt-3 font-semibold text-brand-primary">
          Green4UKR · Knowledge Hub
        </p>

        <p className="mt-2 text-sm text-brand-muted">
          {t('privacy.lastUpdated')}
        </p>
      </div>

      <div className="space-y-4 leading-relaxed text-brand-dark">
        <p>{t('privacy.introduction')}</p>
        <p>{t('privacy.principle')}</p>
      </div>

      <div className="mt-8 space-y-8">
        {Array.isArray(sections) &&
          sections.map((section, index) => (
            <section key={index} className="space-y-4">

              <h2 className="text-xl font-semibold text-brand-dark">
                {index + 1}. {section.title}
              </h2>

              {section.paragraphs?.map((paragraph, i) => (
                <p
                  key={i}
                  className="leading-relaxed text-brand-dark"
                >
                  {paragraph}
                </p>
              ))}

              {section.items && (
                <ul className="list-disc space-y-2 pl-6 leading-relaxed text-brand-dark">
                  {section.items.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              )}

              {index === 2 && (
                <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
                  <a
                    href="https://policies.google.com/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-primary underline underline-offset-2"
                  >
                    {t('privacy.googlePolicy')}
                  </a>

                  <a
                    href="https://www.cloudflare.com/privacypolicy/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-primary underline underline-offset-2"
                  >
                    {t('privacy.cloudflarePolicy')}
                  </a>
                </div>
              )}

              {index === 3 && (
                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(
                      new Event('open-cookie-settings')
                    )
                  }
                  className="rounded-lg border border-brand-primary px-4 py-2 text-sm font-medium text-brand-primary transition-colors hover:bg-brand-soft"
                >
                  {t('cookies.settings')}
                </button>
              )}

              {index === 6 && (
                <div className="flex flex-col items-start gap-2">
                    <a
                    href="mailto:nebopole@ukr.net"
                    className="text-brand-primary underline underline-offset-2"
                    >
                    nebopole@ukr.net
                    </a>

                    <a
                    href="mailto:christian.nussmueller@stadt.graz.at"
                    className="text-brand-primary underline underline-offset-2"
                    >
                    christian.nussmueller@stadt.graz.at
                    </a>
                </div>
                )}
            </section>
          ))}
      </div>
    </div>
  )
}