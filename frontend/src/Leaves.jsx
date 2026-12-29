import { useState } from 'react'
import { api, useLoad, run } from './api'

const colors = { PENDING: 'bg-amber-100 text-amber-800', APPROVED: 'bg-emerald-100 text-emerald-800', REJECTED: 'bg-rose-100 text-rose-800' }

function List({ rows, decide }) {
  if (!rows?.length) return <p className="box">No leave requests yet.</p>
  return <table className="box w-full"><tbody>{rows.map(r => <tr key={r.id}>
    <td>{r.employee.name}</td><td>{r.startDate} to {r.endDate}</td><td>{r.reason}</td>
    <td><span className={'rounded-full px-3 py-1 text-sm ' + colors[r.status]}>{r.status}</span></td>
    {decide && <td className="space-x-2">{r.status === 'PENDING' && <>
      <button className="btn" onClick={() => decide(r.id, true)}>Approve</button>
      <button className="btn" onClick={() => decide(r.id, false)}>Reject</button></>}</td>}
  </tr>)}</tbody></table>
}

export function AdminLeaves() {
  const [rows, reload] = useLoad('/leaves')
  return <List rows={rows} decide={(id, ok) => run(api(`/leaves/${id}?approve=${ok}`, 'PUT').then(reload), ok ? 'Approved' : 'Rejected')} />
}

export function MyLeaves() {
  const blank = { startDate: '', endDate: '', reason: '' }
  const [rows, reload] = useLoad('/me/leaves'), [f, setF] = useState(blank)
  const field = (k, label, type) => <label>{label} <input type={type} required value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} /></label>
  return <>
    <form className="box mb-4 flex flex-wrap gap-3" onSubmit={e => { e.preventDefault(); run(api('/me/leaves', 'POST', f).then(() => { setF(blank); reload() }), 'Leave requested') }}>
      {field('startDate', 'From', 'date')}{field('endDate', 'To', 'date')}{field('reason', 'Reason', 'text')}
      <button className="btn">Apply for leave</button>
    </form>
    <List rows={rows} />
  </>
}
