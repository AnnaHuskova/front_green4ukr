import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../contexts/AuthContext'

export default function PendingApproval() {
  const { t } = useTranslation()
  const { refreshProfile, signOut } = useAuth()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleCheckStatus() {
    setLoading(true)
    setError('')

    try {
      await refreshProfile()
    } catch (err) {
      console.error(err)
      setError('auth.errors.profile')
    } finally {
      setLoading(false)
    }
  }

  async function handleSignOut() {
    setLoading(true)
    setError('')

    try {
      await signOut()
    } catch (err) {
      console.error(err)
      setError('auth.errors.signOut')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="mx-auto w-full max-w-lg px-4 py-10">

      <div className="space-y-5 rounded-xl border border-gray-200 bg-white p-8 shadow-sm">

        <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
          {t('auth.pending.status')}
        </span>

        <h1 className="text-2xl font-semibold text-[#123d3c]">
          {t('auth.pending.title')}
        </h1>

        <div className="space-y-3 text-sm leading-relaxed text-gray-600">

          <p>{t('auth.pending.welcome')}</p>

          <p>{t('auth.pending.description')}</p>

          <p>{t('auth.pending.access')}</p>

        </div>

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {t(error)}
          </p>
        )}

        <div className="space-y-3">

          <button
            type="button"
            onClick={handleCheckStatus}
            disabled={loading}
            className="w-full rounded-md bg-[#17644e] px-4 py-3 font-medium text-white transition-colors hover:bg-[#123d3c] disabled:opacity-50"
          >
            {loading
              ? t('common.loading')
              : t('auth.pending.checkStatus')}
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={loading}
            className="w-full rounded-md border border-[#17644e] px-4 py-3 text-sm font-medium text-[#17644e] transition-colors hover:bg-gray-50 disabled:opacity-50"
          >
            {t('common.signOut')}
          </button>

        </div>

      </div>

    </section>
  )
}