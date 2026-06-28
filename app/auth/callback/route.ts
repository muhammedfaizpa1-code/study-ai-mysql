import { NextRequest, NextResponse } from 'next/server'

// OAuth callback is not used with MySQL auth; redirect to login
export async function GET(request: NextRequest) {
  return NextResponse.redirect(new URL('/login', request.url))
}
