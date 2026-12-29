import { useEffect, useState } from 'react'
import { api, useLoad, run, fetchImage, upload } from './api'

export function Avatar({ path, name, version }) {
  const [src, setSrc] = useState(null)
  useEffect(() => {
    let url, gone = false
    fetchImage(path).then(u => { url = u; if (!gone) setSrc(u) })
    return () => { gone = true; if (url) URL.revokeObjectURL(url) }
  }, [path, version])
  return src ? <img src={src} alt={name} className="h-24 w-24 rounded-full object-cover ring-4 ring-indigo-100" />
    : <div className="grid h-24 w-24 place-items-center rounded-full bg-indigo-600 text-3xl font-bold text-white">{name?.[0]}</div>
}

export function Team() {
  const [list] = useLoad('/employees'), [version, setVersion] = useState(0)
  return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list?.map(e => <div key={e.id} className="box flex flex-col items-center gap-2 text-center">
    <Avatar path={`/employees/${e.id}/photo`} name={e.name} version={version} />
    <b>{e.name}</b><span className="text-slate-500">{e.designation}</span>
    <label className="btn">Upload photo<input type="file" accept="image/png,image/jpeg" className="hidden" onChange={x => {
      const file = x.target.files[0]
      x.target.value = ''
      if (file) run(upload(`/employees/${e.id}/photo`, file).then(() => setVersion(v => v + 1)), 'Photo saved')
    }} /></label>
  </div>)}</div>
}

function News({ admin }) {
  const blank = { title: '', message: '' }
  const [list, reload] = useLoad(admin ? '/announcements' : '/me/announcements'), [f, setF] = useState(blank)
  return <div className="space-y-4">
    {admin && <form className="box flex flex-col gap-3" onSubmit={e => { e.preventDefault(); run(api('/announcements', 'POST', f).then(() => { setF(blank); reload() }), 'Posted') }}>
      <input required maxLength="200" placeholder="Title" value={f.title} onChange={e => setF({ ...f, title: e.target.value })} />
      <input required maxLength="1000" placeholder="Message" value={f.message} onChange={e => setF({ ...f, message: e.target.value })} />
      <button className="btn self-start">Post announcement</button>
    </form>}
    {list?.length === 0 && <p className="box">No announcements yet.</p>}
    {list?.map(a => <article key={a.id} className="box border-l-4 border-indigo-500">
      <h2 className="text-lg font-bold">📢 {a.title}</h2><p>{a.message}</p>
      <p className="text-sm text-slate-500">{new Date(a.postedAt).toLocaleString()}</p>
      {admin && <button className="btn mt-2" onClick={() => confirm('Delete this announcement?') && run(api('/announcements/' + a.id, 'DELETE').then(reload), 'Deleted')}>Delete</button>}
    </article>)}
  </div>
}
export const AdminNews = () => <News admin />
export const MyNews = () => <News />

export function MyBadge() {
  const [me] = useLoad('/me')
  return me ? <div className="flex w-full flex-col items-center gap-2 py-2 text-white">
    <Avatar path="/me/photo" name={me.name} /><span>{me.name}</span></div> : null
}
