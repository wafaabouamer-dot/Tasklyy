import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CalendarClock, CheckCircle2, FolderKanban, Grid2x2, LayoutDashboard, List, ListTodo, Plus, Search, Settings as Cog, Sun, Target, Timer, Undo2 } from 'lucide-react'
import Logo from './Logo'
import TaskCard from './TaskCard'
import TaskModal, { type Draft } from './TaskModal'
import { useTasks, sample } from '../hooks/useTasks'
import { CATEGORIES, PRIORITIES, type Category, type Priority, type Task } from '../types'
import { addDays, dayDiff, isOverdue, prettyDate, smart, todayStr } from '../lib/smart'

type View = 'overview' | 'tasks' | 'today' | 'upcoming' | 'completed' | 'categories' | 'focus' | 'settings'
const NAV: { id: View; label: string; icon: typeof Sun }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard }, { id: 'tasks', label: 'My Tasks', icon: ListTodo }, { id: 'today', label: 'Today', icon: Sun },
  { id: 'upcoming', label: 'Upcoming', icon: CalendarClock }, { id: 'completed', label: 'Completed', icon: CheckCircle2 }, { id: 'categories', label: 'Categories', icon: FolderKanban },
  { id: 'focus', label: 'Focus Mode', icon: Timer }, { id: 'settings', label: 'Settings', icon: Cog }
]
const SORTS = { smart: 'Smart order', due: 'Due date', priority: 'Priority', newest: 'Newest' } as const
type Sort = keyof typeof SORTS
const rank: Record<Priority, number> = { High: 0, Medium: 1, Low: 2 }

function Stat({ label, value, tone }: { label: string; value: string | number; tone?: string }) {
  return <div className="glass p-5"><div className="text-sm font-semibold text-mute">{label}</div><div className={`mt-1 text-3xl font-extrabold ${tone ?? ''}`}>{value}</div></div>
}

function Focus({ top, onDone }: { top?: Task; onDone: (id: string) => void }) {
  const [left, setLeft] = useState(25 * 60)
  const [run, setRun] = useState(false)
  useEffect(() => { if (!run) return; const i = setInterval(() => setLeft(l => (l <= 1 ? (setRun(false), 0) : l - 1)), 1000); return () => clearInterval(i) }, [run])
  const mm = String(Math.floor(left / 60)).padStart(2, '0'), ss = String(left % 60).padStart(2, '0')
  return (
    <div className="glass mx-auto max-w-md p-8 text-center">
      <div className="text-sm font-semibold text-mute">Focus on</div>
      <div className="mt-1 text-xl font-extrabold">{top ? top.title : 'Nothing pending — enjoy the break'}</div>
      <div className="my-6 text-7xl font-extrabold tabular-nums text-deep" role="timer" aria-live="off">{mm}:{ss}</div>
      <div className="flex justify-center gap-3">
        <button className="btn btn-primary" onClick={() => setRun(r => !r)}>{run ? 'Pause' : left === 0 ? 'Done' : 'Start'}</button>
        <button className="btn btn-ghost" onClick={() => { setRun(false); setLeft(25 * 60) }}>Reset</button>
        {top && <button className="btn btn-ghost" onClick={() => onDone(top.id)}>Mark done</button>}
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { tasks, add, update, toggle, remove, restore, setTasks } = useTasks()
  const [view, setView] = useState<View>('overview')
  const [q, setQ] = useState('')
  const [fp, setFp] = useState<Priority | ''>('')
  const [fc, setFc] = useState<Category | ''>('')
  const [sort, setSort] = useState<Sort>('smart')
  const [grid, setGrid] = useState(false)
  const [modal, setModal] = useState<Task | 'new' | null>(null)
  const [undo, setUndo] = useState<Task | null>(null)
  useEffect(() => { if (!undo) return; const t = setTimeout(() => setUndo(null), 6000); return () => clearTimeout(t) }, [undo])

  const today = todayStr()
  const pending = tasks.filter(t => !t.done)
  const doneToday = tasks.filter(t => t.doneAt === today).length
  const overdue = pending.filter(isOverdue).length
  const pct = tasks.length ? Math.round((tasks.filter(t => t.done).length / tasks.length) * 100) : 0
  const bySmart = (a: Task, b: Task) => smart(b).score - smart(a).score
  const week = useMemo(() => Array.from({ length: 7 }, (_, i) => { const d = addDays(i - 6); return { d, n: tasks.filter(t => t.doneAt === d).length } }), [tasks])
  const max = Math.max(1, ...week.map(w => w.n))

  const list = useMemo(() => {
    let r = tasks.slice()
    if (view === 'today') r = r.filter(t => !t.done && t.due !== null && dayDiff(t.due) <= 0)
    else if (view === 'upcoming') r = r.filter(t => !t.done && t.due !== null && dayDiff(t.due) > 0)
    else if (view === 'completed') r = r.filter(t => t.done)
    if (fp) r = r.filter(t => t.priority === fp)
    if (fc) r = r.filter(t => t.category === fc)
    const s = q.trim().toLowerCase()
    if (s) r = r.filter(t => [t.title, t.description, t.category, ...t.tags].join(' ').toLowerCase().includes(s))
    const due = (t: Task) => t.due ?? '9999-12-31'
    return r.sort((a, b) => (view === 'tasks' && a.done !== b.done ? Number(a.done) - Number(b.done) : 0) ||
      (sort === 'smart' ? bySmart(a, b) : sort === 'due' ? due(a).localeCompare(due(b)) : sort === 'priority' ? rank[a.priority] - rank[b.priority] : b.createdAt.localeCompare(a.createdAt)))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tasks, view, q, fp, fc, sort])

  const del = (t: Task) => { remove(t.id); setUndo(t) }
  const save = (d: Draft) => { if (modal && modal !== 'new') update(modal.id, d); else add(d); setModal(null) }
  const hour = new Date().getHours()
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const dateLabel = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })
  const cards = (items: Task[]) => (
    <ul className={`m-0 list-none gap-3 p-0 ${grid ? 'grid sm:grid-cols-2 xl:grid-cols-3' : 'flex flex-col'}`}>
      {items.map(t => <TaskCard key={t.id} t={t} grid={grid} onToggle={() => toggle(t.id)} onEdit={() => setModal(t)} onDelete={() => del(t)} />)}
    </ul>
  )
  const empty = <div className="glass p-10 text-center text-mute">No tasks here. Add one with the “New task” button.</div>
  const listView = ['tasks', 'today', 'upcoming', 'completed'].includes(view)
  const top = pending.slice().sort(bySmart)

  return (
    <div className="bg-app min-h-screen lg:flex">
      <aside className="hidden w-64 flex-none flex-col gap-1 border-r border-white/70 bg-white/60 p-5 backdrop-blur-lg lg:flex">
        <div className="mb-6 px-2"><Logo /></div>
        {NAV.map(n => (
          <button key={n.id} onClick={() => setView(n.id)} aria-current={view === n.id ? 'page' : undefined}
            className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-left text-[15px] font-semibold ${view === n.id ? 'bg-primary text-white shadow-card' : 'text-ink hover:bg-lav'}`}>
            <n.icon size={19} aria-hidden />{n.label}
          </button>
        ))}
      </aside>
      <main className="min-w-0 flex-1 p-5 sm:p-8">
        <nav aria-label="Sections" className="-mx-1 mb-5 flex gap-2 overflow-x-auto pb-1 lg:hidden">
          {NAV.map(n => <button key={n.id} onClick={() => setView(n.id)} aria-current={view === n.id ? 'page' : undefined} className={`flex-none rounded-full px-4 py-2.5 text-sm font-semibold ${view === n.id ? 'bg-primary text-white' : 'bg-white text-ink'}`}>{n.label}</button>)}
        </nav>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div><h1 className="m-0 text-3xl font-extrabold tracking-tight">{view === 'overview' ? `${greet}!` : NAV.find(n => n.id === view)!.label}</h1><div className="mt-1 text-mute">{dateLabel}</div></div>
          <button className="btn btn-primary" onClick={() => setModal('new')}><Plus size={18} aria-hidden />New task</button>
        </div>

        <motion.div key={view} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="mt-6">
          {view === 'overview' && (
            <div className="grid gap-5">
              <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                <Stat label="Completed today" value={doneToday} /><Stat label="Pending" value={pending.length} />
                <Stat label="Overdue" value={overdue} tone={overdue ? 'text-[#B42318]' : ''} /><Stat label="Overall completion" value={`${pct}%`} />
              </div>
              <div className="grid gap-5 xl:grid-cols-5">
                <section className="glass p-6 xl:col-span-3" aria-label="Weekly productivity">
                  <h2 className="m-0 text-lg font-extrabold">Weekly productivity</h2><p className="mb-0 mt-1 text-sm text-mute">Tasks completed per day</p>
                  <div className="mt-5 flex h-44 items-end gap-3" role="img" aria-label={`Tasks completed in the last 7 days: ${week.map(w => w.n).join(', ')}`}>
                    {week.map(w => (
                      <div key={w.d} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                        <span className="text-xs font-bold">{w.n}</span>
                        <motion.div className="w-full rounded-t-xl bg-gradient-to-t from-deep to-primary" initial={{ height: 0 }} animate={{ height: `${Math.max(6, (w.n / max) * 100)}%` }} style={{ minHeight: 6, opacity: w.n ? 1 : 0.25 }} />
                        <span className="text-xs text-mute">{new Date(w.d + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'short' })}</span>
                      </div>
                    ))}
                  </div>
                </section>
                <section className="glass p-6 xl:col-span-2" aria-label="Upcoming deadlines">
                  <h2 className="m-0 text-lg font-extrabold">Upcoming deadlines</h2>
                  <ul className="m-0 mt-4 flex list-none flex-col gap-3 p-0">
                    {pending.filter(t => t.due && dayDiff(t.due) >= 0).sort((a, b) => a.due!.localeCompare(b.due!)).slice(0, 4).map(t => (
                      <li key={t.id} className="flex items-center justify-between gap-3 text-sm"><span className="font-semibold">{t.title}</span><span className="flex-none text-mute">{dayDiff(t.due!) === 0 ? 'Today' : prettyDate(t.due!)}</span></li>
                    ))}
                    {!pending.some(t => t.due && dayDiff(t.due) >= 0) && <li className="text-sm text-mute">No deadlines coming up.</li>}
                  </ul>
                </section>
              </div>
              <section aria-label="Today's priority tasks">
                <h2 className="mb-3 mt-1 flex items-center gap-2 text-lg font-extrabold"><Target size={20} color="#7545F5" aria-hidden />Today's priorities</h2>
                {top.length ? cards(top.slice(0, 4)) : empty}
              </section>
            </div>
          )}

          {listView && (
            <>
              <div className="mb-5 flex flex-wrap items-center gap-3">
                <div className="relative min-w-[200px] flex-1"><Search size={17} className="absolute left-3.5 top-3.5 text-mute" aria-hidden /><label htmlFor="q" className="sr-only">Search tasks</label><input id="q" className="field !pl-10" placeholder="Search tasks, tags…" value={q} onChange={e => setQ(e.target.value)} /></div>
                <label className="sr-only" htmlFor="fp">Priority</label><select id="fp" className="field !w-auto" value={fp} onChange={e => setFp(e.target.value as Priority | '')}><option value="">All priorities</option>{PRIORITIES.map(p => <option key={p}>{p}</option>)}</select>
                <label className="sr-only" htmlFor="fc">Category</label><select id="fc" className="field !w-auto" value={fc} onChange={e => setFc(e.target.value as Category | '')}><option value="">All categories</option>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select>
                <label className="sr-only" htmlFor="so">Sort</label><select id="so" className="field !w-auto" value={sort} onChange={e => setSort(e.target.value as Sort)}>{Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                <div className="flex rounded-[14px] bg-white p-1 shadow-card" role="group" aria-label="Layout">
                  <button aria-label="List view" aria-pressed={!grid} onClick={() => setGrid(false)} className={`grid h-10 w-10 place-items-center rounded-xl ${!grid ? 'bg-lav text-deep' : ''}`}><List size={18} aria-hidden /></button>
                  <button aria-label="Grid view" aria-pressed={grid} onClick={() => setGrid(true)} className={`grid h-10 w-10 place-items-center rounded-xl ${grid ? 'bg-lav text-deep' : ''}`}><Grid2x2 size={18} aria-hidden /></button>
                </div>
              </div>
              {sort === 'smart' && <p className="mb-4 mt-0 text-sm text-mute">Smart order ranks by priority (High 40, Medium 20) plus due date (overdue 50, today 35, within 2 days 20, within a week 8). Hover a label to see a task's score.</p>}
              {list.length ? cards(list) : empty}
            </>
          )}

          {view === 'categories' && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {CATEGORIES.map(c => {
                const all = tasks.filter(t => t.category === c), open = all.filter(t => !t.done).length
                return <button key={c} className="glass p-6 text-left" onClick={() => { setFc(c); setView('tasks') }}><div className="text-lg font-extrabold">{c}</div><div className="mt-1 text-sm text-mute">{open} open · {all.length - open} done</div></button>
              })}
            </div>
          )}

          {view === 'focus' && <Focus top={top[0]} onDone={toggle} />}

          {view === 'settings' && (
            <div className="glass max-w-xl p-6">
              <h2 className="m-0 text-lg font-extrabold">Your data</h2>
              <p className="mt-1 text-mute">Tasks are stored only in this browser. Clearing site data removes them.</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button className="btn btn-ghost" onClick={() => confirm('Replace all tasks with the sample tasks?') && setTasks(sample())}>Load sample tasks</button>
                <button className="btn btn-ghost !text-[#B42318]" onClick={() => confirm('Delete all tasks? This cannot be undone.') && setTasks([])}>Delete all tasks</button>
              </div>
            </div>
          )}
        </motion.div>
      </main>

      <AnimatePresence>{modal && <TaskModal task={modal === 'new' ? null : modal} onSave={save} onClose={() => setModal(null)} />}</AnimatePresence>
      <AnimatePresence>
        {undo && (
          <motion.div role="status" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-4 rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white shadow-soft">
            Task deleted
            <button className="flex items-center gap-1.5 text-[#CDBBFF] underline" onClick={() => { restore(undo); setUndo(null) }}><Undo2 size={15} aria-hidden />Undo</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
