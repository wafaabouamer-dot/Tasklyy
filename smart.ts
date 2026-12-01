import type { Task } from '../types'
const fmt = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const todayStr = () => fmt(new Date())
export const addDays = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return fmt(d) }
export const dayDiff = (due: string) => Math.round((new Date(due + 'T00:00:00').getTime() - new Date(todayStr() + 'T00:00:00').getTime()) / 864e5)
export const prettyDate = (s: string) => new Date(s + 'T00:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' })

export type Label = 'Do First' | 'Due Soon' | 'Important' | 'Can Wait'
/** Transparent, rule-based scoring. No AI model is involved: every point is listed in `reasons`. */
export function smart(t: Task) {
  const reasons: string[] = []
  const p = { High: 40, Medium: 20, Low: 0 }[t.priority]
  let score = p
  reasons.push(`${t.priority} priority: +${p}`)
  let d: number | null = null
  if (t.due) {
    d = dayDiff(t.due)
    const u = d < 0 ? 50 : d === 0 ? 35 : d <= 2 ? 20 : d <= 7 ? 8 : 0
    score += u
    reasons.push(d < 0 ? `Overdue by ${-d} day(s): +${u}` : d === 0 ? `Due today: +${u}` : `Due in ${d} day(s): +${u}`)
  } else reasons.push('No due date: +0')
  const label: Label = (d !== null && d < 0) || score >= 70 ? 'Do First' : d !== null && d <= 2 ? 'Due Soon' : score >= 40 ? 'Important' : 'Can Wait'
  return { score, label, reasons }
}
export const isOverdue = (t: Task) => !t.done && !!t.due && dayDiff(t.due) < 0
