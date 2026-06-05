import axios from 'axios'

const SPOTIFY_API_BASE = 'https://api.spotify.com/v1'
const SPOTIFY_AUTH_BASE = 'https://accounts.spotify.com/api/token'

export interface SpotifyTrack {
  id: string
  name: string
  track_number: number
  duration_ms: number
}

export interface SpotifyAlbum {
  id: string
  name: string
  images: Array<{ url: string; height?: number; width?: number }>
  artists: Array<{ name: string }>
  total_tracks: number
  tracks?: { items: SpotifyTrack[] }
}

export interface CurrentlyPlayingResponse {
  item: {
    id: string
    name: string
    album: SpotifyAlbum
    track_number: number
  } | null
  context: {
    type: string
    href: string
    external_urls: { spotify: string }
    uri: string
  } | null
  progress_ms: number
  is_playing: boolean
}

export class SpotifyClient {
  private accessToken: string = ''

  setAccessToken(token: string) {
    this.accessToken = token
  }

  async refreshAccessToken(refreshToken: string): Promise<string> {
    try {
      const clientId = process.env.SPOTIFY_CLIENT_ID
      const clientSecret = process.env.SPOTIFY_CLIENT_SECRET

      const response = await axios.post(SPOTIFY_AUTH_BASE, null, {
        params: {
          grant_type: 'refresh_token',
          refresh_token: refreshToken,
          client_id: clientId,
          client_secret: clientSecret,
        },
      })

      this.accessToken = response.data.access_token
      return response.data.access_token
    } catch (error) {
      console.error('Error refreshing Spotify token:', error)
      throw error
    }
  }

  async getCurrentlyPlaying(): Promise<CurrentlyPlayingResponse> {
    try {
      const response = await axios.get(`${SPOTIFY_API_BASE}/me/player/currently-playing`, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
      })

      return response.data
    } catch (error) {
      console.error('Error fetching currently playing:', error)
      throw error
    }
  }

  async getAlbum(albumId: string): Promise<SpotifyAlbum> {
    try {
      const response = await axios.get(`${SPOTIFY_API_BASE}/albums/${albumId}`, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
      })

      return response.data
    } catch (error) {
      console.error('Error fetching album:', error)
      throw error
    }
  }

  async getAlbumTracks(albumId: string): Promise<SpotifyTrack[]> {
    try {
      const response = await axios.get(`${SPOTIFY_API_BASE}/albums/${albumId}/tracks`, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
      })

      return response.data.items
    } catch (error) {
      console.error('Error fetching album tracks:', error)
      throw error
    }
  }

  async getRecentlyPlayed(limit: number = 50) {
    try {
      const response = await axios.get(`${SPOTIFY_API_BASE}/me/player/recently_played`, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
        params: { limit },
      })

      return response.data.items
    } catch (error) {
      console.error('Error fetching recently played:', error)
      throw error
    }
  }
}

export const spotifyClient = new SpotifyClient()