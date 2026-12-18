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
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [eventOpen, setEventOpen] = useState(false)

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
        setSelectedId(sorted[0]?.id ?? null)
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

  const selectedEvent =
    events.find((event) => event.id === selectedId) ??
    events[0]

  return (
    <section id="events" className="scroll-mt-6">

      <h2 className="mb-4 text-2xl font-bold text-brand-dark">
        {t('home.events')}
      </h2>

      {loading && (
        <div
          role="status"
          className="h-32 animate-pulse rounded-[14px] bg-brand-soft"
        />
      )}

      {!loading && error && (
        <p role="alert" className="text-sm text-brand-muted">
          {isUk
            ? 'Не вдалося завантажити події.'
            : 'Unable to load project events.'}
        </p>
      )}

      {!loading && !error && events.length === 0 && (
        <p className="text-sm text-brand-muted">
          {isUk
            ? 'Поки немає опублікованих подій.'
            : 'No published events yet.'}
        </p>
      )}

      {!loading && !error && selectedEvent && (
        <>
          <EventTimeline
            events={events}
            selectedId={selectedEvent.id}
            onSelect={(id) => {
              setSelectedId(id)
              setEventOpen(false)
            }}
          />

          <EventCard
            event={selectedEvent}
            onOpen={() => setEventOpen(true)}
          />

          <EventModal
            event={selectedEvent}
            open={eventOpen}
            onClose={() => setEventOpen(false)}
          />
        </>
      )}

    </section>
  )
}