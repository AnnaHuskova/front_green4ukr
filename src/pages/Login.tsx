import { useState } from 'react'
import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'

import {
  sendLoginCode,
  verifyLoginCode,
} from '../services/auth.service'

export default function Login() {
  const { t } = useTranslation()

  const [email, setEmail] = useState('')
  const [token, setToken] = useState('')

  const [step, setStep] = useState<
    'login' | 'verification'
  >('login')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSendCode(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { error } = await sendLoginCode(email)

      if (error) throw error

      setStep('verification')
    } catch (err) {
      console.error(err)
      setError('auth.errors.sendCode')
    } finally {
      setLoading(false)
    }
  }

  async function handleVerify(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { data, error } = await verifyLoginCode(
        email,
        token
      )

      if (error) throw error
      if (!data.session) throw new Error('Session unavailable')

    } catch (err) {
      console.error(err)
      setError('auth.errors.verification')
    } finally {
      setLoading(false)
    }
  }

  function handleChangeEmail() {
    setStep('login')
    setToken('')
    setError('')
  }

  return (
    <section className="mx-auto w-full max-w-lg px-4 py-10">

      <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">

        <h1 className="mb-3 text-2xl font-semibold text-[#123d3c]">
          {t(
            step === 'login'
              ? 'auth.login.title'
              : 'auth.verification.title'
          )}
        </h1>

        <p className="mb-6 text-sm text-gray-600">
          {step === 'login'
            ? t('auth.login.description')
            : t('auth.verification.description', { email })}
        </p>

        <form
          onSubmit={
            step === 'login'
              ? handleSendCode
              : handleVerify
          }
          className="space-y-4"
        >

          {step === 'login' ? (
            <div>

              <label
                htmlFor="login-email"
                className="mb-1 block text-sm font-medium text-[#123d3c]"
              >
                {t('auth.fields.email')}
              </label>

              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                required
                disabled={loading}
                onChange={e => setEmail(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-[#17644e] focus:ring-1 focus:ring-[#17644e]"
              />

            </div>
          ) : (
            <div>

              <label
                htmlFor="login-code"
                className="mb-1 block text-sm font-medium text-[#123d3c]"
              >
                {t('auth.fields.code')}
              </label>

              <input
                id="login-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                pattern="[0-9]{6}"
                value={token}
                required
                disabled={loading}
                onChange={e =>
                  setToken(e.target.value.replace(/\D/g, ''))
                }
                className="w-full rounded-md border border-gray-300 px-3 py-3 text-center text-xl tracking-widest outline-none focus:border-[#17644e]"
              />

            </div>
          )}

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {t(error)}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-[#17644e] px-4 py-3 font-medium text-white transition-colors hover:bg-[#123d3c] disabled:opacity-50"
          >
            {loading
              ? t(
                  step === 'login'
                    ? 'auth.verification.sending'
                    : 'auth.verification.verifying'
                )
              : t(
                  step === 'login'
                    ? 'auth.login.sendCode'
                    : 'common.signIn'
                )}
          </button>

          {step === 'verification' && (
            <button
              type="button"
              disabled={loading}
              onClick={handleChangeEmail}
              className="w-full rounded-md border border-[#17644e] px-4 py-3 text-sm font-medium text-[#17644e] transition-colors hover:bg-gray-50 disabled:opacity-50"
            >
              {t('auth.login.changeEmail')}
            </button>
          )}

        </form>

      </div>

    </section>
  )
}