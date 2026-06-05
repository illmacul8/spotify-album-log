'use client'

import { useEffect, useState } from 'react'

interface Album {
  id: string
  spotify_album_id: string
  album_name: string
  artist: string
  image_url?: string
  completion_percentage: number
  is_completed: boolean
  last_played_at: string
}

export default function Dashboard() {
  const [currentAlbum, setCurrentAlbum] = useState<any>(null)
  const [albums, setAlbums] = useState<Album[]>([])
  const [completedAlbums, setCompletedAlbums] = useState<Album[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'current' | 'all' | 'completed'>('current')

  // Poll Spotify every 10 seconds for currently playing
  useEffect(() => {
    const pollCurrentlyPlaying = async () => {
      try {
        const response = await fetch('/api/nowplaying')
        const data = await response.json()
        
        if (data.album) {
          setCurrentAlbum(data.album)
        }
      } catch (err) {
        console.error('Error polling:', err)
      }
    }

    pollCurrentlyPlaying()
    const interval = setInterval(pollCurrentlyPlaying, 10000)

    return () => clearInterval(interval)
  }, [])

  // Fetch all albums
  useEffect(() => {
    const fetchAlbums = async () => {
      try {
        setLoading(true)
        const response = await fetch('/api/albums?filter=all')
        const data = await response.json()
        setAlbums(data.albums || [])

        const completedResponse = await fetch('/api/albums?filter=completed')
        const completedData = await completedResponse.json()
        setCompletedAlbums(completedData.albums || [])
      } catch (err) {
        setError('Failed to fetch albums')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchAlbums()
    const interval = setInterval(fetchAlbums, 30000) // Refresh every 30 seconds

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-5xl font-bold mb-2">🎵 Your Album Tracker</h1>
          <p className="text-gray-400">Track albums you listen to on Spotify automatically</p>
        </div>

        {error && (
          <div className="bg-red-500/20 border border-red-500 text-red-200 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Current Album Section */}
        {currentAlbum && (
          <div className="mb-12 bg-gradient-to-r from-green-500/10 to-blue-500/10 border border-green-500/30 rounded-xl p-8">
            <h2 className="text-2xl font-bold mb-6">🎧 Now Playing</h2>
            <div className="flex gap-8 items-center">
              {currentAlbum.image && (
                <img
                  src={currentAlbum.image}
                  alt={currentAlbum.name}
                  className="w-48 h-48 rounded-lg shadow-lg"
                />
              )}
              <div className="flex-1">
                <h3 className="text-3xl font-bold mb-2">{currentAlbum.name}</h3>
                <p className="text-xl text-gray-300 mb-4">{currentAlbum.artist}</p>
                
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-300">
                      Track {currentAlbum.currentTrack} of {currentAlbum.totalTracks}
                    </span>
                    <span className="text-2xl font-bold text-green-400">
                      {currentAlbum.completionPercentage}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-3">
                    <div
                      className="bg-gradient-to-r from-green-500 to-blue-500 h-3 rounded-full transition-all duration-300"
                      style={{ width: `${currentAlbum.completionPercentage}%` }}
                    ></div>
                  </div>
                </div>

                {currentAlbum.isCompleted && (
                  <div className="inline-block bg-green-500 text-white px-4 py-2 rounded-full font-bold">
                    ✓ Album Completed!
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {!currentAlbum && !loading && (
          <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-8 mb-12 text-center">
            <p className="text-gray-400">Start playing an album on Spotify to see it here</p>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b border-gray-700">
          <button
            onClick={() => setActiveTab('current')}
            className={`px-6 py-3 font-semibold transition-colors ${
              activeTab === 'current'
                ? 'text-green-400 border-b-2 border-green-400'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            In Progress ({albums.filter(a => !a.is_completed).length})
          </button>
          <button
            onClick={() => setActiveTab('completed')}
            className={`px-6 py-3 font-semibold transition-colors ${
              activeTab === 'completed'
                ? 'text-green-400 border-b-2 border-green-400'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Completed ({completedAlbums.length})
          </button>
          <button
            onClick={() => setActiveTab('all')}
            className={`px-6 py-3 font-semibold transition-colors ${
              activeTab === 'all'
                ? 'text-green-400 border-b-2 border-green-400'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            All ({albums.length})
          </button>
        </div>

        {/* Albums Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            <p className="text-gray-400">Loading albums...</p>
          ) : activeTab === 'current' ? (
            albums.filter(a => !a.is_completed).length > 0 ? (
              albums.filter(a => !a.is_completed).map((album) => (
                <AlbumCard key={album.id} album={album} />
              ))
            ) : (
              <p className="text-gray-400 col-span-full">No albums in progress</p>
            )
          ) : activeTab === 'completed' ? (
            completedAlbums.length > 0 ? (
              completedAlbums.map((album) => (
                <AlbumCard key={album.id} album={album} />
              ))
            ) : (
              <p className="text-gray-400 col-span-full">No completed albums yet this year</p>
            )
          ) : (
            albums.length > 0 ? (
              albums.map((album) => (
                <AlbumCard key={album.id} album={album} />
              ))
            ) : (
              <p className="text-gray-400 col-span-full">No albums tracked yet</p>
            )
          )}
        </div>
      </div>
    </div>
  )
}

function AlbumCard({ album }: { album: Album }) {
  return (
    <div className="bg-gray-800 rounded-lg overflow-hidden hover:shadow-xl transition-shadow">
      {album.image_url && (
        <img
          src={album.image_url}
          alt={album.album_name}
          className="w-full h-48 object-cover"
        />
      )}
      <div className="p-4">
        <h3 className="font-bold text-lg mb-1 line-clamp-2">{album.album_name}</h3>
        <p className="text-gray-400 text-sm mb-3 line-clamp-1">{album.artist}</p>

        {!album.is_completed && (
          <div className="mb-3">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs text-gray-400">Progress</span>
              <span className="text-sm font-bold text-green-400">
                {album.completion_percentage}%
              </span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div
                className="bg-green-500 h-2 rounded-full transition-all"
                style={{ width: `${album.completion_percentage}%` }}
              ></div>
            </div>
          </div>
        )}

        {album.is_completed && (
          <div className="bg-green-500/20 border border-green-500/50 text-green-400 text-xs px-3 py-1 rounded-full font-semibold inline-block">
            ✓ Completed
          </div>
        )}
      </div>
    </div>
  )
}