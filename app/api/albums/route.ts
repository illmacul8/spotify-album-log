import { getUserAlbums, getCompletedAlbums } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const userId = request.cookies.get('user_id')?.value || 'default_user'
    const filter = request.nextUrl.searchParams.get('filter') || 'all' // 'all' or 'completed'

    let albums

    if (filter === 'completed') {
      albums = await getCompletedAlbums(userId)
    } else {
      albums = await getUserAlbums(userId)
    }

    return NextResponse.json({
      success: true,
      albums: albums || [],
      count: albums?.length || 0,
    })
  } catch (error) {
    console.error('Error fetching albums:', error)
    return NextResponse.json(
      { error: 'Failed to fetch albums' },
      { status: 500 }
    )
  }
}