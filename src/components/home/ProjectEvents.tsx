import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import EventTimeline from './EventTimeline'
import EventCard from './EventCard'
import EventModal from './EventModal'

import { getPublishedEvents } from '../../services/event.service'
import type { EventWithPhotos } from '../../types/event'

export default function ProjectEvents() {
  const { t, i18n } = useTranslation()

  const [events, setEvents] = useState<EventWithPhotos[]>([])
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [openedId, setOpenedId] = useState<string | null>(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const isUk = i18n.resolvedLanguage === 'uk'

  useEffect(() => {
    let active = true

    getPublishedEvents()
      .then((data) => {
        if (!active) return

        const sorted = [...data].sort((a, b) =>
          (a.start_date ?? '9999-12-31').localeCompare(
            b.start_date ?? '9999-12-31',
          ),
        )

        setEvents(sorted)
      })
      .catch((err) => {
        console.error('Unable to load project events:', err)

        if (active) setError(true)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const openedEvent = events.find(
    (event) => event.id === openedId,
  )

  function handleHover(id: string, hovered: boolean) {
    setHoveredId((current) =>
      hovered ? id : current === id ? null : current,
    )
  }

  function handleOpen(id: string) {
    setHoveredId(null)
    setOpenedId(id)
  }

  return (
    <section id="events" className="scroll-mt-6">

      <h2 className="mb-4 text-2xl font-bold text-brand-dark">
        {t('home.events')}
      </h2>

      {/* LOADING */}

      {loading && (
        <div
          role="status"
          className="h-32 animate-pulse rounded-[14px] bg-brand-soft"
        />
      )}

      {/* ERROR */}

      {!loading && error && (
        <p role="alert" className="text-sm text-brand-muted">
          {isUk
            ? 'Не вдалося завантажити події.'
            : 'Unable to load project events.'}
        </p>
      )}

      {/* EMPTY STATE */}

      {!loading && !error && events.length === 0 && (
        <p className="text-sm text-brand-muted">
          {isUk
            ? 'Поки немає опублікованих подій.'
            : 'No published events yet.'}
        </p>
      )}

      {/* EVENTS TIMELINE AND CARDS */}

      {!loading && !error && events.length > 0 && (
        <div className="overflow-x-auto pb-4">

          <ol className="flex min-w-full items-start px-1 pt-4">

            {events.map((event) => (
              <li
                key={event.id}
                className="flex min-w-[220px] flex-1 flex-col"
              >

                {/* TIMELINE */}

                <EventTimeline
                  event={event}
                  highlighted={hoveredId === event.id}
                  onOpen={() => handleOpen(event.id)}
                  onHoverChange={(hovered) =>
                    handleHover(event.id, hovered)
                  }
                />

                {/* EVENT CARD */}

                <div className="mt-3 px-1.5">

                  <EventCard
                    event={event}
                    highlighted={hoveredId === event.id}
                    onOpen={() => handleOpen(event.id)}
                    onHoverChange={(hovered) =>
                      handleHover(event.id, hovered)
                    }
                  />

                </div>

              </li>
            ))}

          </ol>

        </div>
      )}

      {/* EVENT MODAL */}

      {openedEvent && (
        <EventModal
          event={openedEvent}
          open={true}
          onClose={() => setOpenedId(null)}
        />
      )}

    </section>
  )
}