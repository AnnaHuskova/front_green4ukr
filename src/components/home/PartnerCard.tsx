import { ExternalLink } from 'lucide-react'
import { useTranslation } from 'react-i18next'

interface PartnerCardProps {
  id: string
  logo: string
  url: string
}

export default function PartnerCard({
  id,
  logo,
  url,
}: PartnerCardProps) {
  const { t } = useTranslation()

  const key = `home.partnerDetails.${id}`

  const name = t(`${key}.name`)

  const unit = t(`${key}.unit`, {
    defaultValue: '',
  })

  const description = t(`${key}.description`, {
    defaultValue: '',
  })

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full items-center gap-4 rounded-[14px] border border-brand-border bg-white p-5 transition-colors hover:border-brand-primary hover:bg-brand-soft sm:gap-6"
    >

      {/* PARTNER INFORMATION */}

      <div className="min-w-0 flex-1">

        <h3 className="text-base font-bold leading-snug text-brand-dark sm:text-lg">
          {name}
        </h3>

        {unit && (
          <p className="mt-2 text-sm font-medium leading-snug text-brand-primary">
            {unit}
          </p>
        )}

        {description && (
          <p className="mt-2 text-sm leading-relaxed text-brand-muted">
            {description}
          </p>
        )}

        <span className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-brand-primary group-hover:underline">

          {t('home.partnerWebsite')}

          <ExternalLink
            size={14}
            aria-hidden="true"
          />

        </span>

      </div>


      {/* PARTNER LOGO */}

      <div className="flex w-[28%] max-w-[160px] shrink-0 items-center justify-center">

        <img
          src={
            import.meta.env.BASE_URL +
            'logos/partners/' +
            logo
          }
          alt={name}
          loading="lazy"
          className="max-h-[120px] w-full object-contain"
        />

      </div>

    </a>
  )
}