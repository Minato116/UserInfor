import { NextRequest } from 'next/server'
import { supabase } from '@/lib/supabaseClient'

export async function POST(req: NextRequest) {
  const { username, avatar_url, followers, selected } = await req.json()
  if (!username) return new Response(JSON.stringify({ error: 'username required' }), { status: 400 })

  const upsert = {
    username,
    avatar_url,
    followers: followers ?? 0,
    selected: !!selected,
    updated_at: new Date().toISOString(),
  }
  const { error } = await supabase.from('scraped_users').upsert(upsert, { onConflict: 'username' })
  if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500 })

  // Fire-and-forget background scrape
  if (selected) {
    fetch(`${process.env.NEXT_PUBLIC_BASE_URL || ''}/api/scrape`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username }),
    }).catch(() => {})
  }

  return new Response(null, { status: 204 })
}


