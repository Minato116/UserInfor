import { supabase } from '@/lib/supabaseClient'

export async function GET() {
  const { data, error } = await supabase
    .from('scraped_users')
    .select('id, username, avatar_url, followers, sent, contact_results ( email, phone, linkedin, scraped_at )')
    .order('updated_at', { ascending: false })

  if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500 })
  return Response.json(data)
}

export async function POST() {
  return new Response(null, { status: 405 })
}


