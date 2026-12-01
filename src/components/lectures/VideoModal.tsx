import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import type { LectureCatalogueItem as Lecture } from '../../types/lecture'

interface VideoModalProps {
  videoUrl: string
  lecture: Lecture | null
  onClose: () => void
}

export default function VideoModal({
  videoUrl,
  lecture,
  onClose,
}: VideoModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog) return

    if (lecture && !dialog.open) {
      dialog.showModal()
    }

    if (!lecture && dialog.open) {
      dialog.close()
    }
  }, [lecture])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="video-modal-title"
      className="m-auto w-[calc(100%-28px)] max-w-[900px] overflow-hidden rounded-2xl border border-brand-border bg-white p-0 text-brand-text shadow-[0_20px_80px_#092a2866] backdrop:bg-[#082a29bb]"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      {lecture && (
        <>
          <div className="flex items-center justify-between gap-[15px] border-b border-brand-border px-5 py-4">

            <h2
              id="video-modal-title"
              className="text-lg font-bold"
            >
              {lecture.title}
            </h2>

            <button
              type="button"
              className="grid size-10 shrink-0 place-items-center rounded-[9px] border border-brand-border bg-white hover:bg-brand-soft"
              onClick={onClose}
              aria-label="Close video"
            >
              <X size={22} />
            </button>

          </div>

          <div className="p-5">

            <div className="grid aspect-video place-items-center overflow-hidden rounded-[10px] bg-brand-dark text-center text-white">

              {videoUrl ? (
                <video
                  key={videoUrl}
                  className="h-full w-full object-contain"
                  src={videoUrl}
                  controls
                  playsInline
                  preload="metadata"
                />
              ) : (
                <p className="p-5">
                  Video recording coming soon.
                </p>
              )}

            </div>

            <div className="mt-[15px] text-[13px] leading-[1.6] text-[#58716b]">
              {lecture.speaker}
              {' · '}
              {lecture.organisation}
            </div>

          </div>
        </>
      )}
    </dialog>
  )
}
