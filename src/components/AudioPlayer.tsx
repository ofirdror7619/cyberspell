import { useCallback, useEffect, useRef, useState } from 'react'
import { AlertTriangle, Loader2, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react'
import { formatSequenceIdentifier, terminology, type Track } from '../config'

const formatTime = (time: number) => Number.isFinite(time) ? `${Math.floor(time / 60)}:${Math.floor(time % 60).toString().padStart(2, '0')}` : '0:00'
type AudioEngine = { context: AudioContext; analyser: AnalyserNode; source: MediaElementAudioSourceNode }

export function AudioPlayer({ tracks }: { tracks: Track[] }) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<AudioEngine | null>(null)
  const pendingPlayRef = useRef(false)
  const playingRef = useRef(false)
  const [trackIndex, setTrackIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [current, setCurrent] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(.82)
  const [lastVolume, setLastVolume] = useState(.82)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [hasStarted, setHasStarted] = useState(false)
  const [completed, setCompleted] = useState(false)
  const track = tracks[trackIndex]

  useEffect(() => { playingRef.current = playing }, [playing])
  useEffect(() => { if (audioRef.current) audioRef.current.volume = volume }, [volume])

  const prepareAudio = useCallback(async () => {
    const audio = audioRef.current
    if (!audio) return false
    try {
      if (!engineRef.current) {
        const context = new AudioContext()
        const analyser = context.createAnalyser()
        analyser.fftSize = 256
        analyser.smoothingTimeConstant = .78
        const source = context.createMediaElementSource(audio)
        source.connect(analyser)
        analyser.connect(context.destination)
        engineRef.current = { context, analyser, source }
      }
      if (engineRef.current.context.state === 'suspended') await engineRef.current.context.resume()
      return true
    } catch {
      setError('Audio engine could not initialize')
      return false
    }
  }, [])

  const play = useCallback(async () => {
    const audio = audioRef.current
    if (!audio || !track) return
    setError('')
    if (!await prepareAudio()) return
    try { await audio.play() } catch { setError('Playback was blocked. Press play to retry.') }
  }, [prepareAudio, track])

  const toggle = () => {
    const audio = audioRef.current
    if (!audio) return
    if (playing) audio.pause()
    else void play()
  }

  const selectTrack = (nextIndex: number, continuePlaying = playingRef.current) => {
    if (tracks.length < 2) return
    pendingPlayRef.current = continuePlaying
    setTrackIndex((nextIndex + tracks.length) % tracks.length)
  }

  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !track) return
    audio.pause()
    audio.src = track.audioSrc
    audio.load()
    setCurrent(0)
    setDuration(0)
    setLoading(true)
    setError('')
    setHasStarted(false)
    setCompleted(false)
    if (pendingPlayRef.current) {
      pendingPlayRef.current = false
      void play()
    }
  }, [track, play])

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const barCount = 54
    const display = new Float32Array(barCount)
    const frequencyData = new Uint8Array(128)
    let width = 0
    let height = 0
    let frame = 0
    const resize = () => {
      const bounds = canvas.getBoundingClientRect()
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = bounds.width
      height = bounds.height
      canvas.width = Math.max(1, Math.round(width * ratio))
      canvas.height = Math.max(1, Math.round(height * ratio))
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()
    const draw = () => {
      const analyser = engineRef.current?.analyser
      if (analyser && playingRef.current) analyser.getByteFrequencyData(frequencyData)
      context.clearRect(0, 0, width, height)
      const gap = Math.max(2, width * .0028)
      const barWidth = Math.max(1, (width - gap * (barCount - 1)) / barCount)
      let bassEnergy = 0
      for (let i = 0; i < barCount; i++) {
        const curve = Math.pow(i / (barCount - 1), 1.65)
        const bin = Math.min(frequencyData.length - 1, Math.floor(curve * frequencyData.length))
        const target = playingRef.current ? frequencyData[bin] / 255 : 0
        const response = target > display[i] ? (i < 12 ? .58 : .42) : (reducedMotion ? .22 : .075)
        display[i] += (target - display[i]) * response
        if (i < 10) bassEnergy += display[i] / 10
        const barHeight = 3 + display[i] * (height - 7) * (i < 10 ? 1.08 : .92)
        const x = i * (barWidth + gap)
        const gradient = context.createLinearGradient(0, height, 0, height - barHeight)
        gradient.addColorStop(0, '#35e9ff')
        gradient.addColorStop(.72, '#5fe6ff')
        gradient.addColorStop(1, i < 15 ? '#ff2b9d' : '#9c56d9')
        context.fillStyle = gradient
        context.globalAlpha = .32 + display[i] * .68
        context.fillRect(x, height - barHeight, barWidth, barHeight)
      }
      context.globalAlpha = .15 + bassEnergy * .18
      context.fillStyle = '#35e9ff'
      context.fillRect(0, height - 1, width, 1)
      context.globalAlpha = 1
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(frame); observer.disconnect() }
  }, [])

  useEffect(() => () => {
    audioRef.current?.pause()
    if (engineRef.current) {
      engineRef.current.source.disconnect()
      engineRef.current.analyser.disconnect()
      void engineRef.current.context.close()
      engineRef.current = null
    }
  }, [])

  if (!track) return <div className="player-empty">NO AUDIO TRANSMISSIONS FOUND</div>
  const muted = volume === 0
  const progress = duration ? Math.min(100, current / duration * 100) : 0
  const playerStatus = error ? terminology.status.error
    : loading ? terminology.status.loading
    : playing ? terminology.status.playing
    : completed ? terminology.status.completed
    : hasStarted ? terminology.status.paused
    : terminology.status.ready
  const primaryAction = playing ? terminology.suspend : hasStarted ? terminology.resume : terminology.initiate

  return <article className={`audio-terminal${playing ? ' is-playing' : ''}`} aria-label={`${track.title} by ${track.artist} audio player`}>
    <audio ref={audioRef} preload="metadata" onPlay={() => { setPlaying(true); setHasStarted(true); setCompleted(false); setLoading(false) }} onPause={() => setPlaying(false)} onWaiting={() => setLoading(true)} onPlaying={() => setLoading(false)} onCanPlay={() => setLoading(false)} onLoadedMetadata={event => { setDuration(event.currentTarget.duration); setLoading(false) }} onDurationChange={event => setDuration(event.currentTarget.duration)} onTimeUpdate={event => setCurrent(event.currentTarget.currentTime)} onError={() => { setLoading(false); setError('Audio file unavailable') }} onEnded={() => { setPlaying(false); setCompleted(true); if (tracks.length > 1) selectTrack(trackIndex + 1, true) }} />

    <div className="terminal-header">
      <span>{terminology.terminal}</span>
      <span className="terminal-sequence">{terminology.inProgress}</span>
      <span className={`signal-state${playing ? ' active' : ''}`}><i />{playerStatus}</span>
    </div>
    <div className="terminal-display">
      <div className="track-identity"><span>{formatSequenceIdentifier(trackIndex)}</span><h3>{track.title}</h3><p>Artist: {track.artist}</p></div>
      <div className="spectrum-module">
        <div className="spectrum-label"><span>FREQUENCY ANALYSIS</span><span>20 HZ — 20 KHZ</span></div>
        <canvas ref={canvasRef} className="spectrum-canvas" aria-hidden="true" />
        <div className="frequency-scale" aria-hidden="true"><span>20</span><span>80</span><span>320</span><span>1.2K</span><span>5K</span><span>20K</span></div>
      </div>
    </div>
    <div className="transport-readout" role="status" aria-live="polite">
      {error ? <span className="player-error" title={error}><AlertTriangle />{playerStatus}</span> : loading ? <span className="player-loading"><Loader2 />{playerStatus}</span> : <span className="sr-only">{playerStatus}</span>}
    </div>
    <div className="timeline">
      <span className="time">{formatTime(current)}</span>
      <input aria-label="Playback position" className="range progress" style={{ '--range-progress': `${progress}%` } as React.CSSProperties} type="range" min="0" max={duration || 0} step="0.01" value={Math.min(current, duration || 0)} disabled={!duration || Boolean(error)} onChange={event => { if (audioRef.current) { audioRef.current.currentTime = Number(event.target.value); setCurrent(Number(event.target.value)) } }} />
      <span className="time">{formatTime(duration)}</span>
    </div>
    <div className="player-controls">
      <div className="transport-controls">
        <button className="hardware-button" onClick={() => selectTrack(trackIndex - 1)} disabled={tracks.length < 2} aria-label="Previous track"><SkipBack /></button>
        <button className="play-button" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'} title={primaryAction}>{playing ? <Pause /> : <Play />}</button>
        <button className="hardware-button" onClick={() => selectTrack(trackIndex + 1)} disabled={tracks.length < 2} aria-label="Next track"><SkipForward /></button>
      </div>
      <div className="volume-control">
        <button className="volume-button" aria-label={muted ? 'Unmute' : 'Mute'} onClick={() => { if (muted) setVolume(lastVolume || .82); else { setLastVolume(volume); setVolume(0) } }}>{muted ? <VolumeX /> : <Volume2 />}</button>
        <input aria-label="Volume" className="range volume" style={{ '--range-progress': `${volume * 100}%` } as React.CSSProperties} type="range" min="0" max="1" step="0.01" value={volume} onChange={event => setVolume(Number(event.target.value))} />
        <span>{Math.round(volume * 100).toString().padStart(2, '0')}</span>
      </div>
    </div>
    {tracks.length > 1 && <div className="player-playlist"><p>{terminology.sequenceIndex}</p><ol aria-label="Playlist">{tracks.map((item, index) => <li key={item.id}><button className={index === trackIndex ? 'active' : ''} onClick={() => selectTrack(index, playing)}><span>{String(index + 1).padStart(3, '0')}</span><strong>{item.title}</strong><small>{item.artist}</small></button></li>)}</ol></div>}
  </article>
}
