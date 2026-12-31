 import { useEffect, useState } from 'react'
 import { useLoad, money } from './api'
 import { Dashboard } from './Admin'

 export function AdminHome() {
   const [d] = useLoad('/dashboard/lists')
   return <>
     <Dashboard />
     <div className="mt-6 grid gap-4 lg:grid-cols-2">
       <section className="box"><h2 className="mb-2 text-lg font-bold">Recent salary slips</h2>
         {d?.recentSlips.length === 0 && <p>No slips yet.</p>}
         {d?.recentSlips.map(s => <p key={s.id} className="flex justify-between border-b border-slate-100 py-2">
           <span>{s.employee.name} (to {s.endDate})</span><b>{money(s.netSalary)}</b></p>)}
       </section>
       <section className="box"><h2 className="mb-2 text-lg font-bold">On leave today</h2>
         {d?.onLeave.length === 0 && <p>Nobody is on leave today.</p>}
         {d?.onLeave.map(e => <p key={e.id} className="border-b border-slate-100 py-2">{e.name}, {e.department}</p>)}
       </section>
     </div>
   </>
 }

 function Search() {
   const [list] = useLoad('/employees'), [q, setQ] = useState('')
   const word = q.trim().toLowerCase()
   const found = word ? list?.filter(e => [e.name, e.code, e.department, e.designation].join(' ').toLowerCase().includes(word)) : null
   return <div className="relative">
     <input aria-label="Search employees" placeholder="Search employees" value={q} onChange={e => setQ(e.target.value)} />
     {found && <div className="box absolute right-0 z-20 mt-1 w-72">
       {found.length === 0 && <p>No match.</p>}
       {found.map(e => <p key={e.id} className="border-b border-slate-100 py-2"><b>{e.name}</b> ({e.code})<br />{e.designation}, {money(e.basicPay)}</p>)}
     </div>}
   </div>
 }

 function Bell({ admin }) {
   const [leaves, reload] = useLoad(admin ? '/leaves' : '/me/leaves')
   const [news] = useLoad(admin ? '/announcements' : '/me/announcements')
   const [open, setOpen] = useState(false)
   const items = [
     ...(leaves || []).filter(l => admin ? l.status === 'PENDING' : l.status !== 'PENDING')
       .map(l => admin ? `${l.employee.name} asked for leave from ${l.startDate}` : `Leave from ${l.startDate} was ${l.status.toLowerCase()}`),
     ...(admin ? [] : (news || []).slice(0, 3).map(n => 'Announcement: ' + n.title))
   ]
   return <div className="relative">
     <button className="btn" aria-label="Notifications" onClick={() => { setOpen(!open); reload() }}>🔔 {items.length}</button>
     {open && <div className="box absolute right-0 z-20 mt-1 w-72">
       {items.length === 0 && <p>Nothing new.</p>}
       {items.map((text, i) => <p key={i} className="border-b border-slate-100 py-2">{text}</p>)}
     </div>}
   </div>
 }

 export const TopBar = ({ title, admin }) => <header className={`-mx-4 -mt-4 mb-6 flex flex-wrap items-center gap-3 px-4 py-3 md:-mx-8 md:-mt-8 md:px-8 print:hidden ${admin ? 'bg-slate-900 text-white' : 'bg-white'}`}>
   <h1 className="mr-auto text-2xl font-bold">{title}</h1>
   {admin && <Search />}
   <Bell admin={admin} />
 </header>

 const features = [['👥', 'Easy employee management', 'Keep every employee record organised in one place.'],
   ['🗓️', 'Attendance tracking', 'Mark and review attendance for any date.'],
   ['📄', 'Quick salary slips', 'Generate clear salary slips in a few clicks.']]

 const Heading = ({ title, sub }) => <><h1 className="text-center text-3xl font-bold">{title}</h1><p className="mt-3 mb-6 text-center text-lg text-slate-500">{sub}</p></>

 function Chart() {
   return <svg viewBox="0 0 400 270" role="img" aria-label="Laptop showing a payroll chart" className="w-full rounded-xl bg-emerald-50 shadow-xl transition hover:scale-105">
     <rect x="40" y="35" width="320" height="200" rx="12" fill="#0f172a" />
     {[60, 110, 150, 120, 90, 70, 52, 40, 30].map((h, i) => <rect key={i} x={60 + i * 32} y={210 - h} width="22" height={h} rx="3" fill="#22d3ee" />)}
     <polyline points="60,150 100,120 150,135 200,95 260,105 340,65" fill="none" stroke="#f472b6" strokeWidth="3" />
     <rect x="20" y="235" width="360" height="12" rx="6" fill="#64748b" />
   </svg>
 }

 export function Site({ children }) {
   const [page, setPage] = usePage('site', 'Home')
   const card = 'mx-auto w-full rounded-2xl bg-white p-8 shadow-lg '
   return <div className="flex min-h-screen flex-col bg-slate-100">
     <nav className="flex flex-wrap items-center gap-1 bg-blue-600 px-6 py-3 text-white shadow">
       <b className="mr-auto text-2xl">PayrollPro</b>
       {['Home', 'About us', 'Contact us', 'Login'].map(p => <button key={p} onClick={() => setPage(p)}
         className={'cursor-pointer rounded-lg px-4 py-2 hover:bg-white/20 ' + (p === page ? 'bg-white/20 font-semibold' : '')}>{p}</button>)}
     </nav>
     <main className="flex-1 p-4 md:p-10">
       {page === 'Home' && <div className={card + 'grid max-w-6xl items-center gap-10 md:grid-cols-2'}>
         <div>
           <h1 className="bg-gradient-to-r from-blue-600 to-blue-950 bg-clip-text text-5xl leading-tight font-extrabold text-transparent">Payroll management, made simple.</h1>
           <p className="my-5 text-lg text-slate-600">PayrollPro manages employees, attendance and salaries in one place.</p>
           {features.map(([icon, title, text]) => <div key={title} className="flex gap-4 rounded-xl p-3 transition hover:translate-x-2 hover:bg-blue-50">
             <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-blue-100 text-xl" aria-hidden="true">{icon}</span>
             <div><h2 className="font-bold">{title}</h2><p className="text-slate-500">{text}</p></div></div>)}
           <button className="btn mt-5 w-full !py-3 text-lg" onClick={() => setPage('Login')}>Get started now →</button>
         </div>
         <Chart />
       </div>}
       {page === 'About us' && <div className={card + 'max-w-3xl space-y-4'}>
         <Heading title="About PayrollPro" sub="Simple payroll for small teams." />
         <p>PayrollPro is a learning project that brings employee records, attendance, leave and salary slips together.</p>
         <p>Admins manage the team and generate slips. Employees can check attendance, apply for leave and download their slips.</p>
         <p>It is built with Java, Spring Boot, MySQL, React and Tailwind CSS.</p>
       </div>}
       {page === 'Contact us' && <div className={card + 'max-w-3xl'}>
         <Heading title="Get in touch" sub="Questions or feedback? Reach out to us." />
         <div className="grid gap-6 sm:grid-cols-2">
           <div><h2 className="mb-2 text-xl font-bold">Contact information</h2><p><b>Address:</b> Demo address, Pune</p><p><b>Phone:</b> 00000 00000</p><p><b>Email:</b> support@example.com</p></div>
           <div><h2 className="mb-2 text-xl font-bold">Business hours</h2><p><b>Monday to Friday:</b> 9 AM to 5 PM</p><p><b>Saturday and Sunday:</b> Closed</p></div>
         </div>
       </div>}
       {page === 'Login' && children}
     </main>
     <footer className="p-4 text-center text-sm text-slate-500">© 2026 PayrollPro. Demo project.</footer>
   </div>
 }

 export function usePage(key, initial) {
   const [page, setPage] = useState(initial)
   useEffect(() => {
     const back = e => setPage(e.state?.[key] ?? initial)
     addEventListener('popstate', back)
     return () => removeEventListener('popstate', back)
   }, [])
   const go = next => {
     if (next !== page) history.pushState({ ...history.state, [key]: next }, '')
     setPage(next)
   }
   return [page, go]
 }
