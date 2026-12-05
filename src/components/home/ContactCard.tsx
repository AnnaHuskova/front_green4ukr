import { useTranslation } from 'react-i18next'
import { Mail } from 'lucide-react'

interface ContactCardProps {
  id: string
  photo: string
  email: string
  url?: string
}

export default function ContactCard({
  id,
  photo,
  email,
  url,
}: ContactCardProps) {

  const { t } = useTranslation()

  const key = `home.contactDetails.${id}`

  return (

    <article className="h-full rounded-[14px] border border-brand-border bg-white p-5">

      <div className="flex flex-col-reverse items-start gap-5 sm:flex-row">

        {/* CONTACT INFORMATION */}

        <div className="flex min-w-0 flex-1 flex-col">

          <h3 className="text-lg font-bold text-brand-dark">
            {t(`${key}.name`)}
          </h3>

          <p className="mt-1 text-sm font-semibold text-brand-primary">
            {t(`${key}.role`)}
          </p>

          <p className="mt-4 text-sm leading-relaxed text-brand-dark">
            {t(`${key}.description`)}
          </p>

          <div className="mt-3 text-sm leading-relaxed text-brand-muted">

            {url ? (

              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-brand-primary underline"
              >
                {t(`${key}.organisation`)}
              </a>

            ) : (

              <span className="font-medium">
                {t(`${key}.organisation`)}
              </span>

            )}

          </div>

          <a
            href={`mailto:${email}`}
            className="mt-4 flex items-center gap-2 text-sm text-brand-primary"
            >
            <Mail
                size={16}
                strokeWidth={1.8}
                className="shrink-0"
                aria-hidden="true"
            />

            <span className="break-all underline underline-offset-2">
                {email}
            </span>
            </a>

        </div>

        {/* CONTACT PHOTO */}

        <div className="w-28 shrink-0 sm:w-32 xl:w-36">

          <img
            src={`${import.meta.env.BASE_URL}images/${photo}`}
            alt={t(`${key}.name`)}
            loading="lazy"
            className="aspect-square w-full rounded-lg object-cover object-top"
          />

        </div>

      </div>

    </article>

  )
}