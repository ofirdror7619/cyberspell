import { useCallback, useEffect, useRef, useState } from 'react'
import { AlertTriangle, Loader2, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react'
import { type Track } from '../config'
import wordmark from '../../assets/Cyberspell logo just text.png'
import chassis from '../../assets/cyberspell-player-chassis.png'
import { OccultSeal } from './OccultSeal'

const formatTime = (value: number) => Number.isFinite(value) ? `${Math.floor(value / 60)}:${Math.floor(value % 60).toString().padStart(2, '0')}` : '0:00'
type AudioEngine = { context: AudioContext; analyser: AnalyserNode; source: MediaElementAudioSourceNode }

export function AudioPlayer({ tracks, trackIndex, setTrackIndex }: {
  tracks: Track[]
  trackIndex: number
  setTrackIndex: (index: number) => void
}) {
  const audioRef = useRef<HTMLAudioElement>(null), canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<AudioEngine | null>(null), pendingPlayRef = useRef(false), playingRef = useRef(false)
  const [playing, setPlaying] = useState(false)
  const [current, setCurrent] = useState(0), [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(.82), [lastVolume, setLastVolume] = useState(.82)
  const [loading, setLoading] = useState(true), [error, setError] = useState('')
  const track = tracks[trackIndex]

  useEffect(() => { playingRef.current = playing }, [playing])
  useEffect(() => { if (audioRef.current) audioRef.current.volume = volume }, [volume])
  const prepareAudio = useCallback(async () => {
    const audio = audioRef.current
    if (!audio || !window.AudioContext) return
    let newContext: AudioContext | undefined
    try {
      if (engineRef.current) {
        await engineRef.current.context.resume()
        return
      }
      const context = new AudioContext()
      newContext = context
      await context.resume()
      if (context.state !== 'running' || audioRef.current !== audio || engineRef.current) {
        await context.close()
        return
      }
      const analyser = context.createAnalyser()
      analyser.fftSize = 256
      analyser.smoothingTimeConstant = .8
      analyser.connect(context.destination)
      const source = context.createMediaElementSource(audio)
      source.connect(analyser)
      engineRef.current = { context, analyser, source }
    } catch {
      // Keep native playback available when Web Audio cannot start.
      if (newContext && newContext.state !== 'closed') void newContext.close().catch(() => {})
    }
  }, [])
  const play = useCallback(async () => {
    const audio = audioRef.current
    if (!audio) return
    const source = audio.src
    setError('')
    try {
      const playback = audio.play()
      void prepareAudio()
      await playback
    } catch (reason) {
      if (audio.src !== source || (reason instanceof DOMException && reason.name === 'AbortError')) return
      setLoading(false)
      setError(audio.error ? 'AUDIO FILE UNAVAILABLE' : 'TRANSMISSION BLOCKED — PRESS PLAY')
    }
  }, [prepareAudio])
  const selectTrack = useCallback((index: number, continuePlaying = playingRef.current) => { if (!tracks.length) return; pendingPlayRef.current = continuePlaying; setTrackIndex((index + tracks.length) % tracks.length) }, [tracks.length, setTrackIndex])
  useEffect(() => { const audio = audioRef.current; if (!audio || !track) return; audio.pause(); audio.src = track.audioSrc; audio.load(); setCurrent(0); setDuration(0); setLoading(true); setError(''); if (pendingPlayRef.current) { pendingPlayRef.current = false; void play() } }, [track, play])

  useEffect(() => {
    const canvas = canvasRef.current, context = canvas?.getContext('2d'); if (!canvas || !context) return
    const data = new Uint8Array(128); let frame = 0, width = 0, height = 0
    const resize = () => { const box = canvas.getBoundingClientRect(), ratio = Math.min(devicePixelRatio || 1, 2); width = box.width; height = box.height; canvas.width = width * ratio; canvas.height = height * ratio; context.setTransform(ratio, 0, 0, ratio, 0, 0) }
    const observer = new ResizeObserver(resize); observer.observe(canvas); resize()
    const draw = () => { if (engineRef.current && playingRef.current) engineRef.current.analyser.getByteFrequencyData(data); else data.fill(18); context.clearRect(0, 0, width, height); const bars = 64, step = width / bars; for (let i = 0; i < bars; i++) { const magnitude = Math.max(2, data[Math.floor(i * data.length / bars)] / 255 * height * .85), gradient = context.createLinearGradient(0, height / 2 - magnitude, 0, height / 2 + magnitude); gradient.addColorStop(0, '#35e9ff'); gradient.addColorStop(.48, '#fff'); gradient.addColorStop(.52, '#ff2b9d'); gradient.addColorStop(1, '#ff2b9d'); context.globalAlpha = .55 + data[i] / 600; context.fillStyle = gradient; context.fillRect(i * step, (height - magnitude) / 2, Math.max(1, step - 2), magnitude) } context.globalAlpha = 1; frame = requestAnimationFrame(draw) }
    frame = requestAnimationFrame(draw); return () => { cancelAnimationFrame(frame); observer.disconnect() }
  }, [])
  useEffect(() => () => { audioRef.current?.pause(); if (engineRef.current) { engineRef.current.source.disconnect(); engineRef.current.analyser.disconnect(); void engineRef.current.context.close() } }, [])
  if (!track) return <div className="player-empty">NO AUDIO TRANSMISSIONS FOUND</div>
  const progress = duration ? Math.min(100, current / duration * 100) : 0, muted = volume === 0
  const seek = (value: number) => { if (audioRef.current) { audioRef.current.currentTime = value; setCurrent(value) } }
  const playFromPlaylist = (index: number) => {
    if (index !== trackIndex) {
      selectTrack(index, true)
    } else if (playing) {
      audioRef.current?.pause()
    } else {
      void play()
    }
  }

  return <article className={`spell-device${playing ? ' is-playing' : ''}`} aria-label={`${track.title} by ${track.artist} audio player`}>
    <audio ref={audioRef} preload="metadata" onPlay={() => { setPlaying(true); setLoading(false) }} onPause={() => setPlaying(false)} onWaiting={() => setLoading(true)} onPlaying={() => setLoading(false)} onCanPlay={() => setLoading(false)} onLoadedMetadata={e => { setDuration(e.currentTarget.duration); setLoading(false) }} onTimeUpdate={e => setCurrent(e.currentTarget.currentTime)} onError={() => { setLoading(false); setError('AUDIO FILE UNAVAILABLE') }} onEnded={() => selectTrack(trackIndex + 1, true)} />
    <img className="device-chassis" src={chassis} alt="" aria-hidden="true" />
    <div className="device-logo"><img src={wordmark} alt="CYBERSPELL" /></div>
    <section className="hologram-stage" aria-label="Current track artwork"><OccultSeal /><div className="holo-beam" aria-hidden="true" /><div className="holo-art"><img key={track.id} src={track.artwork} alt={`${track.title} cover artwork`} /></div><div className="projector-core" aria-hidden="true" /></section>
    <section className="track-console">
      <div className="track-readout"><span>NOW TRANSMITTING // {String(trackIndex + 1).padStart(2, '0')}</span><h3>{track.title}</h3><small>{track.artist}</small></div>
      <canvas ref={canvasRef} className="device-waveform" aria-label="Live audio spectrum" />
      <div className="device-timeline"><span>{formatTime(current)}</span><input aria-label="Playback position" type="range" min="0" max={duration || 0} step=".01" value={Math.min(current, duration || 0)} disabled={!duration} style={{ '--range-progress': `${progress}%` } as React.CSSProperties} onChange={e => seek(Number(e.target.value))} /><span>{formatTime(duration)}</span></div>
      <div className="console-status" role="status">{error ? <><AlertTriangle />{error}</> : loading ? <><Loader2 className="spin" />ESTABLISHING SIGNAL</> : playing ? 'TRANSMISSION ACTIVE' : 'SIGNAL READY'}</div>
    </section>
    <section className="device-playlist" aria-label="Playlist"><div className="playlist-label">SPELL ARCHIVE <span>{tracks.length.toString().padStart(2, '0')}</span></div><ol>{tracks.map((item, index) => <li key={item.id}><button className={index === trackIndex ? 'active' : ''} aria-current={index === trackIndex ? 'true' : undefined} onClick={() => playFromPlaylist(index)}><img src={item.artwork} alt="" /><span><strong>{item.title}</strong><small>{item.artist}</small></span><i>{index === trackIndex && playing ? 'Ⅱ' : '▶'}</i></button></li>)}</ol></section>
    <div className="device-controls"><button className="metal-key" onClick={() => selectTrack(trackIndex - 1)} aria-label="Previous track"><SkipBack /></button><button className="metal-key primary" onClick={() => playing ? audioRef.current?.pause() : void play()} aria-label={playing ? 'Pause' : 'Play'}>{playing ? <Pause /> : <Play />}</button><button className="metal-key" onClick={() => selectTrack(trackIndex + 1)} aria-label="Next track"><SkipForward /></button><div className="device-volume"><button onClick={() => { if (muted) setVolume(lastVolume); else { setLastVolume(volume); setVolume(0) } }} aria-label={muted ? 'Unmute' : 'Mute'}>{muted ? <VolumeX /> : <Volume2 />}</button><input aria-label="Volume" type="range" min="0" max="1" step=".01" value={volume} style={{ '--range-progress': `${volume * 100}%` } as React.CSSProperties} onChange={e => setVolume(Number(e.target.value))} /></div></div>
  </article>
}
