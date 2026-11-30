import { useEffect, useRef, useState } from 'react'
import { LockKeyhole, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { useAuth } from '../../contexts/AuthContext'

import Login from '../../pages/Login'
import Register from '../../pages/Register'
import PendingApproval from '../../pages/PendingApproval'

interface AuthModalProps {
  open: boolean
  onClose: () => void
}

export default function AuthModal({
  open,
  onClose,
}: AuthModalProps) {
  const { t } = useTranslation()

  const {
    isAuthenticated,
    isApproved,
    profile,
    loading,
    signOut,
    refreshProfile,
  } = useAuth()

  const dialogRef = useRef<HTMLDialogElement>(null)

  const [mode, setMode] = useState<
    'choice' | 'login' | 'register'
  >('choice')

  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog) return

    if (open && !dialog.open) {
      dialog.showModal()
    }

    if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  function handleClose() {
    setMode('choice')
    setError('')
    onClose()
  }

  async function handleSignOut() {
    setBusy(true)
    setError('')

    try {
      await signOut()
      setMode('choice')
    } catch (err) {
      console.error(err)
      setError('auth.errors.signOut')
    } finally {
      setBusy(false)
    }
  }

  async function handleRetry() {
    setBusy(true)
    setError('')

    try {
      await refreshProfile()
    } catch (err) {
      console.error(err)
      setError('auth.errors.profile')
    } finally {
      setBusy(false)
    }
  }

  function renderContent() {
    if (loading) {
      return (
        <p className="p-8 text-center text-brand-muted">
          {t('common.loading')}
        </p>
      )
    }

    if (isAuthenticated) {
      if (isApproved) {
        return (
          <p className="p-8 text-center text-brand-primary">
            {t('auth.verification.success')}
          </p>
        )
      }

      if (profile?.status === 'pending') {
        return <PendingApproval />
      }

      return (
        <div className="space-y-5 p-8">

          <h2 className="text-xl font-bold text-brand-dark">
            {t(
              !profile
                ? 'auth.profileUnavailable.title'
                : 'auth.restricted.title'
            )}
          </h2>

          <p className="text-sm text-brand-muted">
            {t(
              !profile
                ? 'auth.profileUnavailable.description'
                : 'auth.restricted.description'
            )}
          </p>

          {!profile && (
            <button
              type="button"
              disabled={busy}
              onClick={handleRetry}
              className="w-full rounded-[9px] bg-brand-primary px-4 py-3 font-semibold text-white disabled:opacity-50"
            >
              {t('common.tryAgain')}
            </button>
          )}

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {t(error)}
            </p>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={handleSignOut}
            className="w-full rounded-[9px] border border-brand-primary px-4 py-3 font-semibold text-brand-primary disabled:opacity-50"
          >
            {t('common.signOut')}
          </button>

        </div>
      )
    }

    if (mode === 'login') {
      return <Login />
    }

    if (mode === 'register') {
      return <Register />
    }

    return (
      <div className="space-y-5 p-8">

        <div className="grid size-12 place-items-center rounded-xl bg-brand-soft text-brand-primary">
          <LockKeyhole size={24} />
        </div>

        <h2 className="text-2xl font-bold text-brand-dark">
          {t('auth.modal.title')}
        </h2>

        <p className="text-sm leading-relaxed text-brand-muted">
          {t('auth.modal.description')}
        </p>

        <button
          type="button"
          onClick={() => setMode('login')}
          className="w-full rounded-[9px] bg-brand-primary px-4 py-3 font-semibold text-white hover:bg-[#10523f]"
        >
          {t('common.signIn')}
        </button>

        <button
          type="button"
          onClick={() => setMode('register')}
          className="w-full rounded-[9px] border border-brand-primary px-4 py-3 font-semibold text-brand-primary hover:bg-brand-soft"
        >
          {t('common.register')}
        </button>

      </div>
    )
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={t('auth.modal.title')}
      className="m-auto max-h-[90dvh] w-[calc(100%-28px)] max-w-[560px] overflow-y-auto rounded-2xl border border-brand-border bg-white p-0 text-brand-text shadow-[0_20px_80px_#092a2866] backdrop:bg-[#082a29bb]"
      onCancel={(event) => {
        event.preventDefault()
        handleClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          handleClose()
        }
      }}
    >

      <div className="flex items-center justify-between border-b border-brand-border px-5 py-3">

        <span className="text-sm font-bold text-brand-dark">
          Green4UKR
        </span>

        <button
          type="button"
          onClick={handleClose}
          aria-label={t('common.close')}
          className="grid size-9 place-items-center rounded-[9px] border border-brand-border hover:bg-brand-soft"
        >
          <X size={20} />
        </button>

      </div>

      {open && renderContent()}

      {open && !isAuthenticated && mode !== 'choice' && (
        <div className="px-8 pb-6 text-center">

          <button
            type="button"
            onClick={() => setMode('choice')}
            className="text-sm font-medium text-brand-primary hover:underline"
          >
            {t('common.back')}
          </button>

        </div>
      )}

    </dialog>
  )
}