import { generateAuthUrl } from '@/lib/auth'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const authUrl = generateAuthUrl()
  return NextResponse.redirect(authUrl)
}