import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { Client } from '../hooks/useClients'

interface ClientProfileModalProps {
  client: Client | null
  onClose: () => void
}

interface ClientTask {
  id: string
  title: string
  priority: 'low' | 'medium' | 'high'
  is_completed: boolean
  due_date: string | null
}

interface ClientTransaction {
  id: string
  title: string
  amount: number
  type: 'income' | 'expense'
  transaction_date: string
}

interface ClientInvoice {
  id: string
  invoice_number: string
  description: string
  amount: number
  status: 'pending' | 'paid' | 'cancelled'
  issue_date: string
}

const money = (amount: number) => `${Number(amount).toLocaleString('ar-EG', { maximumFractionDigits: 2 })} ج.م`
const priorityLabels = { low: 'منخفضة', medium: 'متوسطة', high: 'عالية' }
const invoiceStatusLabels = { pending: 'معلقة', paid: 'مدفوعة', cancelled: 'ملغاة' }

export function ClientProfileModal({ client, onClose }: ClientProfileModalProps) {
  const [tasks, setTasks] = useState<ClientTask[]>([])
  const [transactions, setTransactions] = useState<ClientTransaction[]>([])
  const [invoices, setInvoices] = useState<ClientInvoice[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!client) return
    let cancelled = false

    const loadClientData = async () => {
      setLoading(true)
      setError(null)
      const [tasksResult, transactionsResult, invoicesResult] = await Promise.all([
        supabase.from('tasks').select('id, title, priority, is_completed, due_date').eq('client_id', client.id).order('created_at', { ascending: false }),
        supabase.from('transactions').select('id, title, amount, type, transaction_date').eq('client_id', client.id).order('transaction_date', { ascending: false }),
        supabase.from('invoices').select('id, invoice_number, description, amount, status, issue_date').eq('client_id', client.id).order('created_at', { ascending: false }),
      ])

      if (cancelled) return
      if (tasksResult.error || transactionsResult.error || invoicesResult.error) {
        setError(tasksResult.error?.message ?? transactionsResult.error?.message ?? invoicesResult.error?.message ?? 'تعذر تحميل بيانات العميل.')
      }
      setTasks(tasksResult.data ?? [])
      setTransactions((transactionsResult.data ?? []) as ClientTransaction[])
      setInvoices((invoicesResult.data ?? []) as ClientInvoice[])
      setLoading(false)
    }

    void loadClientData()
    return () => { cancelled = true }
  }, [client])

  useEffect(() => {
    if (!client) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [client, onClose])

  if (!client) return null

  const totalPaidInvoices = invoices.filter((invoice) => invoice.status === 'paid').reduce((sum, invoice) => sum + Number(invoice.amount), 0)
  const totalPendingInvoices = invoices.filter((invoice) => invoice.status === 'pending').reduce((sum, invoice) => sum + Number(invoice.amount), 0)
  const netTransactions = transactions.reduce((sum, transaction) => sum + (transaction.type === 'income' ? Number(transaction.amount) : -Number(transaction.amount)), 0)

  return (
    <div className="client-profile-backdrop" dir="rtl" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="client-profile-modal" role="dialog" aria-modal="true" aria-labelledby="client-profile-title">
        <header className="client-profile-header">
          <div><p className="eyebrow">ملف العميل</p><h2 id="client-profile-title">{client.name}</h2><div className="client-profile-meta">{client.email && <span>البريد: {client.email}</span>}{client.phone && <span>الهاتف: {client.phone}</span>}<span>تاريخ الإضافة: {new Date(client.created_at).toLocaleDateString('ar-EG')}</span></div></div>
          <button type="button" className="client-profile-close" onClick={onClose}>إغلاق</button>
        </header>

        {error && <p className="client-error" role="alert">{error}</p>}
        <div className="client-profile-summary">
          <article className="client-summary-card paid"><span>فواتير مدفوعة</span><strong>{money(totalPaidInvoices)}</strong></article>
          <article className="client-summary-card pending"><span>مستحقات معلقة</span><strong>{money(totalPendingInvoices)}</strong></article>
          <article className="client-summary-card balance"><span>صافي العمليات</span><strong>{money(netTransactions)}</strong></article>
        </div>

        {loading ? <p className="client-empty">جارٍ تحميل سجل العميل…</p> : <div className="client-profile-history">
          <section className="client-history-section"><div className="client-history-heading"><h3>المهام</h3><span>{tasks.length}</span></div>{tasks.length === 0 ? <p className="client-history-empty">لا توجد مهام مرتبطة بهذا العميل.</p> : <ul>{tasks.map((task) => <li key={task.id}><span className={task.is_completed ? 'history-task-title completed' : 'history-task-title'}>{task.is_completed ? '✓ ' : '○ '}{task.title}</span><small>{priorityLabels[task.priority]}{task.due_date ? ` · الاستحقاق ${task.due_date}` : ''}</small></li>)}</ul>}</section>

          <section className="client-history-section"><div className="client-history-heading"><h3>العمليات المالية</h3><span>{transactions.length}</span></div>{transactions.length === 0 ? <p className="client-history-empty">لا توجد عمليات مالية مرتبطة بهذا العميل.</p> : <ul>{transactions.map((transaction) => <li key={transaction.id}><span className="history-item-title">{transaction.title}</span><small>{transaction.transaction_date}</small><strong className={transaction.type === 'income' ? 'transaction-income' : 'transaction-expense'}>{transaction.type === 'income' ? '+' : '−'} {money(Number(transaction.amount))}</strong></li>)}</ul>}</section>

          <section className="client-history-section"><div className="client-history-heading"><h3>الفواتير</h3><span>{invoices.length}</span></div>{invoices.length === 0 ? <p className="client-history-empty">لا توجد فواتير مرتبطة بهذا العميل.</p> : <ul>{invoices.map((invoice) => <li key={invoice.id}><span className="history-item-title"><code>{invoice.invoice_number}</code> {invoice.description}</span><small>{invoice.issue_date} · {invoiceStatusLabels[invoice.status]}</small><strong>{money(Number(invoice.amount))}</strong></li>)}</ul>}</section>
        </div>}
      </section>
    </div>
  )
}
