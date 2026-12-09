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

type ClientInput = Pick<Client, 'name' | 'email' | 'phone' | 'status'>
type ClientUpdates = Partial<Omit<Client, 'id' | 'created_at'>>
const clientColumns = 'id, name, email, phone, status, created_at'

export function useClients() {
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchClients = useCallback(async () => {
    setLoading(true)
    const { data, error: fetchError } = await supabase
      .from('clients')
      .select(clientColumns)
      .order('created_at', { ascending: false })

    if (fetchError) {
      setError(fetchError.message)
    } else {
      setClients(data ?? [])
      setError(null)
    }
    setLoading(false)
  }, [])

  const addClient = async (newClient: ClientInput) => {
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError) return { data: null, error: authError }
    if (!user) return { data: null, error: new Error('يجب تسجيل الدخول أولاً') }

    const { data, error: insertError } = await supabase
      .from('clients')
      .insert({ ...newClient, user_id: user.id })
      .select(clientColumns)
      .single()

    if (insertError) {
      setError(insertError.message)
      return { data: null, error: insertError }
    }
    setClients((previous) => [data, ...previous])
    setError(null)
    return { data, error: null }
  }

  const updateClient = async (id: string, updates: ClientUpdates) => {
    const { data, error: updateError } = await supabase
      .from('clients')
      .update(updates)
      .eq('id', id)
      .select(clientColumns)
      .single()

    if (updateError) {
      setError(updateError.message)
      return { data: null, error: updateError }
    }
    setClients((previous) => previous.map((client) => client.id === id ? data : client))
    setError(null)
    return { data, error: null }
  }

  const deleteClient = async (id: string) => {
    const { error: deleteError } = await supabase.from('clients').delete().eq('id', id)
    if (deleteError) {
      setError(deleteError.message)
      return { error: deleteError }
    }
    setClients((previous) => previous.filter((client) => client.id !== id))
    setError(null)
    return { error: null }
  }

  useEffect(() => {
    void fetchClients()
  }, [fetchClients])

  return { clients, loading, error, addClient, updateClient, deleteClient, refetch: fetchClients }
}
