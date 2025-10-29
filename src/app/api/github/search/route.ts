import { NextRequest } from 'next/server'
import { searchUsers } from '@/lib/github'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const q = searchParams.get('q') || 'location:global type:user'
  const page = Number(searchParams.get('page') || '1')
  try {
    const data = await searchUsers(q, page)
    return Response.json(data)
  } catch (e: any) {
    return new Response(
      JSON.stringify({ error: e?.message || 'GitHub search failed' }),
      { status: 500 }
    )
  }
}


