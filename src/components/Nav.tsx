import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { navItems } from '../config'

export function Nav() {
  const [open, setOpen] = useState(false)
  return <header className="site-header">
    <a className="brand" href="#home" aria-label="Cyberspell home">CYB<span>Ξ</span>RSP<span>Ξ</span>LL</a>
    <button className="menu-toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle navigation">{open ? <X /> : <Menu />}</button>
    <nav className={open ? 'nav-links open' : 'nav-links'} aria-label="Primary navigation">
      {navItems.map(item => <a key={item.href} href={item.href} onClick={() => setOpen(false)}>{item.label}</a>)}
    </nav>
  </header>
}
