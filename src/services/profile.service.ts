import { supabase } from '../lib/supabase'

// Отримання профілю за ID користувача
export async function getProfile(userId: string) {
  return await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()
}

// Отримання профілю поточного користувача
export async function getCurrentProfile() {
  const { data, error } = await supabase.auth.getUser()

  if (error) throw error

  if (!data.user) return null

  const result = await getProfile(data.user.id)

  if (result.error) throw result.error

  return result.data
}

// Оновлення інформації профілю
export async function updateProfile(
  userId: string,
  profile: {
    full_name?: string
    organisation?: string
    department?: string | null
    city?: string
    country?: string
  }
) {
  return await supabase
    .from('profiles')
    .update(profile)
    .eq('id', userId)
    .select()
    .single()
}