import { useEffect, useState } from 'react'
import {
  getLectures,
  saveLecture,
  uploadMaterial,
} from '../../services/lecture.service'
import type {
  Lecture,
  LectureFormData,
} from '../../types/lecture'

const empty: LectureFormData = {
  title: '',
  description: null,
  topic: null,
  speaker: null,
  speaker_position: null,
  organisation: null,
  lecture_date: null,
  language: 'en',
  thumbnail_url: null,
  duration_seconds: null,
  is_published: false,
  sort_order: 0,
}

const inputClass =
  'w-full min-w-0 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#17644e] focus:ring-1 focus:ring-[#17644e]'

const labelClass =
  'grid min-w-0 gap-1.5 text-sm font-medium text-gray-700'

type TextField =
  | 'title'
  | 'description'
  | 'topic'
  | 'speaker'
  | 'speaker_position'
  | 'organisation'
  | 'lecture_date'
  | 'thumbnail_url'

export default function LecturesManager() {
  const [items, setItems] = useState<Lecture[]>([])
  const [id, setId] = useState<string>()
  const [form, setForm] = useState<LectureFormData>(empty)
  const [video, setVideo] = useState<File>()
  const [pdf, setPdf] = useState<File>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)

  useEffect(() => {
    void getLectures()
      .then(setItems)
      .catch(e => setError(String(e.message || e)))
  }, [])

  function edit(item?: Lecture) {
    setId(item?.id)

    const values = { ...empty }

    if (item) {
      Object.assign(
        values,
        Object.fromEntries(
          Object.keys(empty).map(k => [
            k,
            item[k as keyof Lecture],
          ])
        )
      )
    }

    setForm(values)
    setVideo(undefined)
    setPdf(undefined)
    setError('')
    setFormOpen(true)
  }

  function closeForm() {
    setFormOpen(false)
    setId(undefined)
    setForm({ ...empty })
    setVideo(undefined)
    setPdf(undefined)
    setError('')
  }

  function updateField(field: TextField, value: string) {
    setForm(prev => ({
      ...prev,
      [field]: value || (field === 'title' ? '' : null),
    }))
  }

  function textField(
    field: TextField,
    label: string,
    placeholder = '',
    type = 'text'
  ) {
    return (
      <label className={labelClass}>
        {label}

        <input
          className={inputClass}
          type={type}
          required={field === 'title'}
          placeholder={placeholder}
          value={form[field] ?? ''}
          onChange={e => updateField(field, e.target.value)}
        />
      </label>
    )
  }

  useEffect(() => {
    if (!video) return

    const element = document.createElement('video')
    const url = URL.createObjectURL(video)

    element.preload = 'metadata'

    element.onloadedmetadata = () => {
      if (Number.isFinite(element.duration)) {
        setForm(prev => ({
          ...prev,
          duration_seconds: Math.round(element.duration),
        }))
      }
    }

    element.src = url

    return () => {
      element.onloadedmetadata = null
      element.removeAttribute('src')
      element.load()
      URL.revokeObjectURL(url)
    }
  }, [video])

  async function submit() {
    setBusy(true)
    setError('')

    try {
      let item = await saveLecture(
        { ...form, is_published: false },
        id
      )

      setId(item.id)

      if (video) {
        item = await uploadMaterial(
          item.id,
          'video',
          video
        )
      }

      if (pdf) {
        item = await uploadMaterial(
          item.id,
          'presentation',
          pdf
        )
      }

      if (form.is_published) {
        if (!item.video_key) {
          throw new Error(
            'Upload a video before publishing'
          )
        }

        item = await saveLecture(form, item.id)
      }

      setItems(await getLectures())
      closeForm()
    } catch (e) {
      setError(
        e instanceof Error ? e.message : String(e)
      )

      try {
        setItems(await getLectures())
      } catch {
        // Retain original error
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="space-y-5">

      {/* Header */}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-[#123d3c]">
          Lectures
        </h1>

        <button
          type="button"
          disabled={busy}
          onClick={() => edit()}
          className="rounded-lg bg-[#17644e] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#123d3c] disabled:opacity-50"
        >
          + New lecture
        </button>
      </div>

      {/* Existing lectures */}

      {items.length > 0 && (
        <div className="grid gap-2">
          {items.map(item => (
            <button
              type="button"
              disabled={busy}
              key={item.id}
              onClick={() => edit(item)}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3 text-left hover:border-[#17644e]"
            >
              <span className="text-sm font-medium text-[#123d3c]">
                {item.title}
              </span>

              <span
                className={`rounded-full px-2.5 py-1 text-xs ${
                  item.is_published
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                {item.is_published ? 'Published' : 'Draft'}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Lecture form */}

      {formOpen && (
        <form
          onSubmit={e => {
            e.preventDefault()
            void submit()
          }}
          className="mx-auto w-full max-w-5xl rounded-2xl border border-gray-200 bg-white p-4 sm:p-6"
        >

          <div className="mb-5 flex items-center justify-between border-b border-gray-200 pb-4">
            <h2 className="text-lg font-semibold text-[#123d3c]">
              {id ? 'Edit lecture' : 'New lecture'}
            </h2>

            <button
              type="button"
              disabled={busy}
              onClick={closeForm}
              aria-label="Close form"
              className="rounded-lg px-3 py-1 text-xl text-gray-500 hover:bg-gray-100"
            >
              ×
            </button>
          </div>

          <fieldset disabled={busy} className="space-y-5">

            {/* Lecture information */}

            <div className="space-y-3">
              <h3 className="font-semibold text-[#123d3c]">
                Lecture information
              </h3>

              {textField(
                'title',
                'Lecture title',
                'Enter lecture title'
              )}

              <label className={labelClass}>
                Description

                <textarea
                  className={`${inputClass} min-h-20 resize-y`}
                  placeholder="Brief lecture description"
                  value={form.description ?? ''}
                  onChange={e =>
                    updateField('description', e.target.value)
                  }
                />
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {textField('topic', 'Topic', 'Enter topic')}

                {textField(
                  'lecture_date',
                  'Lecture date',
                  '',
                  'date'
                )}
              </div>
            </div>

            {/* Speaker information */}

            <div className="space-y-3 border-t border-gray-200 pt-5">
              <h3 className="font-semibold text-[#123d3c]">
                Speaker information
              </h3>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {textField(
                  'speaker',
                  'Speaker name',
                  'Speaker name'
                )}

                {textField(
                  'speaker_position',
                  'Speaker position',
                  'Speaker position'
                )}
              </div>

              {textField(
                'organisation',
                'Organisation',
                'Organisation'
              )}
            </div>

            {/* Lecture materials */}

            <div className="space-y-3 border-t border-gray-200 pt-5">
              <h3 className="font-semibold text-[#123d3c]">
                Lecture materials
              </h3>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                <label className="flex min-w-0 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#17644e]/50 bg-[#f5f8f8] p-5 text-center hover:bg-green-50">
                  <span className="font-semibold text-[#17644e]">
                    Video recording
                  </span>

                  <span className="text-xs text-gray-500">
                    MP4
                  </span>

                  <span className="rounded-lg bg-[#17644e] px-3 py-2 text-sm text-white">
                    Choose video
                  </span>

                  <span className="max-w-full break-all text-xs text-gray-500">
                    {video?.name || 'No new file selected'}
                  </span>

                  <input
                    key={`v-${id}`}
                    type="file"
                    accept="video/mp4"
                    className="sr-only"
                    onChange={e =>
                      setVideo(e.target.files?.[0])
                    }
                  />
                </label>

                <label className="flex min-w-0 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#17644e]/50 bg-[#f5f8f8] p-5 text-center hover:bg-green-50">
                  <span className="font-semibold text-[#17644e]">
                    Presentation
                  </span>

                  <span className="text-xs text-gray-500">
                    PDF
                  </span>

                  <span className="rounded-lg bg-[#17644e] px-3 py-2 text-sm text-white">
                    Choose presentation
                  </span>

                  <span className="max-w-full break-all text-xs text-gray-500">
                    {pdf?.name || 'No new file selected'}
                  </span>

                  <input
                    key={`p-${id}`}
                    type="file"
                    accept="application/pdf"
                    className="sr-only"
                    onChange={e =>
                      setPdf(e.target.files?.[0])
                    }
                  />
                </label>

              </div>

              {textField(
                'thumbnail_url',
                'Thumbnail URL',
                'https://...'
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                <label className={labelClass}>
                  Duration (seconds)

                  <input
                    className={inputClass}
                    type="number"
                    min="0"
                    step="1"
                    value={form.duration_seconds ?? ''}
                    placeholder="Detected automatically"
                    onChange={e =>
                      setForm(prev => ({
                        ...prev,
                        duration_seconds: e.target.value
                          ? Number(e.target.value)
                          : null,
                      }))
                    }
                  />

                  {form.duration_seconds !== null && (
                    <span className="text-xs font-normal text-gray-500">
                      {Math.floor(form.duration_seconds / 60)} min{' '}
                      {form.duration_seconds % 60} sec
                    </span>
                  )}
                </label>

                <label className={labelClass}>
                  Sort order

                  <input
                    className={inputClass}
                    type="number"
                    step="1"
                    value={form.sort_order}
                    onChange={e =>
                      setForm(prev => ({
                        ...prev,
                        sort_order: Number(e.target.value),
                      }))
                    }
                  />
                </label>

              </div>
            </div>

            {/* Publishing */}

            <div className="border-t border-gray-200 pt-4">
              <label className="flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-[#17644e]"
                  checked={form.is_published}
                  onChange={e =>
                    setForm(prev => ({
                      ...prev,
                      is_published: e.target.checked,
                    }))
                  }
                />

                <span className="text-sm font-medium text-[#123d3c]">
                  Publish lecture
                </span>
              </label>
            </div>

            {/* Actions */}

            <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-4 sm:flex-row sm:justify-end">

              <button
                type="button"
                onClick={closeForm}
                className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="rounded-lg bg-[#17644e] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#123d3c] disabled:opacity-50"
              >
                {busy
                  ? 'Saving / uploading…'
                  : 'Save lecture'}
              </button>

            </div>

          </fieldset>
        </form>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

    </section>
  )
}