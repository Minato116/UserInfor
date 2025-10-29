"use client"
import { useEffect, useState } from 'react'

type Token = { id: string; token: string; created_at: string }

export default function SettingsPage() {
  const [tokens, setTokens] = useState<Token[]>([])
  const [newToken, setNewToken] = useState('')
  const [loading, setLoading] = useState(false)

  async function load() {
    const res = await fetch('/api/tokens')
    setTokens(await res.json())
  }

  useEffect(() => { load() }, [])

  async function add() {
    if (!newToken) return
    setLoading(true)
    await fetch('/api/tokens', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: newToken }) })
    setNewToken('')
    await load()
    setLoading(false)
  }

  async function remove(id: string) {
    setLoading(true)
    await fetch(`/api/tokens?id=${id}`, { method: 'DELETE' })
    await load()
    setLoading(false)
  }

  return (
    <div className="min-h-screen p-6 text-white bg-neutral-950">
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="flex items-center gap-3">
          <a href="/scrape" className="underline text-neutral-300">Back to Scrape</a>
          <a href="/results" className="underline text-neutral-300">Results</a>
        </div>
        <h1 className="text-xl font-semibold">GitHub Tokens</h1>
        <div className="flex gap-2">
          <input value={newToken} onChange={e => setNewToken(e.target.value)} placeholder="ghp_..." className="flex-1 bg-neutral-900 border border-neutral-800 rounded-md p-2 outline-none" />
          <button onClick={add} disabled={loading} className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-md px-4">Add</button>
        </div>
        <div className="space-y-2">
          {tokens.map(t => (
            <div key={t.id} className="flex items-center justify-between bg-neutral-900 border border-neutral-800 rounded p-3">
              <code className="text-xs break-all text-neutral-300">{t.token}</code>
              <button onClick={() => remove(t.id)} disabled={loading} className="text-red-400 underline">Remove</button>
            </div>
          ))}
          {tokens.length === 0 && <p className="text-neutral-400 text-sm">No tokens added yet.</p>}
        </div>
      </div>
    </div>
  )
}


