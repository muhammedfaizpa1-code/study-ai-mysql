import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { queryOne } from '@/lib/mysql/db'
import { setSession, SessionUser } from '@/lib/auth/session'

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json()

    if (!username || !password) {
      return NextResponse.json({ error: 'Username and password are required' }, { status: 400 })
    }

    // Look up user by username
    const profile = await queryOne<{
      id: string
      email: string
      username: string
      role: string
      password_hash: string
      full_name: string | null
    }>(
      'SELECT id, email, username, role, password_hash, full_name FROM profiles WHERE username = ?',
      [username.toLowerCase()]
    )

    if (!profile) {
      return NextResponse.json({ error: 'Invalid username or password' }, { status: 401 })
    }

    // Verify password
    const valid = await bcrypt.compare(password, profile.password_hash)
    if (!valid) {
      return NextResponse.json({ error: 'Invalid username or password' }, { status: 401 })
    }

    // Create session
    const sessionUser: SessionUser = {
      id: profile.id,
      email: profile.email,
      username: profile.username,
      role: profile.role as 'student' | 'admin',
    }

    await setSession(sessionUser)

    return NextResponse.json({
      success: true,
      user: { id: profile.id, email: profile.email, role: profile.role, full_name: profile.full_name },
    })
  } catch (err) {
    console.error('[auth/login]', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
