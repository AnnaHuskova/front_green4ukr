import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { X } from 'lucide-react'

import { getEventPhotoUrl } from '../../services/event.service'
import { formatEventDates } from '../../lib/eventDates'

import type { EventWithPhotos } from '../../types/event'

interface EventModalProps {
  event: EventWithPhotos
  open: boolean
  onClose: () => void
}

export default function EventModal({
  event,
  open,
  onClose,
}: EventModalProps) {
  const { t, i18n } = useTranslation()
  const dialog = useRef<HTMLDialogElement>(null)

  const isUk = i18n.resolvedLanguage === 'uk'

  const title = isUk
    ? event.title_uk
    : event.title_en

  const details = isUk
    ? event.details_uk
    : event.details_en

  const dateLabel = formatEventDates(
    event.start_date,
    event.end_date,
    i18n.resolvedLanguage ?? 'en',
  )

  const photos = [...event.event_photos].sort(
    (a, b) => a.sort_order - b.sort_order,
  )

  useEffect(() => {
    const element = dialog.current

    if (open && element && !element.open) {
      element.showModal()
    }

    if (!open && element?.open) {
      element.close()
    }
  }, [open])

  return (
    <dialog
      ref={dialog}
      aria-labelledby="project-event-title"
      onClose={onClose}
      className="m-auto max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-4xl overflow-y-auto rounded-2xl border border-brand-border bg-white text-brand-dark backdrop:bg-brand-dark/70"
    >
      {open && (
        <>
          <div className="sticky top-0 flex items-center justify-between gap-3 border-b border-brand-border bg-white p-4 sm:px-6">

            <h3
              id="project-event-title"
              className="text-lg font-bold sm:text-xl"
            >
              {title}
            </h3>

            <button
              type="button"
              onClick={onClose}
              aria-label={t('home.eventClose')}
              className="grid size-11 shrink-0 place-items-center rounded-lg border border-brand-border"
            >
              <X size={20} aria-hidden="true" />
            </button>

          </div>

          <div className="space-y-4 p-4 sm:p-6">

            <p className="text-sm font-semibold text-brand-muted">
              {dateLabel}
            </p>

            <p className="whitespace-pre-line leading-relaxed">
              {details}
            </p>

            {event.materials_url && (
              <a
                href={event.materials_url}
                onClick={onClose}
                className="font-semibold text-brand-primary underline"
              >
                {t('home.materials')}
              </a>
            )}

            {photos.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-2">

                {photos.map((photo, index) => {
                  const caption = isUk
                    ? photo.caption_uk
                    : photo.caption_en

                  return (
                    <figure key={photo.id}>

                      <img
                        src={getEventPhotoUrl(photo.object_key)}
                        alt={
                          caption ||
                          t('home.eventPhoto', {
                            title,
                            number: index + 1,
                          })
                        }
                        loading="lazy"
                        className="w-full rounded-lg"
                      />

                      {caption && (
                        <figcaption className="mt-1 text-xs text-brand-muted">
                          {caption}
                        </figcaption>
                      )}

                    </figure>
                  )
                })}

              </div>
            )}

          </div>
        </>
      )}
    </dialog>
  )
}