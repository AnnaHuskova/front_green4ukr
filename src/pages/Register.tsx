import { useState } from 'react'
import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { MailCheck } from 'lucide-react'

import { sendRegistrationCode } from '../services/auth.service'
import type { RegistrationData } from '../types/user'

const initialForm: RegistrationData = {
  full_name: '',
  email: '',
  organisation: '',
  department: '',
  city: '',
  country: '',
}

const fields = [
  { name: 'full_name', label: 'fullName', type: 'text', required: true },
  { name: 'email', label: 'email', type: 'email', required: true },
  { name: 'organisation', label: 'organisation', type: 'text', required: true },
  { name: 'department', label: 'department', type: 'text', required: false },
  { name: 'city', label: 'city', type: 'text', required: false },
  { name: 'country', label: 'country', type: 'text', required: false },
] as const

export default function Register() {
  const { t } = useTranslation()

  const [form, setForm] = useState<RegistrationData>(initialForm)
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function updateField(
    field: keyof RegistrationData,
    value: string
  ) {
    setForm(prev => ({
      ...prev,
      [field]: value,
    }))
  }

  async function handleRegister(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { error } = await sendRegistrationCode(form)

      if (error) throw error

      setSubmitted(true)
    } catch (err) {
      console.error(err)
      setError('auth.errors.registration')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="mx-auto w-full max-w-lg px-4 py-10">

      <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-sm">

        {submitted ? (
          <div className="space-y-5">

            <div className="grid size-14 place-items-center rounded-xl bg-brand-soft text-brand-primary">
              <MailCheck size={28} />
            </div>

            <h1 className="text-2xl font-semibold text-[#123d3c]">
              {t('auth.register.confirmation.title')}
            </h1>

            <p className="text-sm leading-relaxed text-gray-600">
              {t('auth.register.confirmation.description')}
            </p>

            <p className="break-all text-sm font-semibold text-brand-primary">
              {form.email}
            </p>

            <p className="text-sm leading-relaxed text-gray-600">
              {t('auth.register.confirmation.instructions')}
            </p>

            <div className="rounded-md border-l-[3px] border-[#4c9473] bg-brand-soft p-4">

              <h2 className="mb-2 text-sm font-semibold text-brand-dark">
                {t('auth.register.confirmation.approvalTitle')}
              </h2>

              <p className="text-sm leading-relaxed text-brand-muted">
                {t('auth.register.confirmation.approvalDescription')}
              </p>

            </div>

            <p className="text-xs text-gray-500">
              {t('auth.register.confirmation.spam')}
            </p>

          </div>
        ) : (
          <>

            <h1 className="mb-3 text-2xl font-semibold text-[#123d3c]">
              {t('auth.register.title')}
            </h1>

            <p className="mb-6 text-sm text-gray-600">
              {t('auth.register.description')}
            </p>

            <form
              onSubmit={handleRegister}
              className="space-y-4"
            >

              {fields.map(field => (
                <div key={field.name}>

                  <label
                    htmlFor={field.name}
                    className="mb-1 block text-sm font-medium text-[#123d3c]"
                  >
                    {t(`auth.fields.${field.label}`)}
                    {field.required && ' *'}
                  </label>

                  <input
                    id={field.name}
                    name={field.name}
                    type={field.type}
                    value={form[field.name] ?? ''}
                    required={field.required}
                    disabled={loading}
                    onChange={e =>
                      updateField(field.name, e.target.value)
                    }
                    className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-[#17644e] focus:ring-1 focus:ring-[#17644e]"
                  />

                </div>
              ))}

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
                  ? t('auth.verification.sending')
                  : t('auth.register.submit')}
              </button>

            </form>

          </>
        )}

      </div>

    </section>
  )
}