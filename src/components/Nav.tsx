import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { navItems } from '../config'

export function Nav({ activeSection, onSignal }: {
  activeSection: string
  onSignal: (href: string, source: HTMLElement) => void
}) {
  const [open, setOpen] = useState(false)
  return <header className="site-header">
    <a className="brand" href="#home" aria-label="Cyberspell home">CYB<span>Ξ</span>RSP<span>Ξ</span>LL</a>
    <button className="menu-toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle navigation">{open ? <X /> : <Menu />}</button>
    <nav className={open ? 'nav-links open' : 'nav-links'} aria-label="Primary navigation">
      {navItems.map((item, index) => <a key={item.href} href={item.href} aria-current={item.href === activeSection ? 'location' : undefined} onClick={event => {
        if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
          onSignal(item.href, event.currentTarget.querySelector('i') ?? event.currentTarget)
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
