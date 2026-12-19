import { X } from 'lucide-react'
import { useTranslation } from 'react-i18next'

interface PopupPartner {
  id: string
  logo: string
  url: string
}

interface CityPopupProps {
  city: string
  country: string
  position: string
  partners: PopupPartner[]
  onClose: () => void
}

export default function CityPopup({
  city,
  country,
  position,
  partners,
  onClose,
}: CityPopupProps) {
  const { t } = useTranslation()

  return (
    <div
      role="dialog"
      aria-label={`${city} | ${country}`}
      className={`
        absolute z-30 w-48
        -translate-x-1/2 -translate-y-full
        -mt-5 rounded-xl
        border border-brand-border
        bg-white p-3 shadow-lg
        sm:w-60
        ${position}
      `}
    >

      {/* POPUP HEADER */}

      <div className="mb-2 flex items-center justify-between gap-2">

        <h3 className="text-sm font-semibold text-brand-dark">
          {city} | {country}
        </h3>

        <button
          type="button"
          aria-label={t('home.eventClose')}
          onClick={onClose}
          className="grid size-6 shrink-0 place-items-center rounded-md text-brand-muted hover:bg-brand-soft hover:text-brand-primary"
        >
          <X size={14} aria-hidden="true" />
        </button>

      </div>

      {/* CITY PARTNERS */}

      {partners.length > 0 && (
        <div className="divide-y divide-brand-border border-t border-brand-border">

          {partners.map(partner => {

                        const key = `home.partnerDetails.${partner.id}`

            const name = t(`${key}.name`)

            const unit = t(`${key}.unit`, {
            defaultValue: '',
            })

            const municipalPartners = [
            'graz',
            'vienna',
            'stPoelten',
            'lviv',
            'zhytomyr',
            'iprPrague',
            ]

            const displayName =
            municipalPartners.includes(partner.id) && unit
                ? unit
                : name

            return (
              <a
                key={partner.id}
                href={partner.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 py-3 transition-colors hover:text-brand-primary"
              >

                <span className="min-w-0 flex-1 text-xs font-semibold leading-snug">
                  {displayName}
                </span>

                <img
                  src={
                    import.meta.env.BASE_URL +
                    'logos/partners/' +
                    partner.logo
                  }
                  alt={displayName}
                  loading="lazy"
                  className="max-h-12 w-16 shrink-0 object-contain"
                />

              </a>
            )
          })}

        </div>
      )}

      {/* POPUP POINTER */}

      <span
        aria-hidden="true"
        className="absolute -bottom-1.5 left-1/2 size-3 -translate-x-1/2 rotate-45 border-b border-r border-brand-border bg-white"
      />

    </div>
  )
}