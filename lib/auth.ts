import { serialize, parse } from 'cookie'

export interface SessionData {
  userId: string
  spotifyRefreshToken: string
  spotifyAccessToken: string
  expiresAt: number
}

const SESSION_NAME = 'spotify-session'
const SESSION_SECRET = process.env.SESSION_SECRET || 'dev-secret-key'

export function generateAuthUrl(): string {
  const clientId = process.env.SPOTIFY_CLIENT_ID
  const redirectUri = process.env.SPOTIFY_REDIRECT_URI
  const scope = 'user-read-currently-playing user-read-playback-state'

  const params = new URLSearchParams({
    client_id: clientId || '',
    response_type: 'code',
    redirect_uri: redirectUri || '',
    scope: scope,
  })

  return `https://accounts.spotify.com/authorize?${params.toString()}`
}

export async function exchangeCodeForToken(code: string): Promise<{
  access_token: string
  refresh_token: string
  expires_in: number
}> {
  const clientId = process.env.SPOTIFY_CLIENT_ID
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET
  const redirectUri = process.env.SPOTIFY_REDIRECT_URI

  const params = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: redirectUri || '',
    client_id: clientId || '',
    client_secret: clientSecret || '',
  })

  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params.toString(),
  })

  if (!response.ok) {
    throw new Error('Failed to exchange code for token')
  }

  return response.json()
}

export function getSessionFromRequest(req: any): SessionData | null {
  try {
    const cookies = parse(req.headers.cookie || '')
    const sessionToken = cookies[SESSION_NAME]

    if (!sessionToken) return null

    // In production, you'd decrypt this. For now, we'll store it in localStorage
    return JSON.parse(Buffer.from(sessionToken, 'base64').toString())
  } catch (error) {
    return null
  }
}

export function setSessionCookie(res: any, session: SessionData) {
  const serialized = serialize(SESSION_NAME, Buffer.from(JSON.stringify(session)).toString('base64'), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30, // 30 days
    path: '/',
  })

  res.setHeader('Set-Cookie', serialized)
}