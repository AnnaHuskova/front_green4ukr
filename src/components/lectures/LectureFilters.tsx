interface LectureFiltersProps {
  search: string
  topic: string
  topics: string[]
  onSearchChange: (value: string) => void
  onTopicChange: (value: string) => void
  onReset: () => void
}

const fieldClass =
  'min-h-[45px] rounded-[9px] border border-[#cbdad7] bg-white px-[14px] py-3 text-brand-text outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/10'

export default function LectureFilters({
  search,
  topic,
  topics,
  onSearchChange,
  onTopicChange,
  onReset,
}: LectureFiltersProps) {
  return (
    <div className="mb-6 flex flex-wrap gap-[10px]">

      <input
        className={`${fieldClass} min-w-[220px] flex-1 max-[650px]:w-full max-[650px]:min-w-0`}
        type="search"
        placeholder="Search lectures, speakers or organisations..."
        aria-label="Search lectures"
        value={search}
        onChange={(event) =>
          onSearchChange(event.target.value)
        }
      />

      <select
        className={`${fieldClass} min-w-[200px] max-[650px]:w-full`}
        aria-label="Filter by topic"
        value={topic}
        onChange={(event) =>
          onTopicChange(event.target.value)
        }
      >
        <option value="all">
          All topics
        </option>

        {topics.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>

      <button
        type="button"
        className="rounded-[9px] border border-[#bdd0cc] bg-white px-[15px] py-[11px] font-semibold text-[#16473e] transition-colors hover:bg-brand-soft max-[650px]:w-full"
        onClick={onReset}
      >
        Reset filters
      </button>

    </div>
  )
}