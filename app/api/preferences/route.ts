import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth/session'
import { queryOne, execute, generateId } from '@/lib/mysql/db'

export async function GET() {
  const session = await getSession()
  if (!session) return NextResponse.json(null)
  const prefs = await queryOne('SELECT * FROM student_preferences WHERE user_id = ?', [session.id])
  return NextResponse.json(prefs)
}

export async function PATCH(request: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  try {
    const body = await request.json()
    const allowed = ['session_length','break_interval','study_start_time','study_end_time','preferred_time_slots','daily_study_hours','notifications_enabled','email_reminders','onboarding_completed']
    const filtered: Record<string,any> = {}
    for (const [k,v] of Object.entries(body)) {
      if (allowed.includes(k)) filtered[k] = k === 'preferred_time_slots' && Array.isArray(v) ? JSON.stringify(v) : v
    }
    if (!Object.keys(filtered).length) return NextResponse.json({ success: true })

    const existing = await queryOne('SELECT id FROM student_preferences WHERE user_id = ?', [session.id])
    if (existing) {
      const fields = Object.keys(filtered).map(k => `${k} = ?`).join(', ')
      await execute(`UPDATE student_preferences SET ${fields} WHERE user_id = ?`, [...Object.values(filtered), session.id])
    } else {
      const id = generateId()
      const keys = ['id','user_id',...Object.keys(filtered)]
      const vals = [id, session.id, ...Object.values(filtered)]
      await execute(`INSERT INTO student_preferences (${keys.join(',')}) VALUES (${keys.map(()=>'?').join(',')})`, vals)
    }
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[preferences PATCH]', err)
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 })
  }
}
