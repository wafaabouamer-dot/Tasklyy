import { useState } from 'react'
import { motion } from 'framer-motion'
import { X } from 'lucide-react'
import { CATEGORIES, PRIORITIES, type Task } from '../types'

export type Draft = Omit<Task, 'id' | 'done' | 'doneAt' | 'createdAt'>
export default function TaskModal({ task, onSave, onClose }: { task: Task | null; onSave: (d: Draft) => void; onClose: () => void }) {
  const [d, setD] = useState<Draft>({ title: task?.title ?? '', description: task?.description ?? '', priority: task?.priority ?? 'Medium', category: task?.category ?? 'Work', due: task?.due ?? null, tags: task?.tags ?? [] })
  const [tags, setTags] = useState(d.tags.join(', '))
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!d.title.trim()) return
    onSave({ ...d, title: d.title.trim(), tags: tags.split(',').map(t => t.trim()).filter(Boolean) })
  }
  return (
    <motion.div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <motion.form role="dialog" aria-modal="true" aria-label={task ? 'Edit task' : 'New task'} onSubmit={submit} onKeyDown={e => e.key === 'Escape' && onClose()}
        className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-soft" initial={{ y: 20, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 10, opacity: 0 }}>
        <div className="mb-4 flex items-center justify-between"><h2 className="m-0 text-xl font-extrabold">{task ? 'Edit task' : 'New task'}</h2>
          <button type="button" className="grid h-10 w-10 place-items-center rounded-xl bg-lav" aria-label="Close" onClick={onClose}><X size={18} aria-hidden /></button></div>
        <div className="grid gap-3.5">
          <label className="grid gap-1.5 text-sm font-semibold">Title<input autoFocus required className="field" value={d.title} onChange={e => setD({ ...d, title: e.target.value })} placeholder="What needs doing?" /></label>
          <label className="grid gap-1.5 text-sm font-semibold">Description<textarea className="field !min-h-[80px] py-3" value={d.description} onChange={e => setD({ ...d, description: e.target.value })} /></label>
          <div className="grid grid-cols-2 gap-3.5">
            <label className="grid gap-1.5 text-sm font-semibold">Priority<select className="field" value={d.priority} onChange={e => setD({ ...d, priority: e.target.value as Task['priority'] })}>{PRIORITIES.map(p => <option key={p}>{p}</option>)}</select></label>
            <label className="grid gap-1.5 text-sm font-semibold">Category<select className="field" value={d.category} onChange={e => setD({ ...d, category: e.target.value as Task['category'] })}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></label>
            <label className="grid gap-1.5 text-sm font-semibold">Due date<input type="date" className="field" value={d.due ?? ''} onChange={e => setD({ ...d, due: e.target.value || null })} /></label>
            <label className="grid gap-1.5 text-sm font-semibold">Tags<input className="field" value={tags} onChange={e => setTags(e.target.value)} placeholder="home, urgent" /></label>
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-3"><button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn btn-primary">{task ? 'Save changes' : 'Add task'}</button></div>
      </motion.form>
    </motion.div>
  )
}
