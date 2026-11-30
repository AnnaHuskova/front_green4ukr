import { supabase } from '../lib/supabase'
import type { Profile } from '../types/database'

export async function getParticipants(): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('role', 'participant')
    .order('created_at', { ascending: false })

  if (error) throw error

  return data ?? []
}

export async function approveParticipant(
  participantId: string
): Promise<Profile> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError) throw authError
  if (!user) throw new Error('Authentication required')

  const { data, error } = await supabase
    .from('profiles')
    .update({
      status: 'approved',
      approved_at: new Date().toISOString(),
      approved_by: user.id,
    })
    .eq('id', participantId)
    .eq('role', 'participant')
    .eq('status', 'pending')
    .select()
    .single()

  if (error) throw error

  return data
}