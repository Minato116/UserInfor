"use client"
import { useEffect, useState } from 'react'

type UserItem = {
  login: string
  avatar_url: string
  id: number
}

export default function ScrapePage() {
  const [q, setQ] = useState('type:user followers:>100')
  const [items, setItems] = useState<UserItem[]>([])
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState<Record<string, boolean>>({})
  const [page, setPage] = useState(1)

  async function load() {
    setLoading(true)
    try {
      const res = await fetch(`/api/github/search?q=${encodeURIComponent(q)}&page=${page}`)
      const data = await res.json()
      setItems(data.items || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page])

  async function toggle(u: UserItem) {
    const next = !selected[u.login]
    setSelected(prev => ({ ...prev, [u.login]: next }))
    await fetch('/api/select', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: u.login, avatar_url: u.avatar_url, followers: 0, selected: next }),
    })
  }

  return (
    <div className="min-h-screen p-6 text-white bg-neutral-950">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-2 mb-6">
          <input value={q} onChange={e => setQ(e.target.value)} className="flex-1 bg-neutral-900 border border-neutral-800 rounded-md p-2 outline-none" placeholder="GitHub search query (e.g., type:user location:NY)" />
          <button className="bg-blue-600 hover:bg-blue-500 rounded-md px-4 py-2" onClick={() => { setPage(1); load() }}>{loading ? 'Loading...' : 'Search'}</button>
          <a href="/results" className="ml-auto underline text-neutral-300">Results</a>
          <a href="/settings" className="underline text-neutral-300">Settings</a>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {items.map(u => (
            <div key={u.id} className="relative group bg-neutral-900 border border-neutral-800 rounded-lg overflow-hidden">
              <img src={u.avatar_url} alt={u.login} className="w-full aspect-square object-cover" />
              <div className="absolute inset-x-0 bottom-0 translate-y-6 group-hover:translate-y-0 transition p-3 bg-gradient-to-t from-black/70 to-transparent">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{u.login}</span>
                  <label className="inline-flex items-center gap-2 text-xs">
                    <input type="checkbox" checked={!!selected[u.login]} onChange={() => toggle(u)} />
                    Select
                  </label>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-center gap-3 mt-6">
          <button disabled={page === 1} onClick={() => setPage(p => Math.max(1, p - 1))} className="px-3 py-1 rounded bg-neutral-800 disabled:opacity-50">Prev</button>
          <span className="text-neutral-400 text-sm">Page {page}</span>
          <button onClick={() => setPage(p => p + 1)} className="px-3 py-1 rounded bg-neutral-800">Next</button>
        </div>
      </div>
    </div>
  )
}


