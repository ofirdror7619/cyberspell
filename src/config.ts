export type Track = { title: string; status: string; audioSrc?: string; year: string }

export const tracks: Track[] = [
  { title: 'BREAKING THE PATTERN', status: 'IN PRODUCTION', year: 'TRANSMISSION 001' },
]

export const socialLinks = {
  spotify: '', youtube: '', bandcamp: '', soundcloud: '', instagram: '', email: '',
} as const

export const navItems = [
  { label: 'Home', href: '#home' }, { label: 'Cybermancy', href: '#music' },
  { label: 'The Project', href: '#project' }, { label: 'Contact', href: '#contact' },
]
