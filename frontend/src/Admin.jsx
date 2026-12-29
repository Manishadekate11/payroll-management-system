import { useState } from 'react'
import { api, useLoad, run, today, money } from './api'
import { Card, Slips } from './shared'

export function Dashboard() {
  const [d] = useLoad('/dashboard'), [next] = useLoad('/prediction')
  return <div className="grid gap-4 sm:grid-cols-2">
    <Card label="Today's attendance" value={(d?.attendancePercent ?? 0).toFixed(0) + '%'} />
    <Card label="Active employees" value={d?.activeEmployees} />
    <Card label="Payroll this month" value={money(d?.monthPayroll ?? 0)} />
    <Card label="Predicted next month" value={money(next)} />
  </div>
}

export function Employees() {
  const blank = { code: '', name: '', department: '', designation: '', basicPay: '', password: '' }
  const [list, reload] = useLoad('/employees'), [f, setF] = useState(blank)
  const save = e => { e.preventDefault(); run(api('/employees' + (f.id ? '/' + f.id : ''), f.id ? 'PUT' : 'POST', f).then(() => { setF(blank); reload() })) }
  return <>
    <form onSubmit={save} className="box mb-4 flex flex-wrap gap-2">
      {Object.keys(blank).map(k => <input key={k} placeholder={k} type={k === 'password' ? 'password' : k === 'basicPay' ? 'number' : 'text'}
        required={['code', 'name', 'basicPay'].includes(k) || (k === 'password' && !f.id)}
        value={f[k] ?? ''} onChange={e => setF({ ...f, [k]: e.target.value })} />)}
      <button className="btn">{f.id ? 'Update' : 'Add'}</button>
    </form>
    <table className="box w-full"><tbody>{list?.map(e => <tr key={e.id}>
      <td>{e.code}</td><td>{e.name}</td><td>{e.designation}</td><td>{money(e.basicPay)}</td>
      <td className="space-x-2"><button className="btn" onClick={() => setF({ ...e, password: '' })}>Edit</button>
        <button className="btn" onClick={() => confirm('Delete ' + e.name + '?') && run(api('/employees/' + e.id, 'DELETE').then(reload))}>Delete</button></td>
    </tr>)}</tbody></table>
  </>
}

export function Attendance() {
  const [date, setDate] = useState(today())
  const [list] = useLoad('/employees'), [marks, reload] = useLoad('/attendance?date=' + date)
  return <>
    <input type="date" value={date} onChange={e => e.target.value && setDate(e.target.value)} />
    <table className="box mt-3 w-full"><tbody>{list?.map(e => <tr key={e.id}>
      <td>{e.name}</td>
      <td className="space-x-1">{['PRESENT', 'ABSENT', 'LEAVE', 'HALF_DAY'].map(s => <button key={s}
        className={marks?.some(m => m.employee.id === e.id && m.status === s) ? 'btn' : 'rounded border px-3 py-1'}
        onClick={() => run(api('/attendance', 'PUT', { employeeId: e.id, date, status: s }).then(reload))}>{s}</button>)}</td>
    </tr>)}</tbody></table>
  </>
}

export function Payroll() {
  const [list] = useLoad('/employees')
  const [f, setF] = useState({ employeeId: '', from: '', to: '', overtimeHours: 0, orders: 0 })
  const [slips, reload] = useLoad(f.employeeId && `/employees/${f.employeeId}/slips`)
  const field = (k, type) => <label>{k} <input type={type} min="0" required value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} /></label>
  return <>
    <form className="box mb-4 flex flex-wrap gap-3 print:hidden" onSubmit={e => { e.preventDefault(); run(api('/slips', 'POST', f).then(reload)) }}>
      <select required value={f.employeeId} onChange={e => setF({ ...f, employeeId: e.target.value })}>
        <option value="">Choose employee</option>{list?.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
      </select>
      {field('from', 'date')}{field('to', 'date')}{field('overtimeHours', 'number')}{field('orders', 'number')}
      <button className="btn">Generate slip</button>
    </form>
    <Slips key={f.employeeId} slips={slips} onDelete={id => run(api('/slips/' + id, 'DELETE').then(reload))} />
  </>
}
