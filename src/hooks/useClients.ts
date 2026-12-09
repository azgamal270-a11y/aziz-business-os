import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export interface Client {
  id: string
  name: string
  email: string | null
  phone: string | null
  status: 'active' | 'lead' | 'inactive'
  created_at: string
}

export function useClients() {
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchClients = useCallback(async () => {
    setLoading(true)
    const { data, error: fetchError } = await supabase
      .from('clients')
      .select('id, name, email, phone, status, created_at')
      .order('created_at', { ascending: false })

    if (fetchError) {
      setError(fetchError.message)
    } else {
      setClients(data ?? [])
      setError(null)
    }
    setLoading(false)
  }, [])

  const addClient = async (newClient: Pick<Client, 'name' | 'email' | 'phone' | 'status'>) => {
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError) return { data: null, error: authError.message }
    if (!user) return { data: null, error: 'يجب تسجيل الدخول أولاً' }

    const { data, error: insertError } = await supabase
      .from('clients')
      .insert({ ...newClient, user_id: user.id })
      .select('id, name, email, phone, status, created_at')
      .single()

    if (insertError) return { data: null, error: insertError.message }
    setClients((previous) => [data, ...previous])
    return { data, error: null }
  }

  useEffect(() => {
    void fetchClients()
  }, [fetchClients])

  return { clients, loading, error, addClient, refetch: fetchClients }
}
