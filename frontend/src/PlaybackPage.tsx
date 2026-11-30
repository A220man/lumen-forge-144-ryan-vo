import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { playbackApi, PlaybackResponse, SourceType } from '../api/playback'

interface PlaybackPlayerProps {
  sourceId?: string
}

function PlaybackPlayer({ sourceId }: PlaybackPlayerProps) {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [playback, setPlayback] = useState<PlaybackResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    async function loadPlayback() {
      try {
        const data = await playbackApi.getPlayback(Number(id))
        setPlayback(data)
      } catch (err: any) {
        setError(err instanceof Error ? err.message : 'Unknown error')
      } finally {
        setLoading(false)
      }
    }
    loadPlayback()
  }, [id])

  if (loading) return <div>Loading playback...</div>
  if (error) return <div style={{color: 'red'}}>{error}</div>
  if (!playback) {
    navigate('/', { replace: true })
    return null
  }

  const handlePipClick = async () => {
    try {
      const videoElement = document.querySelector('video') as HTMLVideoElement | null
      if (videoElement) {
        await videoElement.requestPictureInPicture()
      }
    } catch (e) {
      console.error('PiP failed:', e)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem',
      background: '#0d0d0d',
      color: '#fff',
    }}>
      <h2>{playback.name} ({playback.type})</h2>

      {/* Poster image with correct aspect ratio */}
      <div style={{
        position: 'relative',
        width: '100%',
        maxWidth: '640px',
        aspectRatio: '16 / 9',
        background: '#000',
        marginBottom: '1rem',
        overflow: 'hidden',
      }}>
        {playback.poster_url && (
          <img
            src={playback.poster_url}
            alt={playback.name}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
        )}
        <button
          onClick={handlePipClick}
          style={{
            position: 'absolute',
            top: '8px',
            right: '8px',
            background: 'rgba(0,0,0,0.6)',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            padding: '4px 8px',
            fontSize: '12px',
            cursor: 'pointer',
            zIndex: 10,
          }}
        >
          PiP
        </button>
      </div>

      {/* Video player with mobile-friendly controls */}
      <div style={{ width: '100%', maxWidth: '640px' }}>
        {playback.type === 'hls' ? (
          <video
            controls
            playsInline
            style={{
              width: '100%',
              background: '#000',
            }}
            onLoadedData={() => setLoading(false)}
          >
            <source
              src={playback.url}
              type="application/x-mpegURL"
            />
            Your browser does not support HTML5 video.
          </video>
        ) : (
          <video
            controls
            playsInline
            style={{
              width: '100%',
              background: '#000',
            }}
          >
            <source
              src={playback.url}
              type={playback.type === 'dash' ? 'application/dash+xml' : 'video/mp4'}
            />
            Your browser does not support HTML5 video.
          </video>
        )}
      </div>

      {/* Mobile control hint */}
      <p style={{
        marginTop: '1rem',
        fontSize: '0.875rem',
        color: '#aaa',
      }}>
        Tip: Controls persist on mobile — tap to show/hide. PiP available.
      </p>
    </div>
  )
}

export default PlaybackPlayer
