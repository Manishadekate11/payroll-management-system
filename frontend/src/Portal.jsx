import { useState } from 'react'
import { useLoad, today, money } from './api'
import { Card, Slips } from './shared'

export function Home() {
  const [d] = useLoad('/me/dashboard')
  if (!d) return <p>Loading...</p>
  return <div className="grid gap-4 sm:grid-cols-3">
    <Card label="Month attendance" value={d.monthAttendancePercent.toFixed(0) + '%'} />
    <Card label="Latest net salary" value={d.latestSlip ? money(d.latestSlip.netSalary) : 'No slip yet'} />
    <Card label="Last rating" value={d.latestSlip ? d.latestSlip.rating + '/10' : '-'} />
    <Card label="Days present this week" value={d.weekDaysPresent} />
    <Card label="Estimated week earnings" value={money(d.weekEstimatedEarnings)} />
    <Card label="Projected incentive" value={money(d.projectedIncentive)} />
    <Card label="Predicted salary" value={money(d.predictedSalary)} />
  </div>
}

export function Profile() {
  const [me] = useLoad('/me')
  return <div className="box">{['name', 'code', 'department', 'designation', 'basicPay'].map(k => <p key={k} className="p-1"><b>{k}:</b> {me?.[k]}</p>)}</div>
}

export function Calendar() {
  const [month, setMonth] = useState(today().slice(0, 7))
  const [marks] = useLoad('/me/calendar?month=' + month)
  const [y, m] = month.split('-').map(Number)
  const colors = { PRESENT: 'bg-green-300', ABSENT: 'bg-red-300', LEAVE: 'bg-yellow-300', HALF_DAY: 'bg-blue-300' }
  return <>
    <input type="month" value={month} onChange={e => e.target.value && setMonth(e.target.value)} />
    <div className="mt-3 grid grid-cols-7 gap-1 text-center">
      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <b key={d}>{d}</b>)}
      {Array.from({ length: new Date(y, m - 1, 1).getDay() }, (_, i) => <div key={'x' + i} />)}
      {Array.from({ length: new Date(y, m, 0).getDate() }, (_, i) => {
        const mark = marks?.find(a => Number(a.date.slice(8)) === i + 1)
        return <div key={i} title={mark?.status} className={'rounded p-3 ' + (colors[mark?.status] || 'bg-white')}>{i + 1}</div>
      })}
    </div>
    <p className="mt-2">Green: present, red: absent, yellow: leave, blue: half day</p>
  </>
}

export function MySlips() {
  const [slips] = useLoad('/me/slips')
  return <Slips slips={slips} />
}
