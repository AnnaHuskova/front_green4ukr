export type EventStatus = 'past' | 'upcoming'

export interface ProjectEvent {
  id: string
  slug: string

  title_en: string
  title_uk: string

  description_en: string
  description_uk: string

  details_en: string
  details_uk: string

  start_date: string | null
  end_date: string | null

  date_label_en: string
  date_label_uk: string

  status: EventStatus
  materials_url: string | null

  is_published: boolean

  created_at: string
  updated_at: string
}

export interface EventPhoto {
  id: string
  event_id: string
  object_key: string

  caption_en: string
  caption_uk: string

  is_cover: boolean
  sort_order: number

  created_at: string
}

export type EventFormData = Omit<
  ProjectEvent,
  'id' | 'created_at' | 'updated_at'
>

export interface EventPhotoFormData {
  caption_en: string
  caption_uk: string
  is_cover: boolean
  sort_order: number
}

export interface EventWithPhotos extends ProjectEvent {
  event_photos: EventPhoto[]
}