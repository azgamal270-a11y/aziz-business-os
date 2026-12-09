import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export interface Task {
  id: string
  title: string
  priority: 'low' | 'medium' | 'high'
  is_completed: boolean
  due_date: string | null
  client_id: string | null
  created_at: string
}

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchTasks = useCallback(async () => {
    setLoading(true)
    const { data, error: fetchError } = await supabase
      .from('tasks')
      .select('id, title, priority, is_completed, due_date, client_id, created_at')
      .order('is_completed', { ascending: true })
      .order('created_at', { ascending: false })

    if (fetchError) {
      setError(fetchError.message)
    } else {
      setTasks(data ?? [])
      setError(null)
    }
    setLoading(false)
  }, [])

  const addTask = async (title: string, priority: Task['priority'] = 'medium', dueDate?: string) => {
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError) return { error: authError.message }
    if (!user) return { error: 'يجب تسجيل الدخول أولاً' }

    const { data, error: insertError } = await supabase
      .from('tasks')
      .insert({ title, priority, due_date: dueDate || null, user_id: user.id })
      .select('id, title, priority, is_completed, due_date, client_id, created_at')
      .single()

    if (insertError) return { error: insertError.message }
    setTasks((previous) => [data, ...previous])
    return { error: null }
  }

  const toggleTask = async (id: string, currentStatus: boolean) => {
    const { error: updateError } = await supabase
      .from('tasks')
      .update({ is_completed: !currentStatus })
      .eq('id', id)

    if (updateError) {
      setError(updateError.message)
      return
    }
    setTasks((previous) => previous.map((task) => task.id === id ? { ...task, is_completed: !currentStatus } : task))
  }

  const deleteTask = async (id: string) => {
    const { error: deleteError } = await supabase.from('tasks').delete().eq('id', id)
    if (deleteError) {
      setError(deleteError.message)
      return
    }
    setTasks((previous) => previous.filter((task) => task.id !== id))
  }

  useEffect(() => {
    void fetchTasks()
  }, [fetchTasks])

  return { tasks, loading, error, addTask, toggleTask, deleteTask, refetch: fetchTasks }
}
