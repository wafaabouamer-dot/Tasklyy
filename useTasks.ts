import { useCallback, useEffect, useState } from 'react'
import type { Task } from '../types'
import { addDays, todayStr } from '../lib/smart'

const KEY = 'taskly.tasks.v1'
const mk = (title: string, priority: Task['priority'], category: Task['category'], due: string | null, tags: string[] = [], done = false, description = ''): Task => ({
  id: crypto.randomUUID(), title, description, priority, category, due, tags, done, doneAt: done ? todayStr() : null, createdAt: new Date().toISOString()
})
export const sample = (): Task[] => [
  mk('Finish Q4 report', 'High', 'Work', todayStr(), ['report'], false, 'Send the final draft to the team.'),
  mk('Team standup at 11:00', 'Medium', 'Work', todayStr(), ['meeting']),
  mk('Buy groceries', 'Low', 'Shopping', addDays(1), ['home']),
  mk('Evening workout', 'Low', 'Health', todayStr(), ['gym']),
  mk('Submit scholarship form', 'High', 'Study', addDays(-1), ['forms']),
  mk('Plan weekend trip', 'Medium', 'Personal', addDays(5)),
  mk('Read chapter 4', 'Medium', 'Study', addDays(3), ['reading']),
  mk('Book dentist', 'Medium', 'Health', null),
  mk('Reply to emails', 'Low', 'Work', todayStr(), [], true),
  mk('Pay electricity bill', 'High', 'Personal', addDays(-2), [], true)
]

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw) as Task[] } catch { /* ignore */ }
    return sample()
  })
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(tasks)) } catch { /* storage full or blocked */ } }, [tasks])
  const add = useCallback((t: Omit<Task, 'id' | 'done' | 'doneAt' | 'createdAt'>) => setTasks(p => [{ ...t, id: crypto.randomUUID(), done: false, doneAt: null, createdAt: new Date().toISOString() }, ...p]), [])
  const update = useCallback((id: string, patch: Partial<Task>) => setTasks(p => p.map(t => (t.id === id ? { ...t, ...patch } : t))), [])
  const toggle = useCallback((id: string) => setTasks(p => p.map(t => (t.id === id ? { ...t, done: !t.done, doneAt: t.done ? null : todayStr() } : t))), [])
  const remove = useCallback((id: string) => setTasks(p => p.filter(t => t.id !== id)), [])
  const restore = useCallback((t: Task) => setTasks(p => [t, ...p]), [])
  return { tasks, add, update, toggle, remove, restore, setTasks }
}
