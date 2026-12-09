import { useState } from 'react'
import { useClients } from '../hooks/useClients'

const statusLabels = { active: 'نشط', lead: 'عميل محتمل', inactive: 'غير نشط' }

export function ClientsSection() {
  const { clients, loading, error, addClient } = useClients()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!name.trim()) return

    setSubmitting(true)
    setFormError(null)
    const result = await addClient({ name: name.trim(), email: email.trim() || null, phone: phone.trim() || null, status: 'active' })
    if (result.error) {
      setFormError(result.error)
    } else {
      setName('')
      setEmail('')
      setPhone('')
    }
    setSubmitting(false)
  }

  return (
    <section className="panel clients-panel" id="clients" dir="rtl">
      <div className="panel-heading"><div><p className="eyebrow">علاقاتك التجارية</p><h2>إدارة العملاء</h2></div><span className="client-total">{clients.length} عميل</span></div>
      <form onSubmit={handleSubmit} className="client-form">
        <input aria-label="اسم العميل" placeholder="اسم العميل أو الشركة *" value={name} onChange={(event) => setName(event.target.value)} required />
        <input aria-label="البريد الإلكتروني" type="email" placeholder="البريد الإلكتروني (اختياري)" value={email} onChange={(event) => setEmail(event.target.value)} />
        <input aria-label="رقم الهاتف" type="tel" placeholder="رقم الهاتف (اختياري)" value={phone} onChange={(event) => setPhone(event.target.value)} />
        <button className="primary-button" type="submit" disabled={submitting}>{submitting ? 'جارٍ الإضافة…' : '＋ إضافة عميل'}</button>
      </form>
      {(error || formError) && <p className="client-error" role="alert">{formError || error}</p>}
      {loading ? <p className="client-empty">جارٍ تحميل العملاء…</p> : clients.length === 0 ? <p className="client-empty">لا يوجد عملاء بعد. أضف أول عميل للبدء.</p> : (
        <div className="clients-table-wrap"><table className="clients-table"><thead><tr><th>الاسم</th><th>البريد الإلكتروني</th><th>الهاتف</th><th>الحالة</th></tr></thead><tbody>
          {clients.map((client) => <tr key={client.id}><td>{client.name}</td><td>{client.email || '—'}</td><td>{client.phone || '—'}</td><td><span className={`client-status ${client.status}`}>{statusLabels[client.status]}</span></td></tr>)}
        </tbody></table></div>
      )}
    </section>
  )
}
