import { NextRequest } from 'next/server'
import { supabase } from '@/lib/supabaseClient'
import { getUser, getUserRepos, extractContacts } from '@/lib/github'

async function scrapeContacts(username: string) {
  const profile = await getUser(username)
  const repos = await getUserRepos(username)

  const texts: string[] = []
  if (profile?.bio) texts.push(profile.bio)
  if (profile?.blog) texts.push(String(profile.blog))
  if (profile?.email) texts.push(String(profile.email))

  for (const repo of repos?.slice(0, 20) || []) {
    if (repo?.description) texts.push(repo.description)
    if (repo?.homepage) texts.push(String(repo.homepage))
  }

  const merged = texts.filter(Boolean).join('\n')
  const { emails, phones, linkedins } = extractContacts(merged)

  const { data: userRow } = await supabase
    .from('scraped_users')
    .select('id')
    .eq('username', username)
    .maybeSingle()

  if (userRow?.id) {
    await supabase.from('contact_results').insert({
      user_id: userRow.id,
      email: emails[0] || null,
      phone: phones[0] || null,
      linkedin: linkedins[0] || null,
      raw_sources: texts,
    })
  }
}

export async function POST(req: NextRequest) {
  const { username } = await req.json()
  if (!username) return new Response(JSON.stringify({ error: 'username required' }), { status: 400 })
  try {
    await scrapeContacts(username)
    return new Response(null, { status: 202 })
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e?.message || 'scrape failed' }), { status: 500 })
  }
}


