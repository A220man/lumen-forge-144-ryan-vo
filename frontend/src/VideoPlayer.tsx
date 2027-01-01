import { useEffect, useState, useRef } from 'react'

export interface PlaybackResponse {
  source_id: number
  name: string
  url: string
  type: 'hls' | 'dash' | 'mp4' | 'other'
  poster_url?: string
  poster_aspect_ratio?: string | null
}

export interface VideoPlayerProps {
  sourceId: number
  autoPlay?: boolean
}

/**
 * Video player with mobile-friendly persistent controls.
 * - Controls persist on mobile (no 3s auto-hide)
 * - Picture-in-picture support
 * - Poster image with correct aspect ratio
 */
export function VideoPlayer({ sourceId, autoPlay = true }: VideoPlayerProps) {
  const [playback, setPlayback] = useState<PlaybackResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const videoRef = useRef<HTMLVideoElement>(null)
  const pipInProgress = useRef(false)

  useEffect(() => {
    async function loadPlayback() {
      try {
        const result = await import('../api/playback').then(m => m.playbackApi)
        const data = await result.getPlayback(sourceId)
        setPlayback(data)
      } catch (err) {
        console.error('Failed to load playback config:', err)
      } finally {
        setLoading(false)
      }
    }

    loadPlayback()
  }, [sourceId])

  const handlePlaying = () => {
    console.log('Video started playing')
  }

  const handlePause = () => {
    console.log('Video paused')
  }

  const requestPip = async () => {
    if (!videoRef.current || pipInProgress.current) return
    pipInProgress.current = true
    try {
      await (videoRef.current as HTMLVideoElement).requestPictureInPicture()
    } catch (err) {
      console.error('PIP request failed:', err)
    } finally {
      pipInProgress.current = false
    }
  }

  if (loading) {
    return <div style={styles.container}>Loading video...</div>
  }

  if (!playback) {
    return <div style={styles.container}>Video unavailable</div>
  }

  const styles = {
    container: {
      position: 'relative',
      width: '100%',
      maxWidth: '100%',
      background: '#000',
      overflow: 'hidden',
      borderRadius: '8px',
    },
    video: {
      width: '100%',
      height: 'auto',
      display: 'block',
    },
    poster: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'rgba(255,255,255,0.5)',
      cursor: 'pointer',
    },
    controls: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      background: 'rgba(0,0,0,0.6)',
      color: '#fff',
      padding: '0.5rem',
      fontSize: '0.875rem',
      pointerEvents: 'none', // Allow interaction with video underneath
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    pipButton: {
      marginLeft: '0.5rem',
      background: 'rgba(255,255,255,0.2)',
      border: 'none',
      borderRadius: '4px',
      color: '#fff',
      padding: '0.25rem 0.5rem',
      fontSize: '0.75rem',
      cursor: 'pointer',
    },
  }

  return (
    <div style={styles.container} onClick={togglePlay}>
      {/* Poster image with aspect ratio awareness */}
      {playback.poster_url && (
        <div style={styles.poster} 
             style={{ 
               ...styles.poster,
               backgroundImage: `url("${playback.poster_url}")`,
               aspectRatio: playback.poster_aspect_ratio || '16:9',
             }}>
          {playback.poster_aspect_ratio 
            ? ` ${playback.poster_aspect_ratio}` 
            : ''}
        </div>
      )}

      <video
        ref={videoRef}
        src={playback.url}
        type={playback.type}
        style={styles.video}
        autoPlay={autoPlay}
        playsInline
        onPlaying={handlePlaying}
        onPause={handlePause}
        muted // Required for autoplay on mobile
      />

      {/* Persistent controls - NO auto-hide */}
      <div style={styles.controls}>
        <span>
          {playback.name || `Source ${playback.source_id}`}
        </span>
        <button
          style={styles.pipButton}
          onClick={requestPip}
          title="Picture-in-Picture">
          PiP
        </button>
      </div>
    </div>
  )
}

VideoPlayer.displayName = 'VideoPlayer'
