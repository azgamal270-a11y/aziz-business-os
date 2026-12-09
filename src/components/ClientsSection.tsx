import { useState } from 'react'
import type { FormEvent } from 'react'
import { useClients, type Client } from '../hooks/useClients'
import { ClientProfileModal } from './ClientProfileModal'

const statusLabels: Record<Client['status'], string> = { active: 'نشط', lead: 'محتمل', inactive: 'غير نشط' }

export function ClientsSection() {
  const { clients, loading, error, addClient, updateClient, deleteClient } = useClients()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editEmail, setEditEmail] = useState('')
  const [editPhone, setEditPhone] = useState('')
  const [savingId, setSavingId] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!name.trim()) return
    setSubmitting(true)
    setFormError(null)
    const result = await addClient({ name: name.trim(), email: email.trim() || null, phone: phone.trim() || null, status: 'active' })
    if (result.error) setFormError(result.error.message)
    else { setName(''); setEmail(''); setPhone('') }
    setSubmitting(false)
  }

  const startEdit = (client: Client) => {
    setEditingId(client.id)
    setEditName(client.name)
    setEditEmail(client.email ?? '')
    setEditPhone(client.phone ?? '')
    setFormError(null)
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditName('')
    setEditEmail('')
    setEditPhone('')
  }

  const saveEdit = async (id: string) => {
    if (!editName.trim()) { setFormError('اسم العميل مطلوب.'); return }
    setSavingId(id)
    setFormError(null)
    const result = await updateClient(id, { name: editName.trim(), email: editEmail.trim() || null, phone: editPhone.trim() || null })
    if (result.error) setFormError(result.error.message)
    else {
      if (selectedClient?.id === id && result.data) setSelectedClient(result.data)
      cancelEdit()
    }
    setSavingId(null)
  }

  const changeStatus = async (client: Client, status: Client['status']) => {
    setFormError(null)
    const result = await updateClient(client.id, { status })
    if (result.error) setFormError(result.error.message)
    else if (selectedClient?.id === client.id && result.data) setSelectedClient(result.data)
  }

  const removeClient = async (client: Client) => {
    if (!window.confirm(`هل تريد حذف العميل «${client.name}»؟`)) return
    setFormError(null)
    const result = await deleteClient(client.id)
    if (result.error) setFormError(result.error.message)
    else {
      if (editingId === client.id) cancelEdit()
      if (selectedClient?.id === client.id) setSelectedClient(null)
    }
  }

  return (
    <>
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
          <div className="clients-table-wrap"><table className="clients-table"><thead><tr><th>العميل</th><th>التواصل</th><th>الحالة</th><th>الإجراءات</th></tr></thead><tbody>
            {clients.map((client) => editingId === client.id ? (
              <tr key={client.id} className="client-edit-row">
                <td><input aria-label="اسم العميل المعدل" value={editName} onChange={(event) => setEditName(event.target.value)} required /></td>
                <td className="client-edit-contact"><input aria-label="البريد الإلكتروني المعدل" type="email" placeholder="البريد الإلكتروني" value={editEmail} onChange={(event) => setEditEmail(event.target.value)} /><input aria-label="الهاتف المعدل" type="tel" placeholder="الهاتف" value={editPhone} onChange={(event) => setEditPhone(event.target.value)} /></td>
                <td><span className={`client-status ${client.status}`}>{statusLabels[client.status]}</span></td>
                <td><div className="client-actions"><button className="client-save" type="button" disabled={savingId === client.id} onClick={() => { void saveEdit(client.id) }}>{savingId === client.id ? 'جارٍ الحفظ…' : 'حفظ'}</button><button className="client-cancel" type="button" onClick={cancelEdit}>إلغاء</button></div></td>
              </tr>
            ) : (
              <tr key={client.id}>
                <td className="client-name-cell"><button type="button" className="client-profile-link" onClick={() => setSelectedClient(client)}>{client.name}</button></td>
                <td className="client-contact-cell"><span>{client.email || '—'}</span><small>{client.phone || ''}</small></td>
                <td><select aria-label={`حالة العميل ${client.name}`} value={client.status} onChange={(event) => { void changeStatus(client, event.target.value as Client['status']) }} className={`client-status-select ${client.status}`}><option value="active">نشط</option><option value="lead">محتمل</option><option value="inactive">غير نشط</option></select></td>
                <td><div className="client-actions"><button className="client-edit" type="button" onClick={() => startEdit(client)}>تعديل</button><button className="client-delete" type="button" onClick={() => { void removeClient(client) }}>حذف</button></div></td>
              </tr>
            ))}
          </tbody></table></div>
        )}
      </section>
      <ClientProfileModal client={selectedClient} onClose={() => setSelectedClient(null)} />
    </>
  )
}
