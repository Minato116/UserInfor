"use client"
import { useState } from 'react'

export default function LoginPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      // trivial local auth: accept any non-empty password for demo
      document.cookie = `session=1; path=/; max-age=${60 * 60 * 24 * 7}`
      window.location.href = '/scrape'
    } catch (err: any) {
      setError(err?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen grid place-items-center bg-neutral-950 text-white p-4">
      <form onSubmit={handleLogin} className="w-full max-w-sm space-y-4 bg-neutral-900 p-6 rounded-lg border border-neutral-800">
        <h1 className="text-2xl font-semibold">Sign in</h1>
        <p className="text-sm text-neutral-400">Simple local login for demo</p>
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <input placeholder="Username" className="w-full rounded-md bg-neutral-800 border border-neutral-700 p-2 outline-none" required />
        <input placeholder="Password" type="password" className="w-full rounded-md bg-neutral-800 border border-neutral-700 p-2 outline-none" required />
        <button disabled={loading} className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-md p-2 font-medium">{loading ? 'Signing in...' : 'Sign in'}</button>
      </form>
    </div>
  )
}


