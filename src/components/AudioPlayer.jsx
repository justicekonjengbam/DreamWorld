import { useEffect, useRef } from 'react'
import { useAudio } from '../context/AudioContext'
import './AudioPlayer.css'

function AudioPlayer({ shouldStart, isSongsPage }) {
  const audio1Ref = useRef(null)
  const audio2Ref = useRef(null)

  // Track which ambient track is active ('music1' -> 'music2')
  const activeTrackRef = useRef('music1')
  const suppressedOnSongsRef = useRef(false)
  const prevIsSongsPageRef = useRef(isSongsPage)
  const prevIsPlayingCustomRef = useRef(false)

  const { isSoundMuted, setIsSoundMuted, musicVolume, isPlayingCustom } = useAudio()
  const isSoundMutedRef = useRef(isSoundMuted)
  isSoundMutedRef.current = isSoundMuted
  const musicVolumeRef = useRef(musicVolume)
  musicVolumeRef.current = musicVolume

  // Update suppression state for Songs page:
  // Opening /songs keeps ambient music playing until the user plays a custom song.
  // If they pause a custom song on /songs, stay quiet on /songs, then resume when leaving /songs.
  if (isSongsPage !== prevIsSongsPageRef.current) {
    prevIsSongsPageRef.current = isSongsPage
    if (!isSongsPage) {
      suppressedOnSongsRef.current = false
    }
  }
  if (isPlayingCustom !== prevIsPlayingCustomRef.current) {
    if (isPlayingCustom) {
      suppressedOnSongsRef.current = false
    } else if (isSongsPage) {
      suppressedOnSongsRef.current = true
    }
    prevIsPlayingCustomRef.current = isPlayingCustom
  }

  const shouldPlayAmbient = Boolean(
    shouldStart &&
    !isPlayingCustom &&
    !(isSongsPage && suppressedOnSongsRef.current)
  )

  const shouldPlayAmbientRef = useRef(shouldPlayAmbient)
  shouldPlayAmbientRef.current = shouldPlayAmbient

  const isPlayingCustomRef = useRef(isPlayingCustom)
  isPlayingCustomRef.current = isPlayingCustom

  const isSongsPageRef = useRef(isSongsPage)
  isSongsPageRef.current = isSongsPage

  const pauseAllAmbient = () => {
    const audio1 = audio1Ref.current
    const audio2 = audio2Ref.current
    if (audio1 && !audio1.paused) audio1.pause()
    if (audio2 && !audio2.paused) audio2.pause()
  }

  const playActiveTrack = () => {
    if (!shouldPlayAmbientRef.current) return
    const audio1 = audio1Ref.current
    const audio2 = audio2Ref.current
    if (!audio1 || !audio2) return

    audio1.muted = isSoundMutedRef.current
    audio2.muted = isSoundMutedRef.current
    audio1.volume = musicVolumeRef.current
    audio2.volume = musicVolumeRef.current

    if (audio1.ended) {
      activeTrackRef.current = 'music2'
    }

    const activeAudio = activeTrackRef.current === 'music1' ? audio1 : audio2
    const otherAudio = activeTrackRef.current === 'music1' ? audio2 : audio1

    if (!otherAudio.paused) {
      otherAudio.pause()
    }

    if (activeTrackRef.current === 'music2') {
      audio2.loop = true
      if (audio2.ended) {
        audio2.currentTime = 0
      }
    }

    if (!activeAudio.paused) {
      return
    }

    activeAudio.play()
      .then(() => {
        if (!shouldPlayAmbientRef.current) {
          pauseAllAmbient()
        }
      })
      .catch(() => {
        // Autoplay blocked or aborted; user gesture & visibility listeners will retry
      })
  }

  // Register persistent audio lifecycle, error recovery, and user-gesture unlock listeners
  useEffect(() => {
    const audio1 = audio1Ref.current
    const audio2 = audio2Ref.current
    if (!audio1 || !audio2) return

    const handleMusic1End = () => {
      activeTrackRef.current = 'music2'
      audio2.loop = true
      audio2.currentTime = 0
      if (shouldPlayAmbientRef.current) {
        audio2.play()
          .then(() => {
            if (!shouldPlayAmbientRef.current) {
              pauseAllAmbient()
            }
          })
          .catch(() => {})
      }
    }

    const handleMusic1Error = () => {
      activeTrackRef.current = 'music2'
      if (shouldPlayAmbientRef.current) {
        playActiveTrack()
      }
    }

    const handleMusic2End = () => {
      audio2.loop = true
      audio2.currentTime = 0
      if (shouldPlayAmbientRef.current) {
        audio2.play().catch(() => {})
      }
    }

    const handleAudioPlay = () => {
      if (!shouldPlayAmbientRef.current) {
        pauseAllAmbient()
      }
    }

    const handleStartEvent = () => {
      shouldPlayAmbientRef.current = Boolean(
        !isPlayingCustomRef.current && !(isSongsPageRef.current && suppressedOnSongsRef.current)
      )
      playActiveTrack()
    }

    const retryIfNeeded = () => {
      if (!shouldPlayAmbientRef.current) return
      const activeAudio = activeTrackRef.current === 'music1' ? audio1 : audio2
      if (activeAudio.paused) {
        playActiveTrack()
      }
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        retryIfNeeded()
      }
    }

    audio1.addEventListener('ended', handleMusic1End)
    audio1.addEventListener('error', handleMusic1Error)
    audio2.addEventListener('ended', handleMusic2End)
    audio1.addEventListener('play', handleAudioPlay)
    audio2.addEventListener('play', handleAudioPlay)

    window.addEventListener('dw-start-ambient', handleStartEvent)
    document.addEventListener('pointerdown', retryIfNeeded, { capture: true, passive: true })
    document.addEventListener('keydown', retryIfNeeded, { capture: true, passive: true })
    document.addEventListener('click', retryIfNeeded, { capture: true, passive: true })
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      audio1.removeEventListener('ended', handleMusic1End)
      audio1.removeEventListener('error', handleMusic1Error)
      audio2.removeEventListener('ended', handleMusic2End)
      audio1.removeEventListener('play', handleAudioPlay)
      audio2.removeEventListener('play', handleAudioPlay)

      window.removeEventListener('dw-start-ambient', handleStartEvent)
      document.removeEventListener('pointerdown', retryIfNeeded, { capture: true })
      document.removeEventListener('keydown', retryIfNeeded, { capture: true })
      document.removeEventListener('click', retryIfNeeded, { capture: true })
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  // Coordinate background music with shouldStart, custom song playback, and route
  useEffect(() => {
    if (shouldPlayAmbient) {
      playActiveTrack()
    } else {
      pauseAllAmbient()
    }
  }, [shouldPlayAmbient])

  // Update music mute & volume state when isSoundMuted or musicVolume changes
  useEffect(() => {
    const audio1 = audio1Ref.current
    const audio2 = audio2Ref.current
    if (!audio1 || !audio2) return

    audio1.muted = isSoundMuted
    audio2.muted = isSoundMuted
    audio1.volume = musicVolume
    audio2.volume = musicVolume

    if (!isSoundMuted && shouldPlayAmbientRef.current) {
      const activeAudio = activeTrackRef.current === 'music1' ? audio1 : audio2
      if (activeAudio.paused) {
        playActiveTrack()
      }
    }
  }, [isSoundMuted, musicVolume])

  const toggleMute = () => {
    setIsSoundMuted(!isSoundMuted)
  }

  return (
    <>
      <audio ref={audio1Ref} src="/Music1.mp3" preload="auto" playsInline></audio>
      <audio ref={audio2Ref} src="/Music2.mp3" preload="auto" loop playsInline></audio>

      {!isSongsPage && (
        <div className="audio-controls">
          <button
            onClick={toggleMute}
            className="audio-btn"
            aria-label={isSoundMuted ? 'Unmute all sounds' : 'Mute all sounds'}
          >
            {isSoundMuted ? '🔇' : '🔊'}
          </button>
        </div>
      )}
    </>
  )
}

export default AudioPlayer
