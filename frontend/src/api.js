import { useEffect, useState } from 'react'
let auth = ''
export const setAuth = (u, p) => { auth = 'Basic ' + btoa(u + ':' + p) }

export async function api(path, method = 'GET', body) {
  const res = await fetch('/api' + path, {
    method, headers: { Authorization: auth, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body)
  })
  const text = await res.text()
  if (!res.ok) throw new Error(res.status === 401 ? 'Wrong username or password' : (text.startsWith('{') ? JSON.parse(text).message : text) || 'Request failed')
  return text ? JSON.parse(text) : null
}

export function toast(text, ok = true) {
  const el = document.createElement('div')
  el.className = 'toast ' + (ok ? 'bg-emerald-600' : 'bg-rose-600')
  el.setAttribute('role', 'status')
  el.textContent = text
  document.body.appendChild(el)
  setTimeout(() => el.remove(), 3000)
}

export function useLoad(path) {
  const [data, setData] = useState(null)
  const load = () => path && api(path).then(setData).catch(e => toast(e.message, false))
  useEffect(() => { setData(null); load() }, [path])
  return [data, load]
}
export const run = (promise, done = 'Done') => promise.then(() => done && toast(done)).catch(e => toast(e.message, false))
export const today = () => new Date().toLocaleDateString('en-CA')
export const money = n => n == null ? 'Not enough data' : '₹' + Number(n).toFixed(2)

export async function fetchImage(path) {
  const res = await fetch('/api' + path, { headers: { Authorization: auth } })
  return res.status === 200 ? URL.createObjectURL(await res.blob()) : null
}

export async function upload(path, file) {
  if (file.size > 1024 * 1024) throw new Error('Choose an image under 1 MB')
  const body = new FormData()
  body.append('file', file)
  const res = await fetch('/api' + path, { method: 'POST', headers: { Authorization: auth }, body })
  if (!res.ok) throw new Error('Upload failed')
}
