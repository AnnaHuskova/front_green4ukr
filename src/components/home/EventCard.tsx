import { useTranslation } from 'react-i18next'

import { getEventPhotoUrl } from '../../services/event.service'
import type { EventWithPhotos } from '../../types/event'

interface EventCardProps {
  event: EventWithPhotos
  highlighted?: boolean
  onOpen: () => void
  onHoverChange?: (hovered: boolean) => void
}

export default function EventCard({
  event,
  highlighted = false,
  onOpen,
  onHoverChange,
}: EventCardProps) {
  const { t, i18n } = useTranslation()

  const isUk = i18n.resolvedLanguage === 'uk'

  const title = isUk
    ? event.title_uk
    : event.title_en

  const description = isUk
    ? event.description_uk
    : event.description_en

  const cover =
    event.event_photos.find((photo) => photo.is_cover) ??
    event.event_photos[0]

  return (
    <article
      onMouseEnter={() => onHoverChange?.(true)}
      onMouseLeave={() => onHoverChange?.(false)}
      className={`flex w-full min-w-0 flex-col overflow-hidden rounded-[14px] border transition-all duration-200 ${
        highlighted
           ? 'border-[#10b981] ring-0.5 ring-[#10b981] bg-brand-soft shadow-md'
          : 'border-brand-border bg-white'
      }`}
    >
      {/* EVENT COVER */}

      {cover && (
        <img
          src={getEventPhotoUrl(cover.object_key)}
          alt={title}
          loading="lazy"
          className="block aspect-video w-full object-cover"
        />
      )}

      {/* EVENT CONTENT */}

      <div className="flex flex-col gap-2 p-3">

        {/* EVENT TITLE */}

        <h3 className="text-sm font-semibold text-brand-dark">
          {title}
        </h3>

        {/* EVENT DESCRIPTION */}

        <p className="text-sm leading-relaxed text-brand-muted">
          {description}
        </p>

        {/* READ MORE */}

        <div className="mt-1 flex justify-start">
          <button
            type="button"
            onClick={onOpen}
            onFocus={() => onHoverChange?.(true)}
            onBlur={() => onHoverChange?.(false)}
            className="inline-flex min-h-10 items-center rounded-lg bg-brand-primary px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
          >
            {t('home.eventMore')}
          </button>
        </div>

      </div>

    </article>
  )
}