import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { X } from 'lucide-react'
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

GlobalWorkerOptions.workerSrc = workerUrl

interface PresentationModalProps {
  title: string
  url: string
  onClose: () => void
}

export default function PresentationModal({ title, url, onClose }: PresentationModalProps) {
  const { i18n } = useTranslation()
  const uk = /^uk(?:-|$)/i.test(i18n.language)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null)
  const [pageNumber, setPageNumber] = useState(1)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  useEffect(() => {
    let active = true
    const loadingTask = getDocument({ url })
    void loadingTask.promise.then(
      document => { if (active) setPdf(document) },
      () => { if (active) setFailed(true) },
    )

    return () => {
      active = false
      void loadingTask.destroy().catch(() => {})
    }
  }, [url])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!pdf || !canvas) return

    let cancelled = false
    let renderTask: ReturnType<Awaited<ReturnType<PDFDocumentProxy['getPage']>>['render']> | undefined

    void pdf.getPage(pageNumber).then(async page => {
      if (cancelled) return

      const viewport = page.getViewport({ scale: 1.5 })
      canvas.width = Math.ceil(viewport.width)
      canvas.height = Math.ceil(viewport.height)
      renderTask = page.render({ canvas, viewport })
      await renderTask.promise
    }).catch(() => {
      if (!cancelled) setFailed(true)
    })

    return () => {
      cancelled = true
      renderTask?.cancel()
    }
  }, [pdf, pageNumber])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="presentation-title"
      onCancel={event => {
        event.preventDefault()
        onClose()
      }}
      className="m-auto max-h-[90dvh] w-[calc(100%-28px)] max-w-[1100px] overflow-auto rounded-2xl border border-brand-border bg-white text-brand-text backdrop:bg-[#082a29bb]"
    >
      <header className="sticky top-0 flex items-center justify-between gap-3 border-b border-brand-border bg-white px-4 py-3">
        <h2 id="presentation-title" className="font-bold">{title}</h2>
        <button type="button" onClick={onClose} aria-label={uk ? 'Закрити' : 'Close'} className="rounded-lg border border-brand-border p-2">
          <X size={22} />
        </button>
      </header>

      <div className="bg-brand-soft p-3">
        {failed && <p role="alert">{uk ? 'Не вдалося відкрити презентацію.' : 'Could not open the presentation.'}</p>}
        {!pdf && !failed && <p role="status">{uk ? 'Завантаження презентації…' : 'Loading presentation…'}</p>}
        <canvas ref={canvasRef} hidden={!pdf || failed} className="mx-auto h-auto max-w-full" />
      </div>

      {pdf && !failed && (
        <nav aria-label={uk ? 'Слайди' : 'Slides'} className="sticky bottom-0 flex items-center justify-center gap-4 border-t border-brand-border bg-white p-3">
          <button type="button" disabled={pageNumber === 1} onClick={() => setPageNumber(pageNumber - 1)} className="rounded-lg border border-brand-border px-3 py-2 disabled:opacity-40">
            {uk ? 'Назад' : 'Previous'}
          </button>
          <span aria-live="polite">{pageNumber} / {pdf.numPages}</span>
          <button type="button" disabled={pageNumber === pdf.numPages} onClick={() => setPageNumber(pageNumber + 1)} className="rounded-lg border border-brand-border px-3 py-2 disabled:opacity-40">
            {uk ? 'Далі' : 'Next'}
          </button>
        </nav>
      )}
    </dialog>
  )
}
