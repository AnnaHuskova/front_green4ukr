import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from 'react'

import type { ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'

import { supabase } from '../lib/supabase'
import { getProfile } from '../services/profile.service'
import { signOut as authSignOut } from '../services/auth.service'

import type { Profile } from '../types/database'
import type { AuthContextType } from '../types/user'

const IDLE_TIMEOUT = 30 * 60 * 1000
const WARNING_TIMEOUT = 60 * 1000

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
)

export function AuthProvider({
  children,
}: {
  children: ReactNode
}) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  const [remaining, setRemaining] = useState<number | null>(null)
  const [signOutError, setSignOutError] = useState('')

  const lastActivity = useRef(Date.now())
  const warningActive = useRef(false)
  const signingOut = useRef(false)
  const warningDialog = useRef<HTMLDialogElement>(null)

  const user = session?.user ?? null
  const userId = user?.id

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, currentSession) => {
        setSession(currentSession)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    let active = true

    setProfile(null)

    if (!userId) {
      setLoading(false)
      return
    }

    setLoading(true)

    async function loadProfile() {
      try {
        const { data, error } = await getProfile(userId!)

        if (error) throw error

        if (active) setProfile(data)
      } catch (error) {
        console.error('Profile loading error:', error)
        if (active) setProfile(null)
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadProfile()

    return () => {
      active = false
    }
  }, [userId])

  const refreshProfile = useCallback(async () => {
    if (!userId) {
      setProfile(null)
      return
    }

    const { data, error } = await getProfile(userId)

    if (error) {
      setProfile(null)
      throw error
    }

    setProfile(data)
  }, [userId])

  const signOut = useCallback(async () => {
    if (signingOut.current) return

    signingOut.current = true
    setSignOutError('')

    try {
      const { error } = await authSignOut()

      if (error) throw error

      setProfile(null)
      setSession(null)
      setRemaining(null)
      warningActive.current = false
    } catch (error) {
      setSignOutError('Unable to sign out. Please try again.')
      throw error
    } finally {
      signingOut.current = false
    }
  }, [])

  const continueSession = useCallback(() => {
    lastActivity.current = Date.now()
    warningActive.current = false
    setRemaining(null)
    setSignOutError('')
  }, [])

  useEffect(() => {
    if (!userId) {
      setRemaining(null)
      warningActive.current = false
      return
    }

    lastActivity.current = Date.now()

    function registerActivity() {
      if (!warningActive.current) {
        lastActivity.current = Date.now()
      }
    }

    function checkActivity() {
      if (signingOut.current) return

      const videoPlaying = Array.from(
        document.querySelectorAll('video')
      ).some(video =>
        !video.paused &&
        !video.ended &&
        video.readyState >= 2
      )

      if (videoPlaying) {
        continueSession()
        return
      }

      const elapsed = Date.now() - lastActivity.current
      const timeLeft = IDLE_TIMEOUT - elapsed

      if (timeLeft <= 0) {
        warningActive.current = true
        setRemaining(0)

        void signOut().catch(console.error)
        return
      }

      if (timeLeft <= WARNING_TIMEOUT) {
        warningActive.current = true
        setRemaining(Math.ceil(timeLeft / 1000))
      }
    }

    const events = [
      'pointerdown',
      'pointermove',
      'keydown',
      'scroll',
      'touchstart',
    ]

    events.forEach(event => {
      window.addEventListener(event, registerActivity, {
        passive: true,
        capture: true,
      })
    })

    const interval = window.setInterval(checkActivity, 1000)

    document.addEventListener('visibilitychange', checkActivity)
    window.addEventListener('focus', checkActivity)

    return () => {
      window.clearInterval(interval)

      events.forEach(event => {
        window.removeEventListener(
          event,
          registerActivity,
          true
        )
      })

      document.removeEventListener(
        'visibilitychange',
        checkActivity
      )

      window.removeEventListener('focus', checkActivity)
    }
  }, [userId, signOut, continueSession])

  useEffect(() => {
    const dialog = warningDialog.current

    if (!dialog) return

    if (remaining !== null && !dialog.open) {
      dialog.showModal()
    }

    if (remaining === null && dialog.open) {
      dialog.close()
    }
  }, [remaining])

  const currentProfile =
    profile?.id === userId ? profile : null

  const isAuthenticated = Boolean(user)

  const isApproved =
    isAuthenticated &&
    currentProfile?.status === 'approved'

  const isAdmin =
    isApproved &&
    currentProfile?.role === 'admin'

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile: currentProfile,
        loading,
        isAuthenticated,
        isApproved,
        isAdmin,
        refreshProfile,
        signOut,
      }}
    >
      {children}

      <dialog
        ref={warningDialog}
        aria-labelledby="session-warning-title"
        onCancel={event => event.preventDefault()}
        className="m-auto w-[calc(100%-32px)] max-w-md rounded-2xl border border-[#dce5e3] bg-white p-6 text-[#123d3c] shadow-xl backdrop:bg-[#082a29bb]"
      >
        <h2
          id="session-warning-title"
          className="text-xl font-bold"
        >
          Session expiring
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-gray-600">
          You have been inactive for a while.
          Your session will end automatically.
        </p>

        <div className="my-5 text-center text-4xl font-bold tabular-nums text-[#17644e]">
          {remaining ?? 0}s
        </div>

        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={() => void signOut().catch(console.error)}
            className="rounded-lg border border-[#dce5e3] px-4 py-2.5 text-sm font-medium"
          >
            Sign out
          </button>

          <button
            type="button"
            onClick={continueSession}
            disabled={remaining === 0}
            className="rounded-lg bg-[#17644e] px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
          >
            Stay signed in
          </button>
        </div>
      </dialog>

      {signOutError && (
        <div
          role="alert"
          className="fixed bottom-4 right-4 z-50 rounded-lg border border-red-200 bg-white p-4 text-sm text-red-700 shadow-lg"
        >
          {signOutError}
        </div>
      )}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error(
      'useAuth must be used within AuthProvider'
    )
  }

  return context
}