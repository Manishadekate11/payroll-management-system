 import { useState } from 'react'
 import { api, setAuth, run } from './api'
 import * as A from './Admin'
 import * as E from './Portal'
 import { AdminLeaves, MyLeaves } from './Leaves'
 import { Team, AdminNews, MyNews, MyBadge } from './Extras'
 import { AdminHome, TopBar, Site, usePage } from './More'
 import * as V from './Views'

 export default function App() {
   const [role, setRole] = useState(null), [page, setPage] = usePage('page', 0)
   const [u, setU] = useState(''), [p, setP] = useState('')
   const login = e => {
     e.preventDefault(); setAuth(u, p)
     const admin = u === 'admin'
     run(api(admin ? '/dashboard' : '/me').then(() => setRole(admin ? 'admin' : 'employee')), '')
   }
   if (!role) return <Site>
     <form onSubmit={login} className="box mx-auto mt-8 flex w-full max-w-sm flex-col gap-3 !p-8 shadow-xl">
       <p className="text-center text-4xl text-blue-600" aria-hidden="true">⇥</p>
       <h1 className="text-center text-3xl font-bold">Welcome back!</h1>
       <p className="mb-2 text-center text-slate-500">Please sign in to your account.</p>
       <label className="flex flex-col gap-1">Username<input required value={u} onChange={e => setU(e.target.value.trim())} /></label>
       <label className="flex flex-col gap-1">Password<input type="password" required value={p} onChange={e => setP(e.target.value)} /></label>
       <button className="btn mt-2">Sign in</button>
     </form>
   </Site>
   const pages = role === 'admin'
     ? [['Dashboard', AdminHome, '📊'], ['Employees', V.Employees, '👥'], ['Mark attendance', V.Attendance, '🗓️', 'Attendance'], ['View attendance', V.Report, '📋', 'Attendance'], ['View slips', V.ViewSlips, '📄', 'Payroll'], ['Generate slip', V.Generate, '💰', 'Payroll'], ['Salary prediction', V.Prediction, '📈', 'Payroll'], ['Leave requests', AdminLeaves, '🌴'], ['Team photos', Team, '📷'], ['Announcements', AdminNews, '📢']]
     : [['Dashboard', E.Home, '📊'], ['Profile', E.Profile, '👤'], ['My attendance', V.Calendar, '🗓️'], ['My salary slips', E.MySlips, '📄'], ['Weekly earnings', V.Weekly, '💵'], ['Salary prediction', V.MyPrediction, '📈'], ['My leaves', MyLeaves, '🌴'], ['Announcements', MyNews, '📢']]
   const [title, Page] = pages[page]
   const item = i => <button key={pages[i][0]} className={'nav' + (i === page ? ' on' : '')} onClick={() => setPage(i)}>
     <span aria-hidden="true">{pages[i][2]}</span>{pages[i][0]}</button>
   return <div className="min-h-screen md:flex">
     <nav className={(role === 'admin' ? 'side' : 'side dark') + ' flex flex-wrap gap-1 p-3 md:w-60 md:flex-col print:hidden'}>
       <p className="w-full px-4 py-3 text-2xl font-bold text-white">PayrollPro</p>
       {role === 'employee' && <MyBadge />}
       {pages.map(([, , , group], i) => {
         if (!group) return item(i)
         if (pages[i - 1]?.[3] === group) return null
         return <details key={group} open={pages[page][3] === group || undefined}>
           <summary className="nav">📁 {group} ▾</summary>
           <div className="ml-4 flex flex-col">{pages.map((p, j) => p[3] === group && item(j))}</div>
         </details>
       })}
       <button className="nav md:mt-auto" onClick={() => location.reload()}>Logout</button>
     </nav>
     <main className="min-w-0 flex-1 p-4 md:p-8">
       <TopBar title={title} admin={role === 'admin'} />
       <Page />
     </main>
   </div>
 }
