import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth/session'
import { queryOne } from '@/lib/mysql/db'

export async function GET() {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ user: null })
  }

  // Refresh profile data from DB
  const profile = await queryOne(
    'SELECT id, email, full_name, username, role, avatar_url FROM profiles WHERE id = ?',
    [session.id]
  )

  return NextResponse.json({ user: profile })
}
