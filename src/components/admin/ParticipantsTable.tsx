import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Profile } from '../../types/database'

interface ParticipantsTableProps {
  participants: Profile[]
  processingId: string | null
  onApprove: (id: string) => Promise<void>
}

export default function ParticipantsTable({
  participants,
  processingId,
  onApprove,
}: ParticipantsTableProps) {
  const { t } = useTranslation()
  const [roleFilter, setRoleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  const filteredParticipants = participants.filter(participant =>
    (roleFilter === 'all' || participant.role === roleFilter) &&
    (statusFilter === 'all' || participant.status === statusFilter)
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <label className="flex flex-col gap-1 text-sm text-[#123d3c]">
          <span>{t('admin.participants.filterByRole')}</span>
          <select
            value={roleFilter}
            onChange={event => setRoleFilter(event.target.value)}
            className="min-w-40 rounded-lg border border-[#dce5e3] bg-white px-3 py-2"
          >
            <option value="all">{t('admin.participants.allRoles')}</option>
            <option value="admin">{t('admin.roles.admin')}</option>
            <option value="participant">{t('admin.roles.participant')}</option>
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm text-[#123d3c]">
          <span>{t('admin.participants.filterByStatus')}</span>
          <select
            value={statusFilter}
            onChange={event => setStatusFilter(event.target.value)}
            className="min-w-40 rounded-lg border border-[#dce5e3] bg-white px-3 py-2"
          >
            <option value="all">{t('admin.participants.allStatuses')}</option>
            <option value="pending">{t('admin.status.pending')}</option>
            <option value="approved">{t('admin.status.approved')}</option>
            <option value="rejected">{t('admin.status.rejected')}</option>
            <option value="blocked">{t('admin.status.blocked')}</option>
          </select>
        </label>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#dce5e3] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#dce5e3] bg-[#edf4f0] text-[#123d3c]">
              <tr>
                {[
                  'fullName',
                  'email',
                  'organisation',
                  'department',
                  'city',
                  'country',
                  'role',
                  'status',
                  'actions',
                ].map(field => (
                  <th
                    key={field}
                    className="whitespace-nowrap px-4 py-4 font-semibold"
                  >
                    {t(`admin.participants.${field}`)}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-[#dce5e3]">
              {filteredParticipants.map(participant => (
                <tr
                  key={participant.id}
                  className="transition-colors hover:bg-[#f5f8f8]"
                >
                  <td className="px-4 py-4 font-medium text-[#123d3c]">
                    {participant.full_name}
                  </td>
                  <td className="px-4 py-4">{participant.email}</td>
                  <td className="px-4 py-4">{participant.organisation}</td>
                  <td className="px-4 py-4">{participant.department || '—'}</td>
                  <td className="px-4 py-4">{participant.city || '—'}</td>
                  <td className="px-4 py-4">{participant.country || '—'}</td>
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                        participant.role === 'admin'
                          ? 'bg-teal-100 text-teal-900'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {t(`admin.roles.${participant.role}`, {
                        defaultValue: participant.role,
                      })}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                        participant.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : participant.status === 'pending'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {t(`admin.status.${participant.status}`, {
                        defaultValue: participant.status,
                      })}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    {participant.role === 'participant' &&
                    participant.status === 'pending' ? (
                      <button
                        type="button"
                        disabled={processingId !== null}
                        onClick={() => void onApprove(participant.id)}
                        className="whitespace-nowrap rounded-lg bg-[#17644e] px-4 py-2 font-medium text-white transition-colors hover:bg-[#123d3c] disabled:opacity-50"
                      >
                        {processingId === participant.id
                          ? t('common.loading')
                          : t('admin.participants.approve')}
                      </button>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                </tr>
              ))}

              {filteredParticipants.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-12 text-center text-gray-500"
                  >
                    {t('admin.participants.empty')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
