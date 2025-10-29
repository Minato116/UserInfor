"use client"
import { useEffect, useState } from 'react'

type Row = {
  id: string
  username: string
  avatar_url: string
  followers: number
  sent: boolean
  contact_results: { email: string | null; phone: string | null; linkedin: string | null; scraped_at: string }[]
}

export default function ResultsPage() {
  const [rows, setRows] = useState<Row[]>([])
  const [loading, setLoading] = useState(false)

  async function load() {
    setLoading(true)
    const res = await fetch('/api/results')
    const data = await res.json()
    setRows(data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  function copy(text?: string | null) {
    if (!text) return
    navigator.clipboard.writeText(text)
  }

  function toCSV() {
    const header = ['username','email','phone','linkedin']
    const lines = rows.map(r => {
      const last = r.contact_results?.[r.contact_results.length - 1]
      return [r.username, last?.email || '', last?.phone || '', last?.linkedin || '']
    })
    const csv = [header.join(','), ...lines.map(l => l.map(s => `"${String(s).replace(/"/g,'""')}"`).join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'results.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen p-6 text-white bg-neutral-950">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-4">
          <a href="/scrape" className="underline text-neutral-300">Back to Scrape</a>
          <a href="/settings" className="underline text-neutral-300">Settings</a>
          <button onClick={toCSV} className="ml-auto bg-neutral-800 rounded px-3 py-1">Export CSV</button>
        </div>

        {loading ? <p>Loading...</p> : (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            {rows.map(r => {
              const last = r.contact_results?.[r.contact_results.length - 1]
              return (
                <div key={r.id} className={`bg-neutral-900 border border-neutral-800 rounded-lg p-4 ${r.sent ? 'opacity-60 pointer-events-none' : ''}`}>
                  <div className="flex items-center gap-3 mb-3">
                    <img src={r.avatar_url} alt={r.username} className="w-12 h-12 rounded-full" />
                    <div>
                      <div className="font-semibold">{r.username}</div>
                      <div className="text-xs text-neutral-400">Followers: {r.followers}</div>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2"><span className="w-20 text-neutral-400">Email</span><span className="truncate flex-1">{last?.email || '-'}</span><button onClick={() => copy(last?.email)} className="text-blue-400 underline">Copy</button></div>
                    <div className="flex items-center gap-2"><span className="w-20 text-neutral-400">Phone</span><span className="truncate flex-1">{last?.phone || '-'}</span><button onClick={() => copy(last?.phone)} className="text-blue-400 underline">Copy</button></div>
                    <div className="flex items-center gap-2"><span className="w-20 text-neutral-400">LinkedIn</span><span className="truncate flex-1">{last?.linkedin || '-'}</span><button onClick={() => copy(last?.linkedin)} className="text-blue-400 underline">Copy</button></div>
                  </div>
                  <div className="mt-4">
                    <button disabled={r.sent} className="bg-green-600 hover:bg-green-500 disabled:opacity-50 rounded px-3 py-1">Send</button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}


