import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export interface Invoice {
  id: string
  invoice_number: string
  description: string
  amount: number
  status: 'pending' | 'paid' | 'cancelled'
  issue_date: string
  due_date: string | null
  client_id: string | null
  clients: { name: string; email: string | null } | null
}

const invoiceColumns = 'id, invoice_number, description, amount, status, issue_date, due_date, client_id, clients(name, email)'

type InvoiceInput = {
  description: string
  amount: number
  client_id?: string | null
  due_date?: string | null
}

export function useInvoices() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchInvoices = useCallback(async () => {
    setLoading(true)
    const { data, error: fetchError } = await supabase
      .from('invoices')
      .select(invoiceColumns)
      .order('created_at', { ascending: false })
    if (fetchError) {
      setError(fetchError.message)
    } else {
      setInvoices((data ?? []) as unknown as Invoice[])
      setError(null)
    }
    setLoading(false)
  }, [])

  const addInvoice = async (payload: InvoiceInput) => {
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError) return { error: authError.message }
    if (!user) return { error: 'يجب تسجيل الدخول أولاً' }

    const invoiceNumber = `INV-${Date.now().toString(36).toUpperCase()}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`
    const { data, error: insertError } = await supabase
      .from('invoices')
      .insert({
        invoice_number: invoiceNumber,
        description: payload.description,
        amount: payload.amount,
        client_id: payload.client_id || null,
        due_date: payload.due_date || null,
        user_id: user.id,
      })
      .select(invoiceColumns)
      .single()

    if (insertError) return { error: insertError.message }
    setInvoices((previous) => [data as unknown as Invoice, ...previous])
    return { error: null }
  }

  const updateStatus = async (id: string, status: Invoice['status']) => {
    const { error: updateError } = await supabase.from('invoices').update({ status }).eq('id', id)
    if (updateError) {
      setError(updateError.message)
      return { error: updateError.message }
    }
    setInvoices((previous) => previous.map((invoice) => invoice.id === id ? { ...invoice, status } : invoice))
    return { error: null }
  }

  const deleteInvoice = async (id: string) => {
    const { error: deleteError } = await supabase.from('invoices').delete().eq('id', id)
    if (deleteError) {
      setError(deleteError.message)
      return { error: deleteError.message }
    }
    setInvoices((previous) => previous.filter((invoice) => invoice.id !== id))
    return { error: null }
  }

  useEffect(() => { void fetchInvoices() }, [fetchInvoices])

  return { invoices, loading, error, addInvoice, updateStatus, deleteInvoice, refetch: fetchInvoices }
}
