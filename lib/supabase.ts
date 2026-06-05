import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL || ''
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || ''

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Album tracking functions
export async function saveAlbumListen(
  userId: string,
  album: {
    spotifyId: string
    name: string
    artist: string
    imageUrl?: string
  }
) {
  try {
    const { data, error } = await supabase
      .from('albums')
      .upsert(
        {
          spotify_album_id: album.spotifyId,
          album_name: album.name,
          artist: album.artist,
          image_url: album.imageUrl,
          last_played_at: new Date(),
          user_id: userId,
        },
        { onConflict: 'spotify_album_id' }
      )
      .select()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error saving album:', error)
    throw error
  }
}

export async function updateAlbumProgress(
  spotifyAlbumId: string,
  completionPercentage: number,
  userId: string
) {
  try {
    const isCompleted = completionPercentage >= 100

    const { data, error } = await supabase
      .from('albums')
      .update({
        completion_percentage: Math.min(completionPercentage, 100),
        is_completed: isCompleted,
        last_played_at: new Date(),
      })
      .eq('spotify_album_id', spotifyAlbumId)
      .eq('user_id', userId)
      .select()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error updating album progress:', error)
    throw error
  }
}

export async function getUserAlbums(userId: string) {
  try {
    const { data, error } = await supabase
      .from('albums')
      .select('*')
      .eq('user_id', userId)
      .order('last_played_at', { ascending: false })

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error fetching user albums:', error)
    throw error
  }
}

export async function getCompletedAlbums(userId: string) {
  try {
    const { data, error } = await supabase
      .from('albums')
      .select('*')
      .eq('user_id', userId)
      .eq('is_completed', true)
      .gte('created_at', new Date(new Date().getFullYear(), 0, 1).toISOString())
      .order('last_played_at', { ascending: false })

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error fetching completed albums:', error)
    throw error
  }
}

export async function getCurrentAlbum(userId: string) {
  try {
    const { data, error } = await supabase
      .from('albums')
      .select('*')
      .eq('user_id', userId)
      .eq('is_completed', false)
      .order('last_played_at', { ascending: false })
      .limit(1)
      .single()

    if (error && error.code !== 'PGRST116') throw error
    return data
  } catch (error) {
    console.error('Error fetching current album:', error)
    return null
  }
}