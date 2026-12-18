import { useTranslation } from 'react-i18next'
import { getEventPhotoUrl } from '../../services/event.service'
import type { EventWithPhotos } from '../../types/event'

interface EventCardProps {
  event: EventWithPhotos
  onOpen: () => void
}

export default function EventCard({
  event,
  onOpen,
}: EventCardProps) {
  const { t, i18n } = useTranslation()

  const isUk = i18n.resolvedLanguage === 'uk'

  const title = isUk ? event.title_uk : event.title_en

  const description = isUk
    ? event.description_uk
    : event.description_en

  const cover =
    event.event_photos.find((photo) => photo.is_cover) ??
    event.event_photos[0]

  return (
    <article
      className={`mt-3 grid gap-4 rounded-[14px] border border-brand-border bg-white p-5 ${
        cover ? 'sm:grid-cols-[auto_1fr]' : ''
      }`}
      aria-live="polite"
    >
      {cover && (
        <img
          src={getEventPhotoUrl(cover.object_key)}
          alt={title}
          loading="lazy"
          className="aspect-video w-full rounded-lg object-cover sm:w-48"
        />
      )}

      <div>
        <h3 className="font-semibold">
          {title}
        </h3>

        <p className="mt-2 text-brand-muted">
          {description}
        </p>

        <button
          type="button"
          onClick={onOpen}
          className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-brand-primary px-4 font-semibold text-white"
        >
          {t('home.eventMore')}
        </button>
      </div>
    </article>
  )
}