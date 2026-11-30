import { supabase } from '../lib/supabase'
import type { RegistrationData } from '../types/user'

export async function sendRegistrationCode(
  data: RegistrationData
) {
  return await supabase.auth.signInWithOtp({
    email: data.email.trim().toLowerCase(),
    options: {
      shouldCreateUser: true,
      emailRedirectTo: window.location.origin,
      data: {
        full_name: data.full_name.trim(),
        organisation: data.organisation.trim(),
        department: data.department?.trim() || null,
        city: data.city?.trim() || '',
        country: data.country?.trim() || '',
      },
    },
  })
}

export async function sendLoginCode(email: string) {
  return await supabase.auth.signInWithOtp({
    email: email.trim().toLowerCase(),
    options: {
      shouldCreateUser: false,
    },
  })
}

export async function verifyLoginCode(
  email: string,
  token: string
) {
  return await supabase.auth.verifyOtp({
    email: email.trim().toLowerCase(),
    token: token.trim(),
    type: 'email',
  })
}

export async function getSession() {
  return await supabase.auth.getSession()
}

export async function getCurrentUser() {
  return await supabase.auth.getUser()
}

export async function signOut() {
  return await supabase.auth.signOut()
}