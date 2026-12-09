import { useState } from 'react'
import { useTasks, type Task } from '../hooks/useTasks'

const priorities: Record<Task['priority'], string> = {
  low: 'منخفضة',
  medium: 'متوسطة',
  high: 'عالية',
}

export function TasksSection() {
  const { tasks, loading, error, addTask, toggleTask, deleteTask } = useTasks()
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState<Task['priority']>('medium')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!title.trim()) return
    setSubmitting(true)
    setFormError(null)
    const result = await addTask(title.trim(), priority)
    if (result.error) setFormError(result.error)
    else setTitle('')
    setSubmitting(false)
  }

  return (
    <section className="panel tasks-section" id="tasks" dir="rtl">
      <div className="panel-heading"><div><p className="eyebrow">خطوة بخطوة</p><h2>المهام اليومية</h2></div><span className="client-total">{tasks.filter((task) => !task.is_completed).length} متبقية</span></div>
      <form className="task-form" onSubmit={handleSubmit}>
        <input aria-label="عنوان المهمة" placeholder="أضف مهمة جديدة..." value={title} onChange={(event) => setTitle(event.target.value)} required />
        <select aria-label="أولوية المهمة" value={priority} onChange={(event) => setPriority(event.target.value as Task['priority'])}>
          <option value="low">أولوية منخفضة</option><option value="medium">أولوية متوسطة</option><option value="high">أولوية عالية</option>
        </select>
        <button className="primary-button" type="submit" disabled={submitting}>{submitting ? 'جارٍ الإضافة…' : '＋ إضافة مهمة'}</button>
      </form>
      {(error || formError) && <p className="client-error" role="alert">{formError || error}</p>}
      {loading ? <p className="client-empty">جارٍ تحميل المهام…</p> : tasks.length === 0 ? <p className="client-empty">لا توجد مهام حالياً. أضف مهمتك الأولى للبدء.</p> : (
        <ul className="task-list">
          {tasks.map((task) => <li className="task-row" key={task.id}>
            <label className="task-label"><input type="checkbox" checked={task.is_completed} onChange={() => { void toggleTask(task.id, task.is_completed) }} /><span className={task.is_completed ? 'task-title completed' : 'task-title'}>{task.title}</span></label>
            <div className="task-row-actions"><span className={`priority-badge ${task.priority}`}>{priorities[task.priority]}</span><button className="delete-task" type="button" aria-label={`حذف ${task.title}`} onClick={() => { void deleteTask(task.id) }}>حذف</button></div>
          </li>)}
        </ul>
      )}
    </section>
  )
}
