import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'

type Task = { id: string; title: string; subject: string; due: string; done: boolean }
type Filter = 'all' | 'pending' | 'done'
const key = 'studyboard.tasks.v1'
function load(): Task[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
    return Array.isArray(data) ? data.filter((t): t is Task => t && typeof t.id === 'string' && typeof t.title === 'string' && typeof t.subject === 'string' && typeof t.due === 'string' && typeof t.done === 'boolean') : []
  } catch { return [] }
}
function App() {
  const [tasks, setTasks] = useState<Task[]>(load)
  const [title, setTitle] = useState('')
  const [subject, setSubject] = useState('')
  const [due, setDue] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [error, setError] = useState('')
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(tasks)); setError('') }
    catch { setError('Changes could not be saved in this browser.') }
  }, [tasks])
  const completed = tasks.filter(t => t.done).length
  const shown = tasks.filter(t => filter === 'all' || (filter === 'done' ? t.done : !t.done)).sort((a,b) => a.due.localeCompare(b.due))
  function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!title.trim() || !subject.trim() || !due) return
    setTasks(old => [...old, { id: crypto.randomUUID(), title: title.trim(), subject: subject.trim(), due, done: false }])
    setTitle(''); setSubject(''); setDue('')
  }
  return <div className="shell">
    <aside><div className="brand">StudyBoard<span> / 01</span></div><nav aria-label="Navigation"><a href="#overview">Overview</a><a href="#assignments">Assignments</a></nav><p>Local-first student workspace</p></aside>
    <main id="overview"><header><p className="eyebrow">YOUR WORKSPACE</p><h1>Study dashboard</h1><p>{new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'})}</p></header>
    <section className="stats" aria-label="Assignment statistics">{[['Total',tasks.length],['Pending',tasks.length-completed],['Completed',completed]].map(([label,value]) => <article className="panel" key={label}><p>{label}</p><strong>{value}</strong></article>)}</section>
    <section className="panel" id="assignments"><h2>Assignments</h2><p>Keep track of deadlines and schoolwork.</p>
    <form onSubmit={add}><label>Assignment<input required maxLength={120} value={title} onChange={e=>setTitle(e.target.value)} placeholder="Essay draft"/></label><label>Subject<input required maxLength={60} value={subject} onChange={e=>setSubject(e.target.value)} placeholder="English"/></label><label>Due date<input required type="date" value={due} onChange={e=>setDue(e.target.value)}/></label><button type="submit">Add assignment</button></form>
    <div className="filters" aria-label="Filter assignments">{(['all','pending','done'] as const).map(f=><button type="button" aria-pressed={filter===f} key={f} onClick={()=>setFilter(f)}>{f==='done'?'Completed':f==='all'?'All':'Pending'}</button>)}</div>
    {error && <p role="alert">{error}</p>}
    {shown.length===0 ? <p className="empty">No assignments here yet.</p> : <ul>{shown.map(t=><li key={t.id}><input type="checkbox" aria-label={'Completion status for '+t.title} checked={t.done} onChange={()=>setTasks(old=>old.map(x=>x.id===t.id?{...x,done:!x.done}:x))}/><div className={t.done?'done':''}><strong>{t.title}</strong><small>{t.subject} · {t.due}</small></div><button className="remove" aria-label={'Delete '+t.title} onClick={()=>setTasks(old=>old.filter(x=>x.id!==t.id))}>Delete</button></li>)}</ul>}
    </section><footer>StudyBoard v0.1 · Data stays in this browser.</footer></main></div>
}
createRoot(document.getElementById('root')!).render(<App />)
