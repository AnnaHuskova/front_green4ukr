import type { User, Session } from '@supabase/supabase-js'
import type { Profile } from './database'

export interface RegistrationData {
  full_name: string
  email: string
  organisation: string
  department?: string
  city?: string
  country?: string
}

export interface AuthState {
  user: User | null
  session: Session | null
  profile: Profile | null
  loading: boolean
}

export interface AuthContextType extends AuthState {
  isAuthenticated: boolean
  isApproved: boolean
  isAdmin: boolean
  refreshProfile: () => Promise<void>
  signOut: () => Promise<void>
}