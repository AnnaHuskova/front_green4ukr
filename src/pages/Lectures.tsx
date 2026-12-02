import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import LectureCard from '../components/lectures/LectureCard'
import LectureFilters from '../components/lectures/LectureFilters'
import VideoModal from '../components/lectures/VideoModal'
import PresentationModal from '../components/lectures/PresentationModal'
import AuthModal from '../components/auth/AuthModal'

import { useAuth } from '../contexts/AuthContext'

import {
  getCatalogue,
  materialUrl,
} from '../services/lecture.service'

import type {
  LectureCatalogueItem as Lecture,
} from '../types/lecture'

interface LecturesProps {
  signInRequest?: number
}

export default function Lectures({
  signInRequest = 0,
}: LecturesProps) {
  const { t } = useTranslation()
  const { isApproved, loading } = useAuth()

  const [lectures, setLectures] = useState<Lecture[]>([])
  const [catalogueError, setCatalogueError] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [presentation, setPresentation] = useState<{ title: string; url: string } | null>(null)

  const [search, setSearch] = useState('')
  const [topic, setTopic] = useState('all')

  const [selectedLecture, setSelectedLecture] =
    useState<Lecture | null>(null)

  const [authModalOpen, setAuthModalOpen] =
    useState(false)

  const [pendingAction, setPendingAction] = useState<{
    type: 'watch' | 'presentation'
    lecture: Lecture
  } | null>(null)

  useEffect(() => {
    void getCatalogue()
      .then(setLectures)
      .catch(e => setCatalogueError(String(e.message || e)))
  }, [])

  useEffect(() => {
    if (signInRequest === 0) return

    setPendingAction(null)
    setAuthModalOpen(true)
  }, [signInRequest])

  useEffect(() => {
    if (!isApproved) {
      setSelectedLecture(null)
      setVideoUrl('')
      setPresentation(null)
    }
  }, [isApproved])

  async function openVideo(lecture: Lecture) {
    try {
      setVideoUrl(await materialUrl(lecture.id, 'video'))
      setSelectedLecture(lecture)
    } catch (e) {
      setCatalogueError(String(e))
    }
  }

  async function openPresentation(lecture: Lecture) {
    if (!lecture.has_presentation) return

    try {
      const url = await materialUrl(
        lecture.id,
        'presentation'
      )

      setPresentation({ title: lecture.title, url })
    } catch (e) {
      setCatalogueError(String(e))
    }
  }

  const topics = [
    ...new Set(
      lectures
        .map(lecture => lecture.topic)
        .filter((value): value is string => Boolean(value))
    ),
  ].sort()

  const query = search.trim().toLowerCase()

  const filteredLectures = lectures.filter(lecture => {
    const matchesTopic =
      topic === 'all' || lecture.topic === topic

    const matchesSearch = [
      lecture.title,
      lecture.topic,
      lecture.speaker,
      lecture.organisation,
      lecture.description,
    ]
      .join(' ')
      .toLowerCase()
      .includes(query)

    return matchesTopic && matchesSearch
  })

  function resetFilters() {
    setSearch('')
    setTopic('all')
  }

  function handleWatch(lecture: Lecture) {
    if (!loading && isApproved) {
      void openVideo(lecture)
      return
    }

    setPendingAction({
      type: 'watch',
      lecture,
    })

    setAuthModalOpen(true)
  }

  function handlePresentation(lecture: Lecture) {
    if (!loading && isApproved) {
      void openPresentation(lecture)
      return
    }

    setPendingAction({
      type: 'presentation',
      lecture,
    })

    setAuthModalOpen(true)
  }

  function handleAuthModalClose() {
    setAuthModalOpen(false)
    setPendingAction(null)
  }

  useEffect(() => {
    if (loading || !isApproved || !authModalOpen) return

    setAuthModalOpen(false)
    setPendingAction(null)

    if (pendingAction?.type === 'watch') {
      void openVideo(pendingAction.lecture)
    }

    if (pendingAction?.type === 'presentation') {
      void openPresentation(pendingAction.lecture)
    }
  }, [
    loading,
    isApproved,
    authModalOpen,
    pendingAction,
  ])

  return (
    <section className="mx-auto w-full max-w-platform p-7 max-[650px]:p-[18px]">

      <section className="mb-[22px] flex items-end justify-between gap-5 max-[650px]:flex-col max-[650px]:items-start">

        <div>
          <div className="text-xs font-extrabold uppercase tracking-[0.09em] text-brand-accent">
            {t('catalogue.label')}
          </div>

          <h2 className="my-[6px] text-[25px] font-bold">
            {t('catalogue.title')}
          </h2>

          <p className="text-sm text-brand-muted">
            {t('catalogue.description')}
          </p>
        </div>

        <span className="shrink-0 text-[13px] text-[#5e7973]">
          {t('catalogue.count', {
            count: filteredLectures.length,
          })}
        </span>

      </section>

      <LectureFilters
        search={search}
        topic={topic}
        topics={topics}
        onSearchChange={setSearch}
        onTopicChange={setTopic}
        onReset={resetFilters}
      />

      <section
        className="grid grid-cols-3 gap-[18px] max-[1000px]:grid-cols-2 max-[650px]:grid-cols-1"
        aria-live="polite"
      >
        {filteredLectures.length > 0 ? (
          filteredLectures.map(lecture => (
            <LectureCard
              key={lecture.id}
              lecture={lecture}
              onWatch={handleWatch}
              onPresentation={handlePresentation}
            />
          ))
        ) : (
          <div className="col-span-full rounded-[14px] border border-brand-border bg-white p-[45px] text-center text-brand-muted">
            {t('catalogue.empty')}
          </div>
        )}
      </section>

      {catalogueError && (
        <p role="alert" className="text-red-700">
          {catalogueError}
        </p>
      )}

      <AuthModal
        open={authModalOpen}
        onClose={handleAuthModalClose}
      />

      {!loading && isApproved && presentation && (
        <PresentationModal
          key={presentation.url}
          title={presentation.title}
          url={presentation.url}
          onClose={() => setPresentation(null)}
        />
      )}

      <VideoModal
        videoUrl={isApproved ? videoUrl : ''}
        lecture={
          !loading && isApproved
            ? selectedLecture
            : null
        }
        onClose={() => {
          setSelectedLecture(null)
          setVideoUrl('')
        }}
      />

    </section>
  )
}