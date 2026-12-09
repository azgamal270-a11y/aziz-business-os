import { useState } from 'react'
import { useInvoices, type Invoice } from '../hooks/useInvoices'
import { useClients } from '../hooks/useClients'

const statusLabels: Record<Invoice['status'], string> = {
  pending: 'معلقة',
  paid: 'مدفوعة',
  cancelled: 'ملغاة',
}

const money = (amount: number) => `${Number(amount).toLocaleString('ar-EG', { maximumFractionDigits: 2 })} ج.م`

export function InvoicesSection() {
  const { invoices, loading, error, addInvoice, updateStatus, deleteInvoice } = useInvoices()
  const { clients } = useClients()
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [clientId, setClientId] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const numericAmount = Number(amount)
    if (!description.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) return
    setSubmitting(true)
    setFormError(null)
    const result = await addInvoice({ description: description.trim(), amount: numericAmount, client_id: clientId || null, due_date: dueDate || null })
    if (result.error) setFormError(result.error)
    else { setDescription(''); setAmount(''); setClientId(''); setDueDate('') }
    setSubmitting(false)
  }

  const pendingTotal = invoices.filter((invoice) => invoice.status === 'pending').reduce((sum, invoice) => sum + Number(invoice.amount), 0)
  const paidTotal = invoices.filter((invoice) => invoice.status === 'paid').reduce((sum, invoice) => sum + Number(invoice.amount), 0)

  const changeStatus = async (invoice: Invoice, status: Invoice['status']) => {
    const result = await updateStatus(invoice.id, status)
    if (!result.error && selectedInvoice?.id === invoice.id) setSelectedInvoice({ ...invoice, status })
  }

  const removeInvoice = async (invoice: Invoice) => {
    const result = await deleteInvoice(invoice.id)
    if (!result.error && selectedInvoice?.id === invoice.id) setSelectedInvoice(null)
  }

  return (
    <>
      <section className="panel invoices-section" id="invoices" dir="rtl">
        <div className="panel-heading"><div><p className="eyebrow">الفوترة والتحصيل</p><h2>الفواتير</h2></div><div className="invoice-totals"><span className="paid-total">مدفوعة: {money(paidTotal)}</span><span className="pending-total">معلقة: {money(pendingTotal)}</span></div></div>
        <form className="invoice-form" onSubmit={handleCreate}>
          <input aria-label="وصف الفاتورة" placeholder="وصف الخدمة أو الفاتورة *" value={description} onChange={(event) => setDescription(event.target.value)} required />
          <select aria-label="العميل" value={clientId} onChange={(event) => setClientId(event.target.value)}><option value="">اختر العميل (اختياري)</option>{clients.map((client) => <option key={client.id} value={client.id}>{client.name}</option>)}</select>
          <input aria-label="قيمة الفاتورة" type="number" min="0.01" step="0.01" placeholder="قيمة الفاتورة *" value={amount} onChange={(event) => setAmount(event.target.value)} required />
          <input aria-label="تاريخ الاستحقاق" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
          <button className="primary-button" type="submit" disabled={submitting}>{submitting ? 'جارٍ الإصدار…' : '＋ إصدار فاتورة'}</button>
        </form>
        {(error || formError) && <p className="client-error" role="alert">{formError || error}</p>}
        {loading ? <p className="client-empty">جارٍ تحميل الفواتير…</p> : invoices.length === 0 ? <p className="client-empty">لا توجد فواتير حتى الآن.</p> : (
          <div className="invoice-list">{invoices.map((invoice) => <article className="invoice-row" key={invoice.id}>
            <div className="invoice-main"><div className="invoice-title-line"><code>{invoice.invoice_number}</code><strong>{invoice.description}</strong><span className={`invoice-status ${invoice.status}`}>{statusLabels[invoice.status]}</span></div><p>العميل: {invoice.clients?.name ?? 'غير محدد'} · الإصدار: {invoice.issue_date}{invoice.due_date ? ` · الاستحقاق: ${invoice.due_date}` : ''}</p></div>
            <div className="invoice-actions"><strong className="invoice-amount">{money(invoice.amount)}</strong><select aria-label={`حالة الفاتورة ${invoice.invoice_number}`} value={invoice.status} onChange={(event) => { void changeStatus(invoice, event.target.value as Invoice['status']) }}><option value="pending">معلقة</option><option value="paid">مدفوعة</option><option value="cancelled">ملغاة</option></select><button className="invoice-action" type="button" onClick={() => setSelectedInvoice(invoice)}>عرض / طباعة</button><button className="delete-task" type="button" onClick={() => { void removeInvoice(invoice) }}>حذف</button></div>
          </article>)}</div>
        )}
      </section>

      {selectedInvoice && <div className="invoice-modal" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedInvoice(null) }}>
        <article className="invoice-paper" role="dialog" aria-modal="true" aria-labelledby="invoice-preview-title" dir="rtl">
          <header className="invoice-paper-header"><div><span className="brand-mark">a.</span><h2 id="invoice-preview-title">فاتورة — AZIZ Business OS</h2><p>رقم الفاتورة: {selectedInvoice.invoice_number}</p></div><span className={`invoice-status ${selectedInvoice.status}`}>{statusLabels[selectedInvoice.status]}</span></header>
          <div className="invoice-paper-details"><p><strong>العميل:</strong> {selectedInvoice.clients?.name ?? 'غير محدد'}</p>{selectedInvoice.clients?.email && <p><strong>البريد الإلكتروني:</strong> {selectedInvoice.clients.email}</p>}<p><strong>تاريخ الإصدار:</strong> {selectedInvoice.issue_date}</p>{selectedInvoice.due_date && <p><strong>تاريخ الاستحقاق:</strong> {selectedInvoice.due_date}</p><p><strong>الوصف:</strong> {selectedInvoice.description}</p></div>
          <div className="invoice-paper-total"><strong>الإجمالي المستحق</strong><strong>{money(selectedInvoice.amount)}</strong></div>
          <footer className="invoice-modal-actions"><button className="primary-button" type="button" onClick={() => window.print()}>طباعة الفاتورة</button><button className="invoice-action" type="button" onClick={() => setSelectedInvoice(null)}>إغلاق</button></footer>
        </article>
      </div>}
    </>
  )
}
