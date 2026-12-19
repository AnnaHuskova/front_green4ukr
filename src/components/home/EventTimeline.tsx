import { useTranslation } from 'react-i18next'

import { formatEventDates } from '../../lib/eventDates'
import type { EventWithPhotos } from '../../types/event'

interface EventTimelineProps {
  event: EventWithPhotos
  highlighted?: boolean
  onOpen: () => void
  onHoverChange?: (hovered: boolean) => void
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
  event,
  highlighted = false,
  onOpen,
  onHoverChange,
}: EventTimelineProps) {
  const { t, i18n } = useTranslation()

  const colors = eventColors[event.status]

  return (
    <div className="relative w-full border-t-2 border-brand-border pt-3">

      {/* TIMELINE DOT */}

      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-2 left-1/2 size-3.5 -translate-x-1/2 rounded-full border-2 border-white transition-all duration-200 ${
          colors.dot
        } ${
          highlighted
            ? 'scale-150 ring-4 ring-brand-light'
            : ''
        }`}
      />

      {/* EVENT DATE AND STATUS */}

      <button
        type="button"
        onClick={onOpen}
        onMouseEnter={() => onHoverChange?.(true)}
        onMouseLeave={() => onHoverChange?.(false)}
        onFocus={() => onHoverChange?.(true)}
        onBlur={() => onHoverChange?.(false)}
        className={`flex min-h-20 w-full flex-col items-center justify-start gap-1 rounded-lg px-2 py-2 text-center transition-all duration-200 ${
          highlighted
            ? 'bg-brand-soft text-brand-primary'
            : 'text-brand-dark'
        }`}
      >

        <span
          className={`text-sm font-semibold transition-colors duration-200 ${
            highlighted ? 'underline' : ''
          }`}
        >
          {formatEventDates(
            event.start_date,
            event.end_date,
            i18n.resolvedLanguage ?? 'en',
          )}
        </span>

        <span
          className={`rounded-full px-2 py-0.5 text-xs ${colors.badge}`}
        >
          {t(`home.${event.status}`)}
        </span>

      </button>

    </div>
  )
}