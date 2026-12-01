import { Calendar, Check, Pencil, RotateCcw, Trash2 } from 'lucide-react'
import type { Task } from '../types'
import { isOverdue, prettyDate, smart, type Label } from '../lib/smart'

const PRI = { High: 'bg-[#FEE4E2] text-[#B42318]', Medium: 'bg-[#FEF0C7] text-[#92400E]', Low: 'bg-[#DCF5E4] text-[#1D6B3A]' } as const
const LAB: Record<Label, string> = { 'Do First': 'bg-primary text-white', 'Due Soon': 'bg-[#FFE8D6] text-[#9A3412]', Important: 'bg-lav text-deep', 'Can Wait': 'bg-[#EFEFF4] text-[#4B4863]' }

export default function TaskCard({ t, grid, onToggle, onEdit, onDelete }: { t: Task; grid: boolean; onToggle: () => void; onEdit: () => void; onDelete: () => void }) {
  const s = smart(t)
  const over = isOverdue(t)
  return (
    <li className={`flex gap-3 rounded-2xl bg-white p-4 shadow-card ${grid ? 'flex-col' : 'items-start'}`}>
      <div className="flex flex-1 items-start gap-3">
        <button aria-label={t.done ? `Restore ${t.title}` : `Complete ${t.title}`} onClick={onToggle}
          className={`mt-0.5 grid h-[22px] w-[22px] flex-none place-items-center rounded-full border-2 p-0 ${t.done ? 'border-primary bg-primary' : 'border-[#C9BDF5] bg-white'}`}>
          {t.done && <Check size={13} strokeWidth={3.5} color="#fff" aria-hidden />}
        </button>
        <div className="min-w-0 flex-1">
          <div className={`text-[15px] font-bold ${t.done ? 'text-mute line-through' : ''}`}>{t.title}</div>
          {t.description && <p className="mb-0 mt-1 text-sm text-mute">{t.description}</p>}
          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className={`rounded-full px-2.5 py-1 ${PRI[t.priority]}`}>{t.priority}</span>
            {!t.done && <span title={s.reasons.join('\n') + `\nScore: ${s.score}`} className={`rounded-full px-2.5 py-1 ${LAB[s.label]}`}>{s.label}</span>}
            <span className="rounded-full bg-lav px-2.5 py-1 text-deep">{t.category}</span>
            {t.due && <span className={`inline-flex items-center gap-1 ${over ? 'text-[#B42318]' : 'text-mute'}`}><Calendar size={13} aria-hidden />{over ? 'Overdue · ' : ''}{prettyDate(t.due)}</span>}
            {t.tags.map(g => <span key={g} className="text-mute">#{g}</span>)}
          </div>
        </div>
      </div>
      <div className="flex flex-none gap-1.5">
        {t.done && <button className="grid h-10 w-10 place-items-center rounded-xl hover:bg-lav" aria-label={`Restore ${t.title}`} onClick={onToggle}><RotateCcw size={17} aria-hidden /></button>}
        <button className="grid h-10 w-10 place-items-center rounded-xl hover:bg-lav" aria-label={`Edit ${t.title}`} onClick={onEdit}><Pencil size={17} aria-hidden /></button>
        <button className="grid h-10 w-10 place-items-center rounded-xl text-[#B42318] hover:bg-[#FEE4E2]" aria-label={`Delete ${t.title}`} onClick={onDelete}><Trash2 size={17} aria-hidden /></button>
      </div>
    </li>
  )
}
