import { MapPin } from 'lucide-react'

interface CityMarkerProps {
  name: string
  position: string
  color: string
  selected: boolean
  highlighted: boolean
  onSelect: () => void
  onHover: (hovered: boolean) => void
}

export default function CityMarker({
  name,
  position,
  color,
  selected,
  highlighted,
  onSelect,
  onHover,
}: CityMarkerProps) {
  const active = selected || highlighted

  return (
    <button
      type="button"
      aria-label={name}
      aria-pressed={selected}
      onClick={onSelect}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      onFocus={() => onHover(true)}
      onBlur={() => onHover(false)}
      className={`
        absolute grid size-4
        -translate-x-1/2 -translate-y-1/2
        place-items-center rounded-full
        border-2 border-white text-white shadow
        transition-all duration-200
        sm:size-6
        ${position}
        ${color}
        ${
          active
            ? 'z-20 scale-125 ring-2 ring-[#10b981] shadow-md'
            : 'z-10'
        }
      `}
    >
      <MapPin size={12} aria-hidden="true" />
    </button>
  )
}