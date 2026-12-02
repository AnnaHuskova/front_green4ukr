import { Play, FileText } from 'lucide-react'
import type { LectureCatalogueItem as Lecture } from '../../types/lecture'

interface LectureCardProps {
  lecture: Lecture
  onWatch: (lecture: Lecture) => void
  onPresentation: (lecture: Lecture) => void
}

const buttonClass =
  'inline-flex items-center justify-center gap-2 rounded-[9px] border px-3 py-2.5 text-xs font-semibold transition-colors'

export default function LectureCard({
  lecture,
  onWatch,
  onPresentation,
}: LectureCardProps) {
  return (
    <article className="flex flex-col overflow-hidden rounded-[14px] border border-brand-border bg-white shadow-[0_3px_13px_#123d3c09]">

      {/* Video preview */}

      <div className="relative flex aspect-video items-center justify-center overflow-hidden bg-linear-to-br from-brand-dark to-[#2b7763] text-white">

        <div
          aria-hidden="true"
          className="pointer-events-none absolute size-[260px] translate-x-[90px] translate-y-[60px] rounded-full border border-white/15"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute size-[180px] -translate-x-[125px] -translate-y-[85px] rounded-full border border-white/15"
        />

        <span className="absolute top-[14px] left-[15px] z-10 text-[11px] font-bold uppercase tracking-[0.08em] text-[#e4f3eb]">
          Green4UKR · Lecture
        </span>

        <button
          type="button"
          className="relative z-10 grid size-[58px] place-items-center rounded-full bg-white/95 pl-1 text-brand-primary transition-transform hover:scale-105"
          disabled={!lecture.has_video}
          onClick={() => onWatch(lecture)}
          aria-label={`Watch ${lecture.title}`}
        >
          <Play size={24} fill="currentColor" />
        </button>

      </div>

      {/* Lecture information */}

      <div className="flex flex-1 flex-col p-[18px]">

        <span className="self-start rounded-[5px] bg-brand-soft px-2 py-[5px] text-[11px] font-bold text-brand-primary">
          {lecture.topic}
        </span>

        <h3 className="mt-[13px] mb-[9px] text-[19px] leading-[1.35] font-bold">
          {lecture.title}
        </h3>

        <p className="mb-[5px] text-[13px] font-semibold text-[#365b54]">
          {lecture.speaker}
        </p>

        <p className="mb-3 text-xs text-[#748985]">
          {lecture.speaker_position && `${lecture.speaker_position} · `}{lecture.organisation}
        </p>

        <p className="mb-[18px] flex-1 text-[13px] leading-[1.55] text-[#607773]">
          {lecture.description}
        </p>

        {/* Actions */}

        <div className="mt-auto flex flex-wrap gap-2">

          <button
            type="button"
            className={`${buttonClass} border-brand-primary bg-brand-primary text-white hover:bg-[#10523f]`}
            disabled={!lecture.has_video}
          onClick={() => onWatch(lecture)}
          >
            <Play size={15} fill="currentColor" />
            Watch lecture
          </button>

         <button
            type="button"
            className={`${buttonClass} border-[#bdd0cc] bg-white text-brand-primary hover:bg-brand-soft`}
            disabled={!lecture.has_presentation}
          onClick={() => onPresentation(lecture)}
            >
            <FileText size={15} />
            Presentation
        </button>

        </div>

      </div>

    </article>
  )
}
