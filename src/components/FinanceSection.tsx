import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useClients } from '../hooks/useClients'
import { exportToCsv } from '../utils/exportCsv'

interface Transaction {
  id: string
  title: string
  amount: number
  type: 'income' | 'expense'
  transaction_date: string
  client_id: string | null
  clients: { name: string } | null
}

const currency = (amount: number) => `${amount.toLocaleString('ar-EG', { maximumFractionDigits: 2 })} ج.م`

export function FinanceSection() {
  const { clients } = useClients()
  const [items, setItems] = useState<Transaction[]>([])
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [type, setType] = useState<Transaction['type']>('income')
  const [clientId, setClientId] = useState('')
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchTransactions = useCallback(async () => {
    setLoading(true)
    const { data, error: fetchError } = await supabase
      .from('transactions')
      .select('id, title, amount, type, transaction_date, client_id, clients(name)')
      .order('transaction_date', { ascending: false })
      .order('created_at', { ascending: false })
    if (fetchError) setError(fetchError.message)
    else { setItems((data ?? []) as Transaction[]); setError(null) }
    setLoading(false)
  }, [])

  useEffect(() => { void fetchTransactions() }, [fetchTransactions])

  const handleAdd = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const numericAmount = Number(amount)
    if (!title.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) return
    setSubmitting(true)
    setError(null)
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      setError(authError?.message ?? 'يجب تسجيل الدخول أولاً')
      setSubmitting(false)
      return
    }

    const { data, error: insertError } = await supabase
      .from('transactions')
      .insert({ title: title.trim(), amount: numericAmount, type, client_id: clientId || null, user_id: user.id })
      .select('id, title, amount, type, transaction_date, client_id, clients(name)')
      .single()
    if (insertError) setError(insertError.message)
    else if (data) {
      setItems((previous) => [data as Transaction, ...previous])
      setTitle('')
      setAmount('')
      setClientId('')
    }
    setSubmitting(false)
  }

  const query = search.trim().toLocaleLowerCase()
  const filteredItems = items.filter((item) => {
    const matchesType = filterType === 'all' || item.type === filterType
    const matchesSearch = item.title.toLocaleLowerCase().includes(query) || (item.clients?.name ?? '').toLocaleLowerCase().includes(query)
    return matchesType && matchesSearch
  })
  const income = filteredItems.filter((item) => item.type === 'income').reduce((sum, item) => sum + Number(item.amount), 0)
  const expenses = filteredItems.filter((item) => item.type === 'expense').reduce((sum, item) => sum + Number(item.amount), 0)

  const handleExport = () => {
    const rows = filteredItems.map((item) => ({
      title: item.title,
      client: item.clients?.name ?? '—',
      type: item.type === 'income' ? 'إيراد' : 'مصروف',
      amount: Number(item.amount),
      date: item.transaction_date,
    }))
    exportToCsv('التقرير_المالي', rows, [
      { key: 'title', label: 'البيان' },
      { key: 'client', label: 'العميل' },
      { key: 'type', label: 'النوع' },
      { key: 'amount', label: 'المبلغ' },
      { key: 'date', label: 'التاريخ' },
    ])
  }

  return (
    <section className="panel finance-section" id="finance" dir="rtl">
      <div className="panel-heading"><div><p className="eyebrow">الصورة المالية</p><h2>المالية والتدفقات النقدية</h2></div><button className="csv-button" type="button" onClick={handleExport} disabled={!filteredItems.length}>تصدير CSV</button></div>
      <div className="finance-summary">
        <article className="finance-total income-total"><p>إجمالي الإيرادات</p><strong>{currency(income)}</strong></article>
        <article className="finance-total expense-total"><p>إجمالي المصروفات</p><strong>{currency(expenses)}</strong></article>
        <article className="finance-total profit-total"><p>صافي الرصيد</p><strong>{currency(income - expenses)}</strong></article>
      </div>
      <form className="finance-form" onSubmit={handleAdd}>
        <input aria-label="بيان العملية" placeholder="بيان العملية *" value={title} onChange={(event) => setTitle(event.target.value)} required />
        <select aria-label="العميل المرتبط" value={clientId} onChange={(event) => setClientId(event.target.value)}><option value="">بدون عميل محدد</option>{clients.map((client) => <option key={client.id} value={client.id}>{client.name}</option>)}</select>
        <input aria-label="المبلغ" type="number" min="0.01" step="0.01" placeholder="المبلغ *" value={amount} onChange={(event) => setAmount(event.target.value)} required />
        <select aria-label="نوع العملية" value={type} onChange={(event) => setType(event.target.value as Transaction['type'])}><option value="income">إيراد</option><option value="expense">مصروف</option></select>
        <button className="primary-button" type="submit" disabled={submitting}>{submitting ? 'جارٍ التسجيل…' : 'حفظ'}</button>
      </form>
      <div className="finance-toolbar">
        <input aria-label="البحث في العمليات" type="search" placeholder="ابحث بالبيان أو اسم العميل..." value={search} onChange={(event) => setSearch(event.target.value)} />
        <div className="finance-filters" aria-label="تصفية العمليات">{(['all', 'income', 'expense'] as const).map((filter) => <button key={filter} type="button" aria-pressed={filterType === filter} className={filterType === filter ? 'selected' : ''} onClick={() => setFilterType(filter)}>{filter === 'all' ? 'الكل' : filter === 'income' ? 'الإيرادات' : 'المصروفات'}</button>)}</div>
      </div>
      {error && <p className="client-error" role="alert">{error}</p>}
      {loading ? <p className="client-empty">جارٍ تحميل العمليات…</p> : filteredItems.length === 0 ? <p className="client-empty">لا توجد عمليات مطابقة.</p> : (
        <div className="transaction-list">{filteredItems.map((item) => <article className="transaction-row" key={item.id}><div><strong>{item.title}{item.clients?.name && <span className="transaction-client">{item.clients.name}</span>}</strong><time>{item.transaction_date}</time></div><span className={item.type === 'income' ? 'transaction-income' : 'transaction-expense'}>{item.type === 'income' ? '+' : '−'} {currency(Number(item.amount))}</span></article>)}</div>
      )}
    </section>
  )
}
