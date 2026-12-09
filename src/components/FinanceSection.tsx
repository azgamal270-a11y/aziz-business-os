import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

interface Transaction {
  id: string
  title: string
  amount: number
  type: 'income' | 'expense'
  transaction_date: string
}

const currency = (amount: number) => `${amount.toLocaleString('ar-EG', { maximumFractionDigits: 2 })} ج.م`

export function FinanceSection() {
  const [items, setItems] = useState<Transaction[]>([])
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [type, setType] = useState<Transaction['type']>('income')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchTransactions = useCallback(async () => {
    setLoading(true)
    const { data, error: fetchError } = await supabase
      .from('transactions')
      .select('id, title, amount, type, transaction_date')
      .order('transaction_date', { ascending: false })
      .order('created_at', { ascending: false })
    if (fetchError) setError(fetchError.message)
    else { setItems(data ?? []); setError(null) }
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
      .insert({ title: title.trim(), amount: numericAmount, type, user_id: user.id })
      .select('id, title, amount, type, transaction_date')
      .single()
    if (insertError) setError(insertError.message)
    else if (data) { setItems((previous) => [data, ...previous]); setTitle(''); setAmount('') }
    setSubmitting(false)
  }

  const income = items.filter((item) => item.type === 'income').reduce((sum, item) => sum + Number(item.amount), 0)
  const expenses = items.filter((item) => item.type === 'expense').reduce((sum, item) => sum + Number(item.amount), 0)

  return (
    <section className="panel finance-section" id="finance" dir="rtl">
      <div className="panel-heading"><div><p className="eyebrow">الصورة المالية</p><h2>المالية والتدفقات النقدية</h2></div></div>
      <div className="finance-summary">
        <article className="finance-total income-total"><p>إجمالي الإيرادات</p><strong>{currency(income)}</strong></article>
        <article className="finance-total expense-total"><p>إجمالي المصروفات</p><strong>{currency(expenses)}</strong></article>
        <article className="finance-total profit-total"><p>صافي الرصيد</p><strong>{currency(income - expenses)}</strong></article>
      </div>
      <form className="finance-form" onSubmit={handleAdd}>
        <input aria-label="بيان العملية" placeholder="بيان العملية (مثال: دفعة مشروع)" value={title} onChange={(event) => setTitle(event.target.value)} required />
        <input aria-label="المبلغ" type="number" min="0.01" step="0.01" placeholder="المبلغ" value={amount} onChange={(event) => setAmount(event.target.value)} required />
        <select aria-label="نوع العملية" value={type} onChange={(event) => setType(event.target.value as Transaction['type'])}><option value="income">إيراد (+)</option><option value="expense">مصروف (-)</option></select>
        <button className="primary-button" type="submit" disabled={submitting}>{submitting ? 'جارٍ التسجيل…' : 'تسجيل العملية'}</button>
      </form>
      {error && <p className="client-error" role="alert">{error}</p>}
      {loading ? <p className="client-empty">جارٍ تحميل العمليات…</p> : items.length === 0 ? <p className="client-empty">لا توجد عمليات مالية مسجلة حتى الآن.</p> : (
        <div className="transaction-list">{items.map((item) => <article className="transaction-row" key={item.id}><div><strong>{item.title}</strong><time>{item.transaction_date}</time></div><span className={item.type === 'income' ? 'transaction-income' : 'transaction-expense'}>{item.type === 'income' ? '+' : '−'} {currency(Number(item.amount))}</span></article>)}</div>
      )}
    </section>
  )
}
