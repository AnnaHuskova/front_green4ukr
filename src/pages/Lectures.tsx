import { useEffect, useState } from 'react'

import LectureCard from '../components/lectures/LectureCard'
import LectureFilters from '../components/lectures/LectureFilters'
import VideoModal from '../components/lectures/VideoModal'
import AuthModal from '../components/auth/AuthModal'

import { useAuth } from '../contexts/AuthContext'

import { lectures } from '../data/lectures'
import type { Lecture } from '../types/lecture'

export default function Lectures() {
  const { isApproved, loading } = useAuth()

  const [search, setSearch] = useState('')
  const [topic, setTopic] = useState('all')

  const [selectedLecture, setSelectedLecture] =
    useState<Lecture | null>(null)

  const [authModalOpen, setAuthModalOpen] =
    useState(false)

  const [pendingAction, setPendingAction] = useState<{
    type: 'watch' | 'download'
    lecture: Lecture
  } | null>(null)

  const topics = [
    ...new Set(lectures.map((lecture) => lecture.topic)),
  ].sort()

  const query = search.trim().toLowerCase()

  const filteredLectures = lectures.filter((lecture) => {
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

  function downloadPresentation(lecture: Lecture) {
    if (!lecture.presentation) return

    const link = document.createElement('a')

    link.href = lecture.presentation
    link.download = ''
    link.target = '_blank'
    link.rel = 'noopener noreferrer'

    document.body.appendChild(link)
    link.click()
    link.remove()
  }

  function handleWatch(lecture: Lecture) {
    if (!loading && isApproved) {
      setSelectedLecture(lecture)
      return
    }

    setPendingAction({
      type: 'watch',
      lecture,
    })

    setAuthModalOpen(true)
  }

    function handleDownload(lecture: Lecture) {
    if (!loading && isApproved) {
        downloadPresentation(lecture)
        return
    }

    setPendingAction({
        type: 'download',
        lecture,
    })

    setAuthModalOpen(true)
    }

  function handleAuthModalClose() {
    setAuthModalOpen(false)
    setPendingAction(null)
  }

  useEffect(() => {
    if (loading || !isApproved || !pendingAction) return

    setAuthModalOpen(false)
    setPendingAction(null)

    if (pendingAction.type === 'watch') {
      setSelectedLecture(pendingAction.lecture)
    }

    if (pendingAction.type === 'download') {
      downloadPresentation(pendingAction.lecture)
    }
  }, [loading, isApproved, pendingAction])

  return (
    <section className="mx-auto w-full max-w-platform p-7 max-[650px]:p-[18px]">

      {/* Introduction */}

      <section className="mb-[22px] flex items-end justify-between gap-5 max-[650px]:flex-col max-[650px]:items-start">

        <div>

          <div className="text-xs font-extrabold uppercase tracking-[0.09em] text-brand-accent">
            Learning library
          </div>

          <h2 className="my-[6px] text-[25px] font-bold">
            Project lectures
          </h2>

          <p className="text-sm text-brand-muted">
            Watch a lecture and access the speaker's
            presentation in one place.
          </p>

        </div>

        <span className="shrink-0 text-[13px] text-[#5e7973]">
          {filteredLectures.length}{' '}
          {filteredLectures.length === 1
            ? 'lecture'
            : 'lectures'}
        </span>

      </section>

      {/* Search and filters */}

      <LectureFilters
        search={search}
        topic={topic}
        topics={topics}
        onSearchChange={setSearch}
        onTopicChange={setTopic}
        onReset={resetFilters}
      />

      {/* Lecture grid */}

      <section
        className="grid grid-cols-3 gap-[18px] max-[1000px]:grid-cols-2 max-[650px]:grid-cols-1"
        aria-live="polite"
      >
        {filteredLectures.length > 0 ? (
          filteredLectures.map((lecture) => (
            <LectureCard
              key={lecture.id}
              lecture={lecture}
              onWatch={handleWatch}
              onDownload={handleDownload}
            />
          ))
        ) : (
          <div className="col-span-full rounded-[14px] border border-brand-border bg-white p-[45px] text-center text-brand-muted">
            No lectures match these filters.
          </div>
        )}
      </section>

      {/* Prototype notice */}

      <div className="mt-7 rounded-[5px] border-l-[3px] border-[#4c9473] bg-brand-soft px-[18px] py-[15px] text-[13px] leading-[1.65] text-[#365c52]">

        <strong>Prototype / content pending.</strong>
        {' '}
        The lecture cards demonstrate the page layout.
        Speaker names, video links and presentation
        files have not yet been provided.
        Download buttons become active when the
        corresponding files are added.

      </div>

      {/* Authentication modal */}

      <AuthModal
        open={authModalOpen}
        onClose={handleAuthModalClose}
      />

      {/* Video modal */}

      <VideoModal
        lecture={!loading && isApproved ? selectedLecture : null}
        onClose={() => setSelectedLecture(null)}
      />

    </section>
  )
}