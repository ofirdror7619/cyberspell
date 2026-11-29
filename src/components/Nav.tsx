import { useState, type MouseEvent } from 'react'
import { Menu, X } from 'lucide-react'
import { navItems } from '../config'

export function Nav({ activeSection, onSignal }: {
  activeSection: string
  onSignal: (href: string, source: HTMLElement) => void
}) {
  const [open, setOpen] = useState(false)
  const homeUrl = window.location.pathname + window.location.search
  const goHome = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    if (window.location.hash) window.history.pushState(null, '', homeUrl)
    window.scrollTo({ top: 0 })
  }
  return <header className="site-header">
    <a className="brand" href={homeUrl} aria-label="Cyberspell home" onClick={event => {
      if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) goHome(event)
      setOpen(false)
    }} onPointerMove={event => {
      if (event.pointerType !== 'mouse') return
      const bounds = event.currentTarget.getBoundingClientRect()
      event.currentTarget.style.setProperty('--foil-x', `${100 * (event.clientX - bounds.left) / bounds.width}%`)
      event.currentTarget.style.setProperty('--foil-y', `${100 * (event.clientY - bounds.top) / bounds.height}%`)
    }}>CYB<span>Ξ</span>RSP<span>Ξ</span>LL</a>
    <button className="menu-toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle navigation">{open ? <X /> : <Menu />}</button>
    <nav className={open ? 'nav-links open' : 'nav-links'} aria-label="Primary navigation">
      {navItems.map((item, index) => <a key={item.href} href={item.href === '#home' ? homeUrl : item.href} aria-current={item.href === activeSection ? 'location' : undefined} onClick={event => {
        if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
          onSignal(item.href, event.currentTarget.querySelector('i') ?? event.currentTarget)
          if (item.href === '#home') goHome(event)
        }
        setOpen(false)
      }}>
        <i aria-hidden="true" />
        <span>{item.label}</span>
        <small aria-hidden="true">0{index + 1}</small>
      </a>)}
    </nav>
  </header>
}
