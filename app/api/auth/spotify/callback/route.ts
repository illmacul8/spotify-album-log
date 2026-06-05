import { exchangeCodeForToken, setSessionCookie } from '@/lib/auth'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const code = searchParams.get('code')
  const error = searchParams.get('error')

  if (error) {
    return NextResponse.redirect(new URL(`/?error=${error}`, request.url))
  }

  if (!code) {
    return NextResponse.redirect(new URL('/?error=no_code', request.url))
  }

  try {
    const tokenData = await exchangeCodeForToken(code)

    // Create a response that redirects to dashboard
    const response = NextResponse.redirect(new URL('/dashboard', request.url))

    // Store tokens in cookie (in production, use secure httpOnly cookies)
    response.cookies.set({
      name: 'spotify_access_token',
      value: tokenData.access_token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: tokenData.expires_in,
    })

    response.cookies.set({
      name: 'spotify_refresh_token',
      value: tokenData.refresh_token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30, // 30 days
    })

    return response
  } catch (error) {
    console.error('Error in callback:', error)
    return NextResponse.redirect(new URL('/?error=token_exchange_failed', request.url))
  }
}