import { useTranslation } from 'react-i18next'
import { formatEventDates } from '../../lib/eventDates'
import type { EventWithPhotos } from '../../types/event'

interface EventTimelineProps {
  events: EventWithPhotos[]
  selectedId: string | null
  onSelect: (id: string) => void
}

const eventColors = {
  past: {
    dot: 'bg-emerald-700',
    badge: 'bg-emerald-50 text-emerald-900',
  },
  upcoming: {
    dot: 'bg-amber-600',
    badge: 'bg-amber-50 text-amber-900',
  },
}

export default function EventTimeline({
  events,
  selectedId,
  onSelect,
}: EventTimelineProps) {
  const { t, i18n } = useTranslation()

  return (
    <ol className="flex overflow-x-auto px-2 pt-3">
      {events.map((event) => (
        <li
          key={event.id}
          className="relative min-w-32 flex-1 border-t-2 border-brand-border pt-2 text-center"
        >
          <button
            type="button"
            aria-pressed={event.id === selectedId}
            onClick={() => onSelect(event.id)}
            className="min-h-12 w-full px-2 py-2 text-sm text-brand-dark aria-pressed:font-bold aria-pressed:underline"
          >
            <span
              aria-hidden="true"
              className={`absolute -top-2 left-1/2 size-3.5 -translate-x-1/2 rounded-full border-2 border-white ${eventColors[event.status].dot}`}
            />

            {formatEventDates(
              event.start_date,
              event.end_date,
              i18n.resolvedLanguage ?? 'en',
            )}

            <span
              className={`mx-auto mt-1 block w-fit rounded-full px-2 py-0.5 text-xs ${eventColors[event.status].badge}`}
            >
              {t(`home.${event.status}`)}
            </span>
          </button>
        </li>
      ))}
    </ol>
  )
}