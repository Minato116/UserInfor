import { supabase } from '@/lib/supabaseClient'

export type GithubToken = {
  id: string
  token: string
  last_used_at: string | null
}

async function getNextToken(): Promise<string | null> {
  const { data, error } = await supabase
    .from('github_tokens')
    .select('*')
    .order('last_used_at', { ascending: true, nullsFirst: true })
    .limit(1)
    .maybeSingle<GithubToken>()

  if (error) return null
  if (!data) return null

  await supabase
    .from('github_tokens')
    .update({ last_used_at: new Date().toISOString() })
    .eq('id', data.id)

  return data.token
}

export async function githubFetch(
  url: string,
  init?: RequestInit
): Promise<Response> {
  const token = await getNextToken()
  const headers: HeadersInit = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    ...(init?.headers || {}),
  }
  if (token) {
    (headers as any).Authorization = `Bearer ${token}`
  }
  return fetch(url, { ...init, headers })
}

export async function searchUsers(query: string, page = 1) {
  const q = encodeURIComponent(query)
  const res = await githubFetch(
    `https://api.github.com/search/users?q=${q}&per_page=30&page=${page}`
  )
  if (!res.ok) throw new Error('GitHub search failed')
  return res.json()
}

export async function getUser(username: string) {
  const res = await githubFetch(`https://api.github.com/users/${username}`)
  if (!res.ok) throw new Error('GitHub user fetch failed')
  return res.json()
}

export async function getUserRepos(username: string) {
  const res = await githubFetch(
    `https://api.github.com/users/${username}/repos?per_page=100&sort=updated`
  )
  if (!res.ok) throw new Error('GitHub repos fetch failed')
  return res.json()
}

const EMAIL_REGEX = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi
const PHONE_REGEX = /(?:\+\d{1,3}[\s-]?)?(?:\(\d{1,4}\)[\s-]?)?\d{3,4}[\s-]?\d{3,4}(?:[\s-]?\d{3,4})?/g
const LINKEDIN_REGEX = /https?:\/\/(?:[\w.-]+\.)?linkedin\.com\/[\w\-\/_?=&#.%]+/gi

export function extractContacts(text: string) {
  const emails = Array.from(new Set(text.match(EMAIL_REGEX) || []))
  const phones = Array.from(new Set(text.match(PHONE_REGEX) || []))
  const linkedins = Array.from(new Set(text.match(LINKEDIN_REGEX) || []))
  return { emails, phones, linkedins }
}


