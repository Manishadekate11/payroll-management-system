import { useState } from 'react'
import { money } from './api'

const looks = [['attendance', '🗓️', 'from-violet-600 to-indigo-500'], ['employee', '👥', 'from-orange-500 to-amber-500'],
  ['predicted', '📈', 'from-sky-600 to-blue-500'], ['', '💰', 'from-emerald-600 to-teal-500']]

export function Card({ label, value }) {
  const [, icon, color] = looks.find(([word]) => label.toLowerCase().includes(word))
  return <div className={`flex items-center gap-4 rounded-2xl bg-gradient-to-br p-6 text-white shadow-md ${color}`}>
    <span className="rounded-xl bg-white/20 p-3 text-3xl" aria-hidden="true">{icon}</span>
    <div><p className="text-3xl font-bold">{value}</p><p>{label}</p></div>
  </div>
}

export function Slips({ slips, onDelete }) {
  const [open, setOpen] = useState(null)
  const rows = [['Basic', 'basic'], ['HRA', 'hra'], ['Bonus', 'bonus'], ['Incentive', 'incentive'], ['Overtime', 'overtimePay'], ['Orders', 'orderPay'], ['Deductions', 'deductions'], ['Net salary', 'netSalary']]
  return <>
    <table className="box w-full print:hidden"><tbody>
      {slips?.map(s => <tr key={s.id}>
        <td>{s.startDate} to {s.endDate}</td><td>{money(s.netSalary)}</td>
        <td className="space-x-2"><button className="btn" onClick={() => setOpen(s)}>View</button>
          {onDelete && <button className="btn" onClick={() => { if (confirm('Delete this slip?')) { onDelete(s.id); setOpen(null) } }}>Delete</button>}</td>
      </tr>)}
    </tbody></table>
    {open && <div className="box mx-auto mt-4 max-w-3xl !p-8">
      <h2 className="border-b-2 border-indigo-600 pb-3 text-center text-2xl font-bold">PayrollPro salary slip<br /><span className="text-base font-normal">{open.startDate} to {open.endDate}</span></h2>
      <div className="my-4 grid gap-4 sm:grid-cols-2">
        <p><b>Name:</b> {open.employee.name}<br /><b>Designation:</b> {open.employee.designation}<br /><b>Employee ID:</b> {open.employee.code}</p>
        <p><b>Performance rating:</b> {open.rating}/10<br /><b>Overtime hours:</b> {open.overtimeHours}<br /><b>Orders processed:</b> {open.orders}</p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2">{[['Earnings', rows.slice(0, 6)], ['Deductions', rows.slice(6, 7)]].map(([head, part]) => <div key={head}>
        <h3 className="font-bold text-emerald-700">{head}</h3>{part.map(([label, key]) => <p key={key} className="flex justify-between py-1"><span>{label}</span>{money(open[key] ?? 0)}</p>)}</div>)}</div>
      <p className="my-4 rounded-lg bg-indigo-600 p-4 text-center text-2xl font-bold text-white [print-color-adjust:exact]">Net salary: {money(open.netSalary)}</p>
      <button className="btn print:hidden" onClick={() => print()}>Download as PDF</button>
    </div>}
  </>
}
