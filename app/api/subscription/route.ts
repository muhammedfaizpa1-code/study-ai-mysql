import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth/session'
import { queryOne } from '@/lib/mysql/db'

export async function GET() {
  const session = await getSession()
  if (!session) return NextResponse.json(null)
  const sub = await queryOne(
    'SELECT * FROM subscriptions WHERE user_id = ?',
    [session.id]
  )
  return NextResponse.json(sub)
}
