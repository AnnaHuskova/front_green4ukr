import type { Lecture } from './database'

export type { Lecture }

export type MaterialType = 'video' | 'presentation'

export type LectureFormData = Pick<
  Lecture,
  | 'title'
  | 'description'
  | 'topic'
  | 'speaker'
  | 'speaker_position'
  | 'organisation'
  | 'lecture_date'
  | 'language'
  | 'thumbnail_url'
  | 'duration_seconds'
  | 'is_published'
  | 'sort_order'
>

export type LectureUpdateData = Partial<LectureFormData>

export type LectureCatalogueItem = Omit<
  Lecture,
  'video_key' | 'presentation_key'
> & {
  has_video: boolean
  has_presentation: boolean
}