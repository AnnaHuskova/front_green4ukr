export interface Profile {
  id: string
  full_name: string
  email: string
  organisation: string
  department: string | null
  city: string
  country: string
  role: string
  status: string
  created_at: string
  approved_at: string | null
  approved_by: string | null
}

export interface Lecture {
  id: string
  title: string
  description: string | null
  topic: string | null
  speaker: string | null
  organisation: string | null
  lecture_date: string | null
  language: string | null
  video_key: string | null
  thumbnail_url: string | null
  presentation_key: string | null
  duration_seconds: number | null
  is_published: boolean
  sort_order: number
  created_at: string
  speaker_position: string | null
}

export interface LectureView {
  id: string
  lecture_id: string
  user_id: string
  started_at: string
  last_activity_at: string
  watch_seconds: number
  completion_percentage: number
}

export interface PresentationDownload {
  id: string
  lecture_id: string
  user_id: string
  downloaded_at: string
}

export interface LectureStatistics {
  lecture_id: string
  title: string
  topic: string | null
  total_views: number
  unique_viewers: number
  total_watch_seconds: number
  average_completion: number | null
  total_downloads: number
  unique_downloads: number
}