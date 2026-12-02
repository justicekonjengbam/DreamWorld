import { useCallback } from 'react'
import { useLocation } from 'react-router-dom'
import { useAudio } from '../context/AudioContext'

let sharedAudioCtx = null
let cachedButtonBuffer = null
let bufferLoadPromise = null

const loadButtonBuffer = (ctx) => {
  if (cachedButtonBuffer) return Promise.resolve(cachedButtonBuffer)
  if (!bufferLoadPromise) {
    bufferLoadPromise = fetch('/ButtonAudio.mp3')
      .then(res => res.arrayBuffer())
      .then(arr => ctx.decodeAudioData(arr))
      .then(decoded => {
        cachedButtonBuffer = decoded
        return decoded
      })
      .catch(() => {
        bufferLoadPromise = null
        return null
      })
  }
  return bufferLoadPromise
}

export const playButtonClickSound = (volume = 0.7) => {
  const clampedVol = Math.max(0, Math.min(1, Number(volume) || 0))
  if (clampedVol <= 0) return

  const AudioCtx = window.AudioContext || window.webkitAudioContext
  if (AudioCtx) {
    try {
      if (!sharedAudioCtx) {
        sharedAudioCtx = new AudioCtx()
      }
      if (sharedAudioCtx.state === 'suspended') {
        sharedAudioCtx.resume().catch(() => {})
      }

      if (cachedButtonBuffer) {
        const source = sharedAudioCtx.createBufferSource()
        const gain = sharedAudioCtx.createGain()
        source.buffer = cachedButtonBuffer
        gain.gain.value = clampedVol
        source.connect(gain)
        gain.connect(sharedAudioCtx.destination)
        source.start(0)
        return
      }

      // Warm up buffer in the background for subsequent clicks
      loadButtonBuffer(sharedAudioCtx).then((buffer) => {
        if (buffer && sharedAudioCtx && sharedAudioCtx.state === 'running') {
          const source = sharedAudioCtx.createBufferSource()
          const gain = sharedAudioCtx.createGain()
          source.buffer = buffer
          gain.gain.value = clampedVol
          source.connect(gain)
          gain.connect(sharedAudioCtx.destination)
          source.start(0)
        }
      })
      return
    } catch {
      // Fall back to HTMLAudioElement below
    }
  }

  const audio = new Audio('/ButtonAudio.mp3')
  audio.volume = clampedVol
  audio.play().catch(() => {})
}

export const useButtonSound = () => {
  const { isSoundMuted, buttonVolume } = useAudio() || { isSoundMuted: false, buttonVolume: 0.7 }
  const location = useLocation()

  const playSound = useCallback((e) => {
    if (e) {
      if (e._soundPlayed) return
      e._soundPlayed = true
    }
    // Block button sound on Songs page
    if (location.pathname === '/songs') return
    if (isSoundMuted || buttonVolume <= 0) return

    playButtonClickSound(buttonVolume)
  }, [isSoundMuted, buttonVolume, location.pathname])

  return playSound
}
