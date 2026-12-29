import { useEffect, useState } from 'react'
import { api, useLoad, run, today, money } from './api'
import { Avatar } from './Extras'
import { Slips } from './shared'

const statuses = { PRESENT: '✅ Present', ABSENT: '❌ Absent', LEAVE: '🟡 Leave', HALF_DAY: '⏳ Half-day' }
const Table = ({ heads, children }) => <table className="box w-full"><tbody><tr>{heads.map(h => <th key={h} className="bg-blue-500 text-white">{h}</th>)}</tr>{children}</tbody></table>
const Person = ({ e }) => <span className="mini flex items-center gap-3"><Avatar path={`/employees/${e.id}/photo`} name={e.name} />{e.name}</span>

export function Employees() {
  const blank = { code: '', name: '', department: '', designation: '', basicPay: '', password: '' }
  const labels = { code: 'Employee ID', name: 'Name', department: 'Department', designation: 'Designation', basicPay: 'Basic pay', password: 'Password' }
  const [list, reload] = useLoad('/employees'), [f, setF] = useState(null), [del, setDel] = useState(null)
  const save = x => { x.preventDefault(); run(api('/employees' + (f.id ? '/' + f.id : ''), f.id ? 'PUT' : 'POST', f).then(() => { setF(null); reload() }), 'Employee saved') }
  return <div className="space-y-4">
    <button className="btn ml-auto block" onClick={() => setF(f ? null : blank)}>{f ? 'Close' : '+ Add new employee'}</button>
    {f && <form onSubmit={save} className="box grid gap-3 sm:grid-cols-3">
      {Object.keys(blank).map(k => <input key={k} placeholder={labels[k]} type={k === 'password' ? 'password' : k === 'basicPay' ? 'number' : 'text'}
        required={['code', 'name', 'basicPay'].includes(k) || (k === 'password' && !f.id)} value={f[k] ?? ''} onChange={x => setF({ ...f, [k]: x.target.value })} />)}
      <button className="btn">{f.id ? 'Update' : 'Add'}</button>
    </form>}
    <Table heads={['Employee name', 'Employee ID', 'Basic pay', 'Designation', 'Actions']}>{list?.map(e => <tr key={e.id}>
      <td><Person e={e} /></td><td>{e.code}</td><td>{money(e.basicPay)}</td><td>{e.designation}</td>
      <td className="space-x-3"><button aria-label={'Edit ' + e.name} onClick={() => setF({ ...e, password: '' })}>✏️</button><button aria-label={'Delete ' + e.name} onClick={() => setDel(e)}>🗑️</button></td>
    </tr>)}</Table>
    {del && <div className="fixed inset-0 z-30 grid place-items-center bg-black/40 p-4">
      <div role="dialog" className="box max-w-md border-l-4 border-rose-600 text-center">
        <p className="text-5xl">⚠️</p><h2 className="text-xl font-bold">Are you sure?</h2>
        <p className="my-3">You are about to delete <b>{del.name}</b>. Salary history is kept.</p>
        <button className="pill mr-3 bg-slate-200" onClick={() => setDel(null)}>Cancel</button>
        <button className="pill bg-rose-700 text-white" onClick={() => run(api('/employees/' + del.id, 'DELETE').then(() => { setDel(null); reload() }), del.name + ' deleted')}>Delete</button>
      </div></div>}
  </div>
}

export function Attendance({ report }) {
  const [date, setDate] = useState(today()), [draft, setDraft] = useState({})
  const [list] = useLoad('/employees'), [marks, reload] = useLoad('/attendance?date=' + date)
  const save = () => run(Promise.all(Object.entries(draft).map(([id, status]) => api('/attendance', 'PUT', { employeeId: Number(id), date, status })))
    .then(() => { setDraft({}); reload() }), 'Attendance saved for ' + date)
  return <div className="box space-y-4">
    <h2 className="title">{report ? 'Attendance report' : 'Mark or update attendance'}</h2>
    <p className="text-center">Select date: <input type="date" value={date} onChange={x => { if (x.target.value) { setDate(x.target.value); setDraft({}) } }} /></p>
    <Table heads={['Employee name', 'Status']}>{list?.map(e => {
      const now = draft[e.id] || marks?.find(m => m.employee.id === e.id)?.status
      return <tr key={e.id}><td><Person e={e} /></td><td className="space-x-2">
        {report ? (now ? <span className={'pill ' + now}>{statuses[now]}</span> : 'Not marked')
          : Object.entries(statuses).map(([s, label]) => <button key={s} className={`pill ${s} ${now === s ? 'on' : ''}`}
            onClick={() => setDraft({ ...draft, [e.id]: s })}>{label}</button>)}
      </td></tr>
    })}</Table>
    {!report && <form onSubmit={x => { x.preventDefault(); save() }}><button className="btn w-full" disabled={!Object.keys(draft).length}>💾 Save attendance</button></form>}
  </div>
}
export const Report = () => <Attendance report />

export function Prediction() {
  const [list] = useLoad('/employees'), [rows, setRows] = useState([])
  useEffect(() => { if (list) run(Promise.all(list.map(e => api(`/employees/${e.id}/dashboard`).then(d => ({ e, ...d })))).then(setRows), '') }, [list])
  const ready = rows.filter(r => r.predictedSalary != null)
  return <div className="box space-y-4">
    <h2 className="title">Next month’s salary prediction</h2>
    <p className="rounded-lg border-l-4 border-blue-500 bg-sky-50 p-3">Linear regression on past salary slips. It needs at least two slips per employee.</p>
    <Table heads={['Employee name', 'Last net salary', 'Predicted net salary']}>{ready.map(r => <tr key={r.e.id}>
      <td>{r.e.name}</td><td>{money(r.latestSlip.netSalary)}</td><td className="font-bold text-emerald-600">{money(r.predictedSalary)}</td></tr>)}</Table>
    {!ready.length && <p className="text-center">Not enough salary history yet.</p>}
  </div>
}

export function Calendar() {
  const [month, setMonth] = useState(today().slice(0, 7))
  const [marks] = useLoad('/me/calendar?month=' + month)
  const [y, m] = month.split('-').map(Number)
  return <div className="box space-y-4">
    <input type="month" value={month} onChange={x => x.target.value && setMonth(x.target.value)} />
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{Object.entries(statuses).map(([s, label]) => <div key={s} className={'rounded-xl p-3 text-center ' + s}>
      <p className="text-3xl font-bold">{marks?.filter(a => a.status === s).length ?? 0}</p>{label}</div>)}</div>
    <div className="grid grid-cols-7 text-center">
      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => <b key={d} className="p-2">{d}</b>)}
      {Array.from({ length: (new Date(y, m - 1, 1).getDay() + 6) % 7 }, (_, i) => <div key={'x' + i} />)}
      {Array.from({ length: new Date(y, m, 0).getDate() }, (_, i) => {
        const s = marks?.find(a => Number(a.date.slice(8)) === i + 1)?.status
        return <div key={i} className="min-h-20 border border-slate-100 p-1">{i + 1}{s && <p className={'mt-1 rounded text-xs font-semibold ' + s}>{statuses[s].slice(2)}</p>}</div>
      })}
    </div>
  </div>
}

function Mine({ weekly }) {
  const [d] = useLoad('/me/dashboard')
  if (!d) return <p>Loading...</p>
  const cards = weekly ? [['Days present this week', d.weekDaysPresent, 'bg-blue-600'], ['Estimated weekly earnings', money(d.weekEstimatedEarnings), 'bg-emerald-600'], ['Projected monthly incentive', money(d.projectedIncentive), 'bg-fuchsia-600']]
    : [['Predicted next salary', money(d.predictedSalary), 'bg-indigo-600']]
  return <div className="space-y-4">
    <h2 className="title">{weekly ? 'Weekly performance snapshot' : 'My salary prediction'}</h2>
    <div className="flex flex-wrap justify-center gap-4">{cards.map(([label, value, color]) => <div key={label} className={`w-64 rounded-2xl p-6 text-center text-white shadow-lg ${color}`}><p className="text-3xl font-bold">{value}</p>{label}</div>)}</div>
    <p className="box">{weekly ? `Your attendance this month is ${d.monthAttendancePercent.toFixed(2)}%. These are estimates, not final pay.` : 'Based on your past salary slips using linear regression. It needs at least two slips.'}</p>
  </div>
}
export const Weekly = () => <Mine weekly />
export const MyPrediction = () => <Mine />

function Picker({ value, onChange }) {
  const [list] = useLoad('/employees')
  return <select required className="w-full" value={value} onChange={x => onChange(x.target.value)}>
    <option value="">Choose an employee</option>{list?.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}</select>
}

export function ViewSlips() {
  const [id, setId] = useState('')
  const [slips, reload] = useLoad(id && `/employees/${id}/slips`)
  return <div className="space-y-4">
    <div className="box space-y-3 print:hidden"><h2 className="title">View employee salary slips</h2><Picker value={id} onChange={setId} /></div>
    {id && <Slips key={id} slips={slips} onDelete={x => run(api('/slips/' + x, 'DELETE').then(reload), 'Slip deleted')} />}
  </div>
}

export function Generate() {
  const blank = { employeeId: '', from: '', to: '', hra: '', bonus: '', deductions: '', overtimeHours: 0, orders: 0 }
  const [f, setF] = useState(blank)
  const field = (k, label, type = 'number', required) => <label className="flex flex-col gap-1">{label}
    <input type={type} min="0" step="any" required={required} placeholder={['hra', 'deductions'].includes(k) ? 'Automatic' : ''} value={f[k]} onChange={x => setF({ ...f, [k]: x.target.value })} /></label>
  return <form className="box mx-auto grid max-w-2xl gap-4 sm:grid-cols-2" onSubmit={x => { x.preventDefault(); run(api('/slips', 'POST', f).then(() => setF(blank)), 'Salary slip generated') }}>
    <h2 className="title sm:col-span-2">Generate salary slip</h2>
    <div className="sm:col-span-2"><Picker value={f.employeeId} onChange={v => setF({ ...f, employeeId: v })} /></div>
    {field('from', 'Pay period start', 'date', true)}{field('to', 'Pay period end', 'date', true)}
    {field('hra', 'HRA (₹)')}{field('bonus', 'Bonus (₹)')}{field('deductions', 'Deductions (₹)')}<span />
    {field('overtimeHours', 'Overtime (hours)', 'number', true)}{field('orders', 'Extra orders processed', 'number', true)}
    <button className="btn sm:col-span-2">✨ Generate slip</button>
  </form>
}
