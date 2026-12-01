import { useState } from 'react'
import { motion } from 'framer-motion'
import { Bell, Check, Plus, Sparkles, BellRing, Timer, ListChecks, ShieldCheck } from 'lucide-react'
import Logo from './Logo'

const PRI = { High: 'bg-[#FEE4E2] text-[#B42318]', Medium: 'bg-[#FEF0C7] text-[#92400E]', Low: 'bg-[#DCF5E4] text-[#1D6B3A]' } as const
type Row = { t: string; p: keyof typeof PRI; done: boolean }

function Preview() {
  const [rows, setRows] = useState<Row[]>([
    { t: 'Finish Q4 report', p: 'High', done: true }, { t: 'Team standup at 11:00', p: 'Medium', done: true },
    { t: 'Buy groceries', p: 'Low', done: true }, { t: 'Evening workout', p: 'Low', done: false }, { t: 'Plan weekend trip', p: 'Medium', done: false }
  ])
  const [text, setText] = useState('')
  const done = rows.filter(r => r.done).length
  const pct = Math.round((done / rows.length) * 100)
  const C = 2 * Math.PI * 32
  const date = new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
  const add = () => { const t = text.trim(); if (!t) return; setRows(r => [...r, { t, p: 'Medium', done: false }]); setText('') }
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="relative">
      <div className="glass p-6">
        <div className="flex items-center justify-between">
          <div><div className="text-xl font-extrabold">Today's Tasks</div><div className="mt-1 text-sm text-mute">{date} • Today</div></div>
          <div className="relative h-[76px] w-[76px]">
            <svg width="76" height="76" viewBox="0 0 76 76" role="img" aria-label={`${pct} percent complete`}>
              <circle cx="38" cy="38" r="32" fill="none" stroke="#EEE8FF" strokeWidth="8" />
              <circle cx="38" cy="38" r="32" fill="none" stroke="#7545F5" strokeWidth="8" strokeLinecap="round" strokeDasharray={`${(C * pct) / 100} ${C}`} transform="rotate(-90 38 38)" style={{ transition: 'stroke-dasharray .4s' }} />
            </svg>
            <div className="absolute inset-0 grid place-items-center text-[17px] font-extrabold">{pct}%</div>
          </div>
        </div>
        <div className="my-3 text-sm text-mute">{done} of {rows.length} tasks completed</div>
        <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
          {rows.map((r, i) => (
            <li key={i} className="flex items-center gap-3 rounded-2xl bg-white px-3.5 py-3 shadow-card">
              <button aria-label={`${r.done ? 'Uncheck' : 'Check'} ${r.t}`} onClick={() => setRows(x => x.map((y, j) => (j === i ? { ...y, done: !y.done } : y)))}
                className={`grid h-[22px] w-[22px] flex-none place-items-center rounded-full border-2 p-0 ${r.done ? 'border-primary bg-primary' : 'border-[#C9BDF5] bg-white'}`}>
                {r.done && <Check size={13} strokeWidth={3.5} color="#fff" aria-hidden />}
              </button>
              <span className={`flex-1 text-[15px] font-semibold ${r.done ? 'text-mute line-through' : ''}`}>{r.t}</span>
              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${PRI[r.p]}`}>{r.p}</span>
            </li>
          ))}
        </ul>
        <form className="mt-4 flex gap-2.5" onSubmit={e => { e.preventDefault(); add() }}>
          <label htmlFor="demo-add" className="sr-only">Add a task</label>
          <input id="demo-add" className="field" placeholder="Add a new task…" value={text} onChange={e => setText(e.target.value)} />
          <button className="btn btn-primary w-[46px] flex-none !px-0" aria-label="Add task"><Plus size={20} aria-hidden /></button>
        </form>
      </div>
      <div className="glass absolute -left-9 -top-6 hidden items-center gap-2.5 !rounded-[18px] px-4 py-3 md:flex"><Bell size={18} color="#7545F5" aria-hidden /><span className="text-[13px] font-semibold">Report due in 2 hours</span></div>
      <div className="glass absolute -bottom-7 -right-4 hidden items-center gap-2.5 !rounded-[18px] px-4 py-3 md:flex"><span className="grid h-[26px] w-[26px] place-items-center rounded-lg bg-primary"><Check size={15} strokeWidth={3.2} color="#fff" aria-hidden /></span><span className="text-[13px] font-semibold">Do First: Finish Q4 report</span></div>
    </motion.div>
  )
}

const FEATURES = [
  { i: Sparkles, t: 'Smart prioritization', d: 'Tasks are ranked by priority and due date with simple rules you can read. Hover a label to see the score.' },
  { i: BellRing, t: 'Overdue at a glance', d: 'Overdue and due-soon tasks rise to the top, so nothing slips past you.' },
  { i: Timer, t: 'Focus mode', d: 'Pick your top task and work on it in a 25-minute timer.' },
  { i: ListChecks, t: 'Your way to view', d: 'Search, filter, sort, and switch between list and grid.' },
  { i: ShieldCheck, t: 'Private by default', d: 'Everything is saved in your browser. No account, no server.' }
]

export default function Landing() {
  const go = () => { location.hash = '#/app' }
  return (
    <div className="bg-app min-h-screen overflow-x-hidden">
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-6">
        <Logo />
        <nav aria-label="Main" className="flex items-center gap-5 text-[15px] font-semibold sm:gap-8">
          <a href="#/" className="text-primary no-underline">Home</a>
          <a href="#features" className="text-ink no-underline hover:text-primary">Features</a>
          <a href="#pricing" className="text-ink no-underline hover:text-primary">Pricing</a>
          <a href="#/app" className="hidden text-ink no-underline hover:text-primary sm:inline">Log in</a>
          <button className="btn btn-primary !min-h-[44px]" onClick={go}>Get Started</button>
        </nav>
      </header>
      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-14 px-6 pb-24 pt-12 lg:grid-cols-2">
          <div>
            <h1 className="m-0 text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">Organize your day, <span className="text-primary">smartly</span></h1>
            <p className="mt-5 max-w-[480px] text-lg leading-relaxed text-mute">AI-powered to-do list that sorts your priorities by need, helping you focus on what matters most and stay on track effortlessly.</p>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <button className="btn btn-primary" onClick={go}>Get Started</button>
              <button className="btn btn-ghost" onClick={go}>View Demo</button>
            </div>
            <ul className="mt-10 flex list-none flex-wrap gap-3 p-0">
              {['AI Prioritization', 'Smart Reminders', 'Focus Mode'].map(b => <li key={b} className="rounded-full bg-lav px-4 py-2.5 text-sm font-semibold text-deep">{b}</li>)}
            </ul>
          </div>
          <Preview />
        </section>
        <section id="features" className="mx-auto max-w-6xl scroll-mt-6 px-6 pb-24">
          <h2 className="m-0 text-3xl font-extrabold tracking-tight">Everything you need to stay on track</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(f => (
              <div key={f.t} className="glass p-6">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-lav"><f.i size={22} color="#5B2ED6" aria-hidden /></span>
                <h3 className="mb-1.5 mt-4 text-lg font-bold">{f.t}</h3>
                <p className="m-0 text-[15px] leading-relaxed text-mute">{f.d}</p>
              </div>
            ))}
          </div>
        </section>
        <section id="pricing" className="mx-auto max-w-6xl scroll-mt-6 px-6 pb-24">
          <div className="glass flex flex-col items-start justify-between gap-6 p-8 sm:flex-row sm:items-center">
            <div><h2 className="m-0 text-3xl font-extrabold tracking-tight">Free, and it stays that way</h2><p className="mb-0 mt-2 max-w-xl text-mute">Taskly runs in your browser and stores tasks on your device. No sign-up, no subscription.</p></div>
            <button className="btn btn-primary flex-none" onClick={go}>Open Taskly</button>
          </div>
        </section>
      </main>
    </div>
  )
}
