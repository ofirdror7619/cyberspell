import { useEffect, useMemo, useRef, useState } from 'react'
import { Pause, Play, Volume2, VolumeX } from 'lucide-react'
import type { Track } from '../config'

const formatTime = (time: number) => Number.isFinite(time) ? `${Math.floor(time / 60)}:${Math.floor(time % 60).toString().padStart(2, '0')}` : '0:00'

export function AudioPlayer({ track }: { track: Track }) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [current, setCurrent] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(.8)
  const bars = useMemo(() => Array.from({ length: 48 }, (_, i) => 18 + ((i * 31) % 54)), [])
  const available = Boolean(track.audioSrc)

  useEffect(() => { if (audioRef.current) audioRef.current.volume = volume }, [volume])
  const toggle = () => {
    if (!available || !audioRef.current) return
    if (playing) audioRef.current.pause(); else void audioRef.current.play()
  }

  return <div className="player-shell" aria-label={`${track.title} audio player`}>
    {track.audioSrc && <audio ref={audioRef} src={track.audioSrc} preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} onTimeUpdate={e => setCurrent(e.currentTarget.currentTime)} onLoadedMetadata={e => setDuration(e.currentTarget.duration)} />}
    <div className="visualizer" aria-hidden="true">
      {bars.map((height, i) => <span key={i} className={playing ? 'bar active' : 'bar'} style={{ '--bar-h': `${height}%`, '--bar-delay': `${(i % 7) * -0.09}s` } as React.CSSProperties} />)}
    </div>
    {!available && <div className="preview-state"><span>PREVIEW SIGNAL PENDING</span><small>Audio will unlock when the transmission is ready.</small></div>}
    <div className="player-controls">
      <button className="play-button" onClick={toggle} disabled={!available} aria-label={playing ? 'Pause' : 'Play'}>{playing ? <Pause /> : <Play />}</button>
      <span className="time">{formatTime(current)}</span>
      <input aria-label="Playback position" className="range progress" type="range" min="0" max={duration || 100} value={current} disabled={!available} onChange={e => { if (audioRef.current) audioRef.current.currentTime = Number(e.target.value) }} />
      <span className="time">{formatTime(duration)}</span>
      <div className="volume-control">{volume === 0 ? <VolumeX /> : <Volume2 />}<input aria-label="Volume" className="range volume" type="range" min="0" max="1" step="0.01" value={volume} onChange={e => setVolume(Number(e.target.value))} /></div>
    </div>
  </div>
}
