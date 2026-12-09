import { useState } from 'react'
import { useTasks, type Task } from '../hooks/useTasks'
import { useClients } from '../hooks/useClients'

const priorities: Record<Task['priority'], string> = { low: 'منخفضة', medium: 'متوسطة', high: 'عالية' }

export function TasksSection() {
  const { tasks, loading, error, addTask, toggleTask, deleteTask } = useTasks()
  const { clients } = useClients()
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState<Task['priority']>('medium')
  const [dueDate, setDueDate] = useState('')
  const [clientId, setClientId] = useState('')
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!title.trim()) return
    setSubmitting(true)
    setFormError(null)
    const result = await addTask(title.trim(), priority, dueDate || undefined, clientId || undefined)
    if (result.error) setFormError(result.error)
    else { setTitle(''); setDueDate(''); setClientId(''); setPriority('medium') }
    setSubmitting(false)
  }

  const filteredTasks = tasks.filter((task) => filter === 'all' || (filter === 'pending' ? !task.is_completed : task.is_completed))

  return (
    <section className="panel tasks-section" id="tasks" dir="rtl">
      <div className="panel-heading"><div><p className="eyebrow">خطوة بخطوة</p><h2>المهام اليومية</h2></div><span className="client-total">{tasks.filter((task) => !task.is_completed).length} متبقية</span></div>
      <form className="task-form task-form-extended" onSubmit={handleSubmit}>
        <input aria-label="عنوان المهمة" placeholder="عنوان المهمة..." value={title} onChange={(event) => setTitle(event.target.value)} required />
        <select aria-label="العميل المرتبط بالمهمة" value={clientId} onChange={(event) => setClientId(event.target.value)}><option value="">بدون عميل</option>{clients.map((client) => <option key={client.id} value={client.id}>{client.name}</option>)}</select>
        <select aria-label="أولوية المهمة" value={priority} onChange={(event) => setPriority(event.target.value as Task['priority'])}><option value="low">أولوية منخفضة</option><option value="medium">أولوية متوسطة</option><option value="high">أولوية عالية</option></select>
        <input aria-label="تاريخ الاستحقاق" type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
        <button className="primary-button" type="submit" disabled={submitting}>{submitting ? 'جارٍ الإضافة…' : '＋ إضافة مهمة'}</button>
      </form>
      {(error || formError) && <p className="client-error" role="alert">{formError || error}</p>}
      <div className="task-filters">{(['all', 'pending', 'completed'] as const).map((status) => <button key={status} type="button" aria-pressed={filter === status} className={filter === status ? 'selected' : ''} onClick={() => setFilter(status)}>{status === 'all' ? 'الكل' : status === 'pending' ? 'قيد التنفيذ' : 'مكتملة'}</button>)}</div>
      {loading ? <p className="client-empty">جارٍ تحميل المهام…</p> : filteredTasks.length === 0 ? <p className="client-empty">لا توجد مهام في هذا القسم.</p> : (
        <ul className="task-list">{filteredTasks.map((task) => {
          const clientName = clients.find((client) => client.id === task.client_id)?.name
          return <li className="task-row" key={task.id}>
            <label className="task-label"><input type="checkbox" checked={task.is_completed} onChange={() => { void toggleTask(task.id, task.is_completed) }} /><span className={task.is_completed ? 'task-title completed' : 'task-title'}>{task.title}<small className="task-details">{clientName && <span>العميل: {clientName}</span>}{task.due_date && <time>الاستحقاق: {task.due_date}</time>}</small></span></label>
            <div className="task-row-actions"><span className={`priority-badge ${task.priority}`}>{priorities[task.priority]}</span><button className="delete-task" type="button" aria-label={`حذف ${task.title}`} onClick={() => { void deleteTask(task.id) }}>حذف</button></div>
          </li>
        })}</ul>
      )}
    </section>
  )
}
