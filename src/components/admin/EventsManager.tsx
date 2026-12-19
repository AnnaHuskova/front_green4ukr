import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Plus, Upload, Image, Star, Trash2 } from 'lucide-react'
import { formatEventDates } from '../../lib/eventDates'

import {
  getEvents,
  saveEvent,
  uploadEventPhoto,
  updateEventPhoto,
  getEventPhotoUrl,
  setEventCover,
  deleteEventPhoto,
  deleteEvent,
} from '../../services/event.service'

import type {
  EventFormData,
  EventPhoto,
  EventWithPhotos,
  EventStatus,
} from '../../types/event'

const initialForm: EventFormData = {
  slug: '',
  title_en: '',
  title_uk: '',
  description_en: '',
  description_uk: '',
  details_en: '',
  details_uk: '',
  start_date: null,
  end_date: null,
  date_label_en: '',
  date_label_uk: '',
  status: 'upcoming',
  materials_url: null,
  is_published: false,
}

const inputClass =
  'w-full rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-text outline-none focus:border-brand-primary'

const buttonPrimary =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-brand-primary px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-50'

const buttonSecondary =
  'inline-flex items-center justify-center gap-2 rounded-lg border border-brand-border bg-white px-4 py-2 text-sm font-medium text-brand-text hover:bg-brand-soft disabled:opacity-50'

export default function EventsManager() {
  const { t, i18n } = useTranslation()

  const tr = (key: string) => t(`admin.events.${key}`)
  const isUk = i18n.resolvedLanguage === 'uk'

  const [events, setEvents] = useState<EventWithPhotos[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [form, setForm] = useState<EventFormData>(initialForm)
  const [photos, setPhotos] = useState<EventPhoto[]>([])
  const [files, setFiles] = useState<File[]>([])
  const [fileInputKey, setFileInputKey] = useState(0)

  const [editorOpen, setEditorOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [photoSaving, setPhotoSaving] = useState(false)

  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [deleting, setDeleting] = useState(false)

  const busy = saving || uploading || photoSaving || deleting

  useEffect(() => {
    let active = true

    getEvents()
      .then((data) => {
        if (active) setEvents(data)
      })
      .catch((err) => {
        console.error(err)
        if (active) setError('errors.load')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function refreshEvents() {
    const data = await getEvents()
    setEvents(data)
  }

  function clearFeedback() {
    setError('')
    setMessage('')
  }

  function resetFiles() {
    setFiles([])
    setFileInputKey((previous) => previous + 1)
  }

  function updateField<K extends keyof EventFormData>(
    key: K,
    value: EventFormData[K],
  ) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }))
  }

  function createEvent() {
    setSelectedId(null)
    setForm({ ...initialForm })
    setPhotos([])
    resetFiles()
    clearFeedback()
    setEditorOpen(true)
  }

  function editEvent(event: EventWithPhotos) {
    setSelectedId(event.id)

    setForm({
      slug: event.slug,
      title_en: event.title_en,
      title_uk: event.title_uk,
      description_en: event.description_en,
      description_uk: event.description_uk,
      details_en: event.details_en,
      details_uk: event.details_uk,
      start_date: event.start_date,
      end_date: event.end_date,
      date_label_en: event.date_label_en,
      date_label_uk: event.date_label_uk,
      status: event.status,
      materials_url: event.materials_url,
      is_published: event.is_published,
    })

    setPhotos(event.event_photos)
    resetFiles()
    clearFeedback()
    setEditorOpen(true)
  }

  function closeEditor() {
    setEditorOpen(false)
    setSelectedId(null)
    setForm({ ...initialForm })
    setPhotos([])
    resetFiles()
    clearFeedback()
  }async function handleDeleteEvent() {
  if (!selectedId || busy) return

  if (!window.confirm(tr('confirmDeleteEvent'))) return

  clearFeedback()
  setDeleting(true)

  try {
    await deleteEvent(selectedId)

    setEvents(previous =>
      previous.filter(event => event.id !== selectedId)
    )

    closeEditor()
    setMessage('eventDeleted')
  } catch (err) {
    console.error(err)
    setError('errors.deleteEvent')

    try {
      const updatedEvents = await getEvents()
      setEvents(updatedEvents)

      setPhotos(
        updatedEvents.find(event => event.id === selectedId)
          ?.event_photos ?? []
      )
    } catch (refreshError) {
      console.error(refreshError)
    }
  } finally {
    setDeleting(false)
  }
}
  async function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    clearFeedback()

    if (
      form.start_date &&
      form.end_date &&
      form.end_date < form.start_date
    ) {
      setError('errors.dates')
      return
    }

    setSaving(true)

    try {
            const saved = await saveEvent(
        {
            ...form,
            slug: form.slug.trim(),
            title_en: form.title_en.trim(),
            title_uk: form.title_uk.trim(),
            date_label_en: formatEventDates(
            form.start_date,
            form.end_date,
            'en',
            ),
            date_label_uk: formatEventDates(
            form.start_date,
            form.end_date,
            'uk',
            ),
            materials_url: form.materials_url?.trim() || null,
        },
        selectedId ?? undefined,
        )

      setSelectedId(saved.id)
      await refreshEvents()
      setMessage('saved')
    } catch (err) {
      console.error(err)
      setError('errors.save')
    } finally {
      setSaving(false)
    }
  }

  async function handleUpload() {
    if (!selectedId || !files.length) return

    clearFeedback()
    setUploading(true)

    let nextOrder =
      Math.max(-1, ...photos.map((photo) => photo.sort_order)) + 1

    let hasCover = photos.some((photo) => photo.is_cover)

    try {
      for (const file of files) {
        const photo = await uploadEventPhoto(
          selectedId,
          file,
          {
            caption_en: '',
            caption_uk: '',
            is_cover: !hasCover,
            sort_order: nextOrder,
          },
        )

        setPhotos((previous) => [...previous, photo])

        hasCover = true
        nextOrder += 1

        setFiles((previous) =>
          previous.filter((item) => item !== file),
        )
      }

      resetFiles()
      setMessage('photosUploaded')
    } catch (err) {
      console.error(err)
      setError('errors.upload')
    } finally {
      try {
        await refreshEvents()
      } catch (err) {
        console.error(err)
      }

      setUploading(false)
    }
  }

  function changePhoto(
    id: string,
    values: Partial<EventPhoto>,
  ) {
    setPhotos((previous) =>
      previous.map((photo) =>
        photo.id === id
          ? { ...photo, ...values }
          : photo,
      ),
    )
  }

  async function handlePhotoSave(photo: EventPhoto) {
    clearFeedback()
    setPhotoSaving(true)

    try {
      const updated = await updateEventPhoto(photo.id, {
        caption_en: photo.caption_en,
        caption_uk: photo.caption_uk,
        sort_order: photo.sort_order,
      })

      changePhoto(photo.id, updated)
      await refreshEvents()
      setMessage('photoSaved')
    } catch (err) {
      console.error(err)
      setError('errors.photo')
    } finally {
      setPhotoSaving(false)
    }
  }

    async function handleDeletePhoto(photoId: string) {
        if (!selectedId || busy) return

        if (!window.confirm(tr('confirmDeletePhoto'))) return

        clearFeedback()
        setPhotoSaving(true)

        try {
            await deleteEventPhoto(selectedId, photoId)

            const updatedEvents = await getEvents()

            const updatedEvent = updatedEvents.find(
            (event) => event.id === selectedId,
            )

            setPhotos(updatedEvent?.event_photos ?? [])

            await refreshEvents()
            setMessage('photoDeleted')
        } catch (err) {
            console.error(err)
            setError('errors.deletePhoto')
        } finally {
            setPhotoSaving(false)
        }
    }

    async function handleSetCover(photoId: string) {
        if (!selectedId) return

        clearFeedback()
        setPhotoSaving(true)

        try {
            await setEventCover(selectedId, photoId)

            setPhotos((previous) =>
            previous.map((photo) => ({
                ...photo,
                is_cover: photo.id === photoId,
            })),
            )

            await refreshEvents()
            setMessage('coverUpdated')
        } catch (err) {
            console.error(err)
            setError('errors.photo')
        } finally {
            setPhotoSaving(false)
        }
        }

  const textFields = [
    ['slug', 'slug'],
    ['title_en', 'titleEn'],
    ['title_uk', 'titleUk'],
  ] as const

  const textareaFields = [
    ['description_en', 'descriptionEn'],
    ['description_uk', 'descriptionUk'],
    ['details_en', 'detailsEn'],
    ['details_uk', 'detailsUk'],
  ] as const

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold text-brand-dark">
          {tr('title')}
        </h2>

        <button
          type="button"
          onClick={createEvent}
          disabled={busy || loading}
          className={buttonPrimary}
        >
          <Plus size={18} />
          {tr('new')}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {tr(error)}
        </div>
      )}

      {message && (
        <div
          role="status"
          className="rounded-lg border border-brand-border bg-brand-soft p-3 text-sm text-brand-primary"
        >
          {tr(message)}
        </div>
      )}

      {loading && (
        <div
          role="status"
          className="h-16 animate-pulse rounded-xl bg-brand-soft"
        />
      )}

      {!loading && events.length === 0 && (
        <p className="text-sm text-brand-muted">
          {tr('empty')}
        </p>
      )}

      {/* Existing events */}

      <div className="space-y-2">
        {events.map((event) => (
          <button
            key={event.id}
            type="button"
            disabled={busy}
            onClick={() => editEvent(event)}
            className={`flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border p-4 text-left transition ${
              selectedId === event.id
                ? 'border-brand-primary bg-brand-soft'
                : 'border-brand-border bg-white hover:bg-brand-soft'
            }`}
          >
            <div>
              <div className="font-medium text-brand-dark">
                {isUk ? event.title_uk : event.title_en}
              </div>

              <div className="mt-1 text-xs text-brand-muted">
                {isUk
                  ? event.date_label_uk || event.start_date
                  : event.date_label_en || event.start_date}
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="rounded-full bg-brand-light px-3 py-1 text-brand-primary">
                {tr(event.status)}
              </span>

              <span className="rounded-full border border-brand-border px-3 py-1 text-brand-muted">
                {tr(
                  event.is_published
                    ? 'published'
                    : 'draft',
                )}
              </span>

              <span className="flex items-center gap-1 text-brand-muted">
                <Image size={15} />
                {event.event_photos.length}
              </span>
            </div>
          </button>
        ))}
      </div>

      {editorOpen && (
        <div className="max-w-5xl space-y-6 rounded-xl border border-brand-border bg-white p-4 sm:p-6">
          <h3 className="text-xl font-semibold text-brand-dark">
            {tr(selectedId ? 'edit' : 'new')}
          </h3>

          {/* Event information */}

          <form onSubmit={handleSave}>
            <fieldset disabled={busy} className="space-y-5">
              <h4 className="font-semibold text-brand-dark">
                {tr('information')}
              </h4>

              <div className="grid gap-4 md:grid-cols-2">
                {textFields.map(([key, label]) => (
                  <label
                    key={key}
                    className={`space-y-1 text-sm ${
                      key === 'slug' ? 'md:col-span-2' : ''
                    }`}
                  >
                    <span>{tr(label)}</span>

                    <input
                      required
                      className={inputClass}
                      value={form[key]}
                      onChange={(e) =>
                        updateField(key, e.target.value)
                      }
                    />
                  </label>
                ))}

                {textareaFields.map(([key, label]) => (
                  <label
                    key={key}
                    className="space-y-1 text-sm"
                  >
                    <span>{tr(label)}</span>

                    <textarea
                      rows={key.startsWith('details') ? 6 : 3}
                      className={inputClass}
                      value={form[key]}
                      onChange={(e) =>
                        updateField(key, e.target.value)
                      }
                    />
                  </label>
                ))}

                <label className="space-y-1 text-sm">
                  <span>{tr('startDate')}</span>

                  <input
                    type="date"
                    className={inputClass}
                    value={form.start_date ?? ''}
                    onChange={(e) =>
                      updateField(
                        'start_date',
                        e.target.value || null,
                      )
                    }
                  />
                </label>

                <label className="space-y-1 text-sm">
                  <span>{tr('endDate')}</span>

                  <input
                    type="date"
                    className={inputClass}
                    value={form.end_date ?? ''}
                    min={form.start_date ?? undefined}
                    onChange={(e) =>
                      updateField(
                        'end_date',
                        e.target.value || null,
                      )
                    }
                  />
                </label>

                <label className="space-y-1 text-sm">
                  <span>{tr('status')}</span>

                  <select
                    className={inputClass}
                    value={form.status}
                    onChange={(e) =>
                      updateField(
                        'status',
                        e.target.value as EventStatus,
                      )
                    }
                  >
                    <option value="upcoming">
                      {tr('upcoming')}
                    </option>

                    <option value="past">
                      {tr('past')}
                    </option>
                  </select>
                </label>

                <label className="space-y-1 text-sm">
                  <span>{tr('materialsUrl')}</span>

                  <input
                    className={inputClass}
                    value={form.materials_url ?? ''}
                    onChange={(e) =>
                      updateField(
                        'materials_url',
                        e.target.value || null,
                      )
                    }
                  />
                </label>
              </div>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="size-4 accent-brand-primary"
                  checked={form.is_published}
                  onChange={(e) =>
                    updateField(
                      'is_published',
                      e.target.checked,
                    )
                  }
                />

                {tr('publish')}
              </label>

              <div className="flex flex-wrap items-center gap-3">

                <button
                  type="submit"
                  disabled={busy}
                  className={buttonPrimary}
                >
                  {tr(saving ? 'saving' : 'save')}
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={closeEditor}
                  className={buttonSecondary}
                >
                  {tr('cancel')}
                </button>

                {selectedId && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleDeleteEvent}
                    className="ml-auto inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 size={16} />

                    {tr(deleting ? 'deletingEvent' : 'deleteEvent')}
                  </button>
                )}

              </div>
            </fieldset>
          </form>

          {/* Photo gallery */}

          <div className="space-y-4 border-t border-brand-border pt-6">
            <h4 className="text-lg font-semibold text-brand-dark">
              {tr('gallery')}
            </h4>

            {!selectedId ? (
              <p className="text-sm text-brand-muted">
                {tr('saveFirst')}
              </p>
            ) : (
              <>
                <div className="space-y-3 rounded-xl border border-dashed border-brand-border bg-brand-background p-5">
                  <p className="text-xs text-brand-muted">
                    {tr('publicPhotos')}
                  </p>

                  <label className="flex w-fit cursor-pointer items-center gap-2 rounded-lg border border-brand-border bg-white px-4 py-2 text-sm">
                    <Image size={18} />
                    {tr('choosePhotos')}

                    <input
                      key={fileInputKey}
                      type="file"
                      multiple
                      disabled={busy}
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      onChange={(e) =>
                        setFiles(
                          Array.from(e.target.files ?? []),
                        )
                      }
                    />
                  </label>

                  <p className="text-xs text-brand-muted">
                    {tr('photoFormats')}
                  </p>

                  {files.length > 0 && (
                    <div className="space-y-1 text-sm text-brand-text">
                      {files.map((file, index) => (
                        <div
                          key={`${file.name}-${index}`}
                          className="break-all"
                        >
                          {file.name}
                        </div>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={busy || files.length === 0}
                    onClick={handleUpload}
                    className={buttonPrimary}
                  >
                    <Upload size={17} />

                    {tr(
                      uploading
                        ? 'uploading'
                        : 'uploadPhotos',
                    )}
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {[...photos]
                    .sort(
                      (a, b) => a.sort_order - b.sort_order,
                    )
                    .map((photo) => (
                      <article
                        key={photo.id}
                        className="overflow-hidden rounded-xl border border-brand-border bg-white"
                      >
                        <div className="relative">
                          <img
                            src={getEventPhotoUrl(
                              photo.object_key,
                            )}
                            alt={
                              isUk
                                ? photo.caption_uk
                                : photo.caption_en
                            }
                            loading="lazy"
                            className="aspect-video w-full object-cover"
                          />

                          {photo.is_cover && (
                            <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-brand-dark px-3 py-1 text-xs text-white">
                              <Star size={13} />
                              {tr('cover')}
                            </span>
                          )}
                        </div>

                        <fieldset
                          disabled={busy}
                          className="space-y-3 p-3"
                        >
                          <label className="block space-y-1 text-xs">
                            <span>{tr('captionEn')}</span>

                            <input
                              className={inputClass}
                              value={photo.caption_en}
                              onChange={(e) =>
                                changePhoto(photo.id, {
                                  caption_en: e.target.value,
                                })
                              }
                            />
                          </label>

                          <label className="block space-y-1 text-xs">
                            <span>{tr('captionUk')}</span>

                            <input
                              className={inputClass}
                              value={photo.caption_uk}
                              onChange={(e) =>
                                changePhoto(photo.id, {
                                  caption_uk: e.target.value,
                                })
                              }
                            />
                          </label>

                          <label className="block space-y-1 text-xs">
                            <span>{tr('sortOrder')}</span>

                            <input
                              type="number"
                              min={0}
                              step={1}
                              className={inputClass}
                              value={photo.sort_order}
                              onChange={(e) =>
                                changePhoto(photo.id, {
                                  sort_order: Math.max(
                                    0,
                                    Math.trunc(
                                      Number(e.target.value) || 0,
                                    ),
                                  ),
                                })
                              }
                            />
                          </label>

                          <button
                            type="button"
                            onClick={() =>
                              handlePhotoSave(photo)
                            }
                            className={`${buttonSecondary} w-full`}
                          >
                            {tr('savePhoto')}
                          </button>

                          
                        {!photo.is_cover && (
                        <button
                            type="button"
                            onClick={() => handleSetCover(photo.id)}
                            className={`${buttonSecondary} w-full`}
                        >
                            <Star size={15} />
                            {tr('setCover')}
                        </button>
                        )}

                        <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDeletePhoto(photo.id)}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                        <Trash2 size={15} />
                        {tr('deletePhoto')}
                        </button>

                        </fieldset>

                      </article>
                    ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  )
}