import { supabase } from '../lib/supabase'

import type {
  ProjectEvent,
  EventPhoto,
  EventFormData,
  EventPhotoFormData,
  EventWithPhotos,
} from '../types/event'

const PUBLIC_MEDIA_URL = import.meta.env.VITE_R2_PUBLIC_BASE_URL

// Get public photo URL

export function getEventPhotoUrl(objectKey: string): string {
  if (!PUBLIC_MEDIA_URL) {
    throw new Error('Missing public media environment variable')
  }

  return `${PUBLIC_MEDIA_URL.replace(/\/+$/, '')}/${objectKey}`
}

// Get published events with photos

export async function getPublishedEvents(): Promise<EventWithPhotos[]> {
  const { data, error } = await supabase
    .from('events')
    .select('*, event_photos(*)')
    .eq('is_published', true)
    .order('start_date', { ascending: false })

  if (error) throw error

  return (data ?? []).map(event => ({
    ...event,
    event_photos: (event.event_photos ?? []).sort(
      (a: EventPhoto, b: EventPhoto) =>
        a.sort_order - b.sort_order
    ),
  }))
}

// Get all events for Admin Panel

export async function getEvents(): Promise<EventWithPhotos[]> {
  const { data, error } = await supabase
    .from('events')
    .select('*, event_photos(*)')
    .order('start_date', { ascending: false })

  if (error) throw error

  return (data ?? []).map(event => ({
    ...event,
    event_photos: (event.event_photos ?? []).sort(
      (a: EventPhoto, b: EventPhoto) =>
        a.sort_order - b.sort_order
    ),
  }))
}

// Create or update event

export async function saveEvent(
  values: EventFormData,
  id?: string
): Promise<ProjectEvent> {
  const query = id
    ? supabase
        .from('events')
        .update({
          ...values,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
    : supabase
        .from('events')
        .insert(values)

  const { data, error } = await query
    .select()
    .single()

  if (error) throw error

  return data
}

// Upload event photo

export async function uploadEventPhoto(
  eventId: string,
  file: File,
  metadata: EventPhotoFormData = {
    caption_en: '',
    caption_uk: '',
    is_cover: false,
    sort_order: 0,
  }
): Promise<EventPhoto> {
  const allowedFormats = [
    'image/jpeg',
    'image/png',
    'image/webp',
  ]

  const maxFileSize = 20 * 1024 * 1024

  if (!allowedFormats.includes(file.type)) {
    throw new Error('Unsupported image format')
  }

  if (file.size <= 0 || file.size > maxFileSize) {
    throw new Error('Image size must not exceed 20 MB')
  }

  // 1. Request signed upload URL

  const { data, error } = await supabase.functions.invoke(
    'create-upload-url',
    {
      body: {
        event_id: eventId,
        material_type: 'event_photo',
        content_type: file.type,
        file_size: file.size,
      },
    }
  )

  if (error) throw error

  if (!data?.upload_url || !data?.object_key) {
    throw new Error('Missing upload details')
  }

  // 2. Upload photo directly to public R2

  const response = await fetch(data.upload_url, {
    method: 'PUT',
    headers: {
      'Content-Type': file.type,
    },
    body: file,
  })

  if (!response.ok) {
    throw new Error(`Upload failed: ${response.status}`)
  }

  // 3. Verify upload and save metadata

  const result = await supabase.functions.invoke(
    'complete-upload',
    {
      body: {
        event_id: eventId,
        material_type: 'event_photo',
        object_key: data.object_key,
        ...metadata,
      },
    }
  )

  if (result.error) throw result.error

  if (!result.data?.photo) {
    throw new Error('Missing photo data')
  }

  return result.data.photo
}

// Update photo metadata

export async function updateEventPhoto(
  photoId: string,
  values: Partial<EventPhotoFormData>
): Promise<EventPhoto> {
  const { data, error } = await supabase
    .from('event_photos')
    .update(values)
    .eq('id', photoId)
    .select()
    .single()

  if (error) throw error

  return data
}

export async function setEventCover(
  eventId: string,
  photoId: string,
): Promise<void> {
  const { error } = await supabase.rpc('set_event_cover', {
    p_event_id: eventId,
    p_photo_id: photoId,
  })

  if (error) throw error
}

export async function deleteEventPhoto(
  eventId: string,
  photoId: string,
): Promise<void> {
  const { data, error } = await supabase.functions.invoke(
    'complete-upload',
    {
      body: {
        action: 'delete',
        material_type: 'event_photo',
        event_id: eventId,
        photo_id: photoId,
      },
    },
  )

  if (error) throw error

  if (!data?.success) {
    throw new Error(
      data?.error || 'Unable to delete event photo',
    )
  }
}

// Delete event with all associated photos

export async function deleteEvent(
  eventId: string
): Promise<void> {
  const { data: photos, error: photosError } = await supabase
    .from('event_photos')
    .select('id')
    .eq('event_id', eventId)

  if (photosError) throw photosError

  // Delete associated photos from R2 and database

  for (const photo of photos ?? []) {
    await deleteEventPhoto(eventId, photo.id)
  }

  // Delete event from database

  const { error } = await supabase
    .from('events')
    .delete()
    .eq('id', eventId)
    .select('id')
    .single()

  if (error) throw error
}