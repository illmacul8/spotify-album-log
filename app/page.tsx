'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

export default function Home() {
  const searchParams = useSearchParams()
  const error = searchParams.get('error')

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-green-900 to-gray-900">
      <div className="text-center">
        <h1 className="text-5xl font-bold mb-4">🎵 Album Tracker</h1>
        <p className="text-xl text-gray-300 mb-8 max-w-md">
          Automatically track and display the albums you listen to on Spotify
        </p>

        {error && (
          <div className="bg-red-500 text-white p-4 rounded-lg mb-6 max-w-md">
            <p>Error: {error}</p>
          </div>
        )}

        <div className="space-y-4">
          <p className="text-gray-400 mb-6">Login with Spotify to get started</p>
          <Link
            href="/api/auth/spotify/login"
            className="inline-block bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-8 rounded-full transition duration-200"
          >
            Connect with Spotify
          </Link>
        </div>

        <div className="mt-12 text-gray-400 text-sm">
          <p>📊 Track your album listening</p>
          <p>📈 See completion percentages</p>
          <p>🎸 View your yearly albums</p>
        </div>
      </div>
    </div>
  )
}