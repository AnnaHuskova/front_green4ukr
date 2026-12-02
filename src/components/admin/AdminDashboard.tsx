import { useTranslation } from 'react-i18next'
import type { Profile } from '../../types/database'

interface AdminDashboardProps {
  participants: Profile[]
  onOpenParticipants: () => void
}

export default function AdminDashboard({
  participants,
  onOpenParticipants,
}: AdminDashboardProps) {
  const { t } = useTranslation()

  const regularParticipants = participants.filter(
    participant => participant.role === 'participant'
  )

  const administrators = participants.filter(
    participant => participant.role === 'admin'
  )

  const pending = regularParticipants.filter(
    participant => participant.status === 'pending'
  )

  const approved = regularParticipants.filter(
    participant => participant.status === 'approved'
  )

  const organisations = new Set(
    participants
      .map(participant => participant.organisation.trim())
      .filter(Boolean)
  )

  const cities = new Set(
    participants
      .map(participant => participant.city.trim())
      .filter(Boolean)
  )

  const indicators = [
    { key: 'totalUsers', value: participants.length },
    { key: 'administrators', value: administrators.length },
    { key: 'totalParticipants', value: regularParticipants.length },
    { key: 'pendingParticipants', value: pending.length },
    { key: 'approvedParticipants', value: approved.length },
    { key: 'organisations', value: organisations.size },
    { key: 'cities', value: cities.size },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#123d3c]">
          {t('admin.navigation.overview')}
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          {t('admin.dashboard.description')}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {indicators.map(indicator => (
          <div
            key={indicator.key}
            className="rounded-xl border border-[#dce5e3] bg-white p-5"
          >
            <p className="text-sm text-gray-500">
              {t(`admin.dashboard.${indicator.key}`)}
            </p>
            <p className="mt-3 text-3xl font-bold text-[#17644e]">
              {indicator.value}
            </p>
          </div>
        ))}
      </div>

      <section className="rounded-xl border border-[#dce5e3] bg-white p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-[#123d3c]">
            {t('admin.dashboard.registrationRequests')}
          </h2>
          <button
            type="button"
            onClick={onOpenParticipants}
            className="rounded-lg bg-[#17644e] px-4 py-2 text-sm font-medium text-white hover:bg-[#123d3c]"
          >
            {t('admin.dashboard.manageParticipants')}
          </button>
        </div>

        {pending.length === 0 ? (
          <p className="text-sm text-gray-500">
            {t('admin.dashboard.noPendingRequests')}
          </p>
        ) : (
          <div className="divide-y divide-[#dce5e3]">
            {pending.map(participant => (
              <div
                key={participant.id}
                className="flex flex-wrap items-center justify-between gap-4 py-4"
              >
                <div>
                  <p className="font-medium text-[#123d3c]">
                    {participant.full_name}
                  </p>
                  <p className="mt-1 text-sm text-gray-500">
                    {participant.email}
                  </p>
                  <p className="mt-1 text-sm text-gray-500">
                    {participant.organisation}
                    {participant.city ? ` · ${participant.city}` : ''}
                  </p>
                </div>
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
                  {t('admin.status.pending')}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
