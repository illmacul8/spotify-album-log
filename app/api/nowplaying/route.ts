import { spotifyClient } from '@/lib/spotify'
import { updateAlbumProgress, saveAlbumListen, getCurrentAlbum } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    // Get access token from cookies
    const accessToken = request.cookies.get('spotify_access_token')?.value
    const refreshToken = request.cookies.get('spotify_refresh_token')?.value
    const userId = request.cookies.get('user_id')?.value || 'default_user'

    if (!accessToken) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    spotifyClient.setAccessToken(accessToken)

    // Get currently playing
    const currentlyPlaying = await spotifyClient.getCurrentlyPlaying()

    if (!currentlyPlaying.item) {
      return NextResponse.json({
        isPlaying: false,
        message: 'Nothing is currently playing',
      })
    }

    // Check if it's from an album context
    const isAlbumContext = currentlyPlaying.context?.type === 'album'

    if (!isAlbumContext) {
      return NextResponse.json({
        isPlaying: currentlyPlaying.is_playing,
        message: 'Currently playing is not from an album',
        isAlbumContext: false,
      })
    }

    const album = currentlyPlaying.item.album
    const trackNumber = currentlyPlaying.item.track_number
    const totalTracks = album.total_tracks

    // Calculate completion percentage
    const completionPercentage = Math.round((trackNumber / totalTracks) * 100)

    // Save or update the album
    await saveAlbumListen(userId, {
      spotifyId: album.id,
      name: album.name,
      artist: album.artists[0]?.name || 'Unknown Artist',
      imageUrl: album.images[0]?.url,
    })

    // Update progress
    await updateAlbumProgress(album.id, completionPercentage, userId)

    return NextResponse.json({
      isPlaying: currentlyPlaying.is_playing,
      isAlbumContext: true,
      album: {
        id: album.id,
        name: album.name,
        artist: album.artists[0]?.name || 'Unknown Artist',
        image: album.images[0]?.url,
        totalTracks,
        currentTrack: trackNumber,
        completionPercentage,
        isCompleted: completionPercentage >= 100,
      },
    })
  } catch (error) {
    console.error('Error in currently playing endpoint:', error)
    return NextResponse.json(
      { error: 'Failed to fetch currently playing' },
      { status: 500 }
    )
  }
}