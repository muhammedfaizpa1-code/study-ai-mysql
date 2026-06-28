import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { query, execute, generateId } from '@/lib/mysql/db'
import { setSession, SessionUser } from '@/lib/auth/session'

export async function POST(request: NextRequest) {
  try {
    const { fullName, username, email, password } = await request.json()

    if (!fullName || !username || !email || !password) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 })
    }

    const normalizedUsername = username.toLowerCase()
    if (normalizedUsername === 'admin') {
      return NextResponse.json({ error: 'This username is reserved' }, { status: 400 })
    }

    // Check username uniqueness
    const existingUsername = await query(
      'SELECT id FROM profiles WHERE username = ?',
      [username.toLowerCase()]
    )
    if (existingUsername.length > 0) {
      return NextResponse.json({ error: 'Username already taken' }, { status: 409 })
    }

    // Check email uniqueness
    const existingEmail = await query(
      'SELECT id FROM profiles WHERE email = ?',
      [email.toLowerCase()]
    )
    if (existingEmail.length > 0) {
      return NextResponse.json({ error: 'Email already registered' }, { status: 409 })
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, 10)
    const userId = generateId()

    // Insert profile
    await execute(
      `INSERT INTO profiles (id, email, password_hash, full_name, username, role)
       VALUES (?, ?, ?, ?, ?, 'student')`,
      [userId, email.toLowerCase(), password_hash, fullName, username.toLowerCase()]
    )

    // Insert default subscription (free)
    await execute(
      `INSERT INTO subscriptions (id, user_id, tier, status, amount)
       VALUES (?, ?, 'free', 'active', 0)`,
      [generateId(), userId]
    )

    // Insert student preferences (onboarding not completed)
    await execute(
      `INSERT INTO student_preferences (id, user_id, onboarding_completed)
       VALUES (?, ?, FALSE)`,
      [generateId(), userId]
    )

    // Create session
    const sessionUser: SessionUser = {
      id: userId,
      email: email.toLowerCase(),
      username: username.toLowerCase(),
      role: 'student',
    }
    await setSession(sessionUser)

    return NextResponse.json({ success: true, userId })
  } catch (err) {
    console.error('[auth/register]', err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
