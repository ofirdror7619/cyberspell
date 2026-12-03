import amonRaAudio from '../assets/Cyberspell - The Fall Of Amon Ra v12 After Mix.mp3'
import downwardAudio from '../assets/Cyberspell - Downward Spiral To Hell v12.mp3'
import amonRaArtwork from '../assets/The Fall Of Amon Ra Cover Photo.png'
import downwardArtwork from '../assets/Downward Spiral To Hell Cover Photo.png'
import amonRaRitual from './rituals/amon-ra.txt?raw'
import downwardRitual from './rituals/downward-spiral.txt?raw'

export type Track = {
  id: string
  title: string
  artist: string
  audioSrc: string
  artwork: string
  ritualText?: string
}

export const tracks: Track[] = [
  { id: 'amon-ra', title: 'THE FALL OF AMON RA', artist: 'CYBERSPELL', audioSrc: amonRaAudio, artwork: amonRaArtwork, ritualText: amonRaRitual },
  { id: 'downward-spiral', title: 'DOWNWARD SPIRAL TO HELL', artist: 'CYBERSPELL', audioSrc: downwardAudio, artwork: downwardArtwork, ritualText: downwardRitual },
]

export const terminology = {
  archive: 'SPELL ARCHIVE', terminal: 'TRANSMISSION TERMINAL', sequence: 'SPELL SEQUENCE',
  sequenceIndex: 'SEQUENCE INDEX', newlyDecoded: 'NEWLY DECODED SPELL',
  initiate: 'INITIATE TRANSMISSION', suspend: 'SUSPEND TRANSMISSION', resume: 'RESUME TRANSMISSION',
  inProgress: 'SPELL IN PROGRESS',
  status: {
    ready: 'DECRYPTION COMPLETE // READY TO TRANSMIT', loading: 'ESTABLISHING TRANSMISSION',
    playing: 'SPELL TRANSMISSION ACTIVE', paused: 'TRANSMISSION SUSPENDED',
    completed: 'TRANSMISSION COMPLETE', error: 'TRANSMISSION FAILED',
  },
} as const

export const formatSequenceIdentifier = (index: number) =>
  `DECODED SPELL SEQUENCE // ${String(index + 1).padStart(3, '0')}`

export const socialLinks = {
  spotify: '', youtube: '', bandcamp: '', soundcloud: '', instagram: '', email: '',
} as const

export const navItems = [
  { label: 'Home', href: '#home' }, { label: terminology.archive, href: '#music' },
  { label: 'The Project', href: '#project' }, { label: 'Contact', href: '#contact' },
]
