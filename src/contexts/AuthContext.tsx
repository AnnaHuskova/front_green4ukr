import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react'

import type { ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'

import { supabase } from '../lib/supabase'
import { getProfile } from '../services/profile.service'
import { signOut as authSignOut } from '../services/auth.service'

import type { Profile } from '../types/database'
import type { AuthContextType } from '../types/user'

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

  const user = session?.user ?? null
  const userId = user?.id

  // Відстеження стану авторизації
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

  // Завантаження профілю користувача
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

  // Оновлення профілю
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

  // Вихід з облікового запису
  async function signOut() {
    const { error } = await authSignOut()

    if (error) throw error

    setProfile(null)
    setSession(null)
  }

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
    </AuthContext.Provider>
  )
}

// Хук для використання авторизації
export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error(
      'useAuth must be used within AuthProvider'
    )
  }

  return context
}