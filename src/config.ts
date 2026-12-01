import amonRaAudio from '../assets/Cyberspell - The Fall Of Amon Ra v12 After Mix.mp3'

export type Track = {
  id: string
  title: string
  artist: string
  audioSrc: string
}

export const tracks: Track[] = [
  { id: 'amon-ra', title: 'THE FALL OF AMON RA', artist: 'CYBERSPELL', audioSrc: amonRaAudio },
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
