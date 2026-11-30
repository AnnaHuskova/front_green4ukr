import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useAuth } from '../contexts/AuthContext'

import {
  getParticipants,
  approveParticipant,
} from '../services/admin.service'

import type { Profile } from '../types/database'

import AdminLayout from '../components/admin/AdminLayout'
import AdminSidebar from '../components/admin/AdminSidebar'
import type { AdminSection } from '../components/admin/AdminSidebar'
import AdminDashboard from '../components/admin/AdminDashboard'
import ParticipantsTable from '../components/admin/ParticipantsTable'

interface AdminProps {
  onExit: () => void
}

export default function Admin({ onExit }: AdminProps) {
  const { t } = useTranslation()
  const { isAdmin, loading: authLoading } = useAuth()

  const [activeSection, setActiveSection] =
    useState<AdminSection>('overview')

  const [participants, setParticipants] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [processingId, setProcessingId] = useState<string | null>(null)

  const loadParticipants = useCallback(async () => {
    if (!isAdmin) return

    setLoading(true)
    setError('')

    try {
      const data = await getParticipants()
      setParticipants(data)
    } catch (err) {
      console.error('Participants loading error:', err)
      setError('admin.errors.loadParticipants')
    } finally {
      setLoading(false)
    }
  }, [isAdmin])

  useEffect(() => {
    void loadParticipants()
  }, [loadParticipants])

  async function handleApprove(participantId: string) {
    if (!isAdmin || processingId) return

    setProcessingId(participantId)
    setError('')

    try {
      const updatedParticipant =
        await approveParticipant(participantId)

      setParticipants((current) =>
        current.map((participant) =>
          participant.id === participantId
            ? updatedParticipant
            : participant
        )
      )
    } catch (err) {
      console.error('Participant approval error:', err)
      setError('admin.errors.approveParticipant')
    } finally {
      setProcessingId(null)
    }
  }

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        {t('common.loading')}
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p className="font-medium text-[#123d3c]">
          {t('admin.errors.accessDenied')}
        </p>

        <button
          type="button"
          onClick={onExit}
          className="rounded-lg bg-[#17644e] px-5 py-3 text-white"
        >
          {t('admin.navigation.backToHub')}
        </button>
      </div>
    )
  }

  return (
    <AdminLayout
      sidebar={
        <AdminSidebar
          activeSection={activeSection}
          onSectionChange={setActiveSection}
          onExit={onExit}
        />
      }
    >
      {error && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {t(error)}
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-gray-500">
          {t('common.loading')}
        </div>
      ) : (
        <>
          {activeSection === 'overview' && (
            <AdminDashboard
              participants={participants}
              onOpenParticipants={() =>
                setActiveSection('participants')
              }
            />
          )}

          {activeSection === 'participants' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-2xl font-bold text-[#123d3c]">
                  {t('admin.navigation.participants')}
                </h1>

                <button
                  type="button"
                  onClick={() => void loadParticipants()}
                  disabled={processingId !== null}
                  className="rounded-lg border border-[#17644e] px-4 py-2 text-sm font-medium text-[#17644e] hover:bg-[#edf4f0] disabled:opacity-50"
                >
                  {t('admin.participants.refresh')}
                </button>
              </div>

              <ParticipantsTable
                participants={participants}
                processingId={processingId}
                onApprove={handleApprove}
              />
            </div>
          )}

          {activeSection === 'lectures' && (
            <div className="rounded-xl border border-[#dce5e3] bg-white p-6">
              <h1 className="text-xl font-bold text-[#123d3c]">
                {t('admin.navigation.lectures')}
              </h1>

              <p className="mt-3 text-gray-500">
                {t('admin.comingSoon')}
              </p>
            </div>
          )}

          {activeSection === 'statistics' && (
            <div className="rounded-xl border border-[#dce5e3] bg-white p-6">
              <h1 className="text-xl font-bold text-[#123d3c]">
                {t('admin.navigation.statistics')}
              </h1>

              <p className="mt-3 text-gray-500">
                {t('admin.comingSoon')}
              </p>
            </div>
          )}
        </>
      )}
    </AdminLayout>
  )
}