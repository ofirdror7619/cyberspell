import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Camera, Mail, Music2, Radio, Video } from 'lucide-react'
import { AudioPlayer } from './components/AudioPlayer'
import { AmbientSymbols } from './components/AmbientSymbols'
import { Nav } from './components/Nav'
import { NavigationSignal, type Signal } from './components/NavigationSignal'
import { navItems, socialLinks, tracks } from './config'
import cyberspellFigure from '../assets/Cyberspell Figure.png'
import cyberspellWordmark from '../assets/Cyberspell logo just text.png'

const reveal = { initial: { opacity: 0, y: 28 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: .2 }, transition: { duration: .7 } }
const iconMap = { spotify: Music2, youtube: Video, bandcamp: Radio, soundcloud: Radio, instagram: Camera, email: Mail }

export function App() {
  const [artLoaded, setArtLoaded] = useState(false)
  const [activeSection, setActiveSection] = useState('#home')
  const [signal, setSignal] = useState<Signal | null>(null)
  const activeSocials = Object.entries(socialLinks).filter(([, url]) => Boolean(url))

  const needsSignal = signal === null
  useEffect(() => {
    const sections = navItems.map(({ href }) => document.getElementById(href.slice(1)))
    let frame = 0
    const update = () => {
      frame = 0
      const marker = window.innerHeight * .36
      const active = sections.reduce((current, section, index) =>
        section && section.getBoundingClientRect().top <= marker ? navItems[index].href : current,
      navItems[0].href)
      setActiveSection(active)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    window.addEventListener('hashchange', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('hashchange', schedule)
    }
  }, [])

  useEffect(() => {
    const sync = () => {
      const led = document.querySelector('.nav-links [aria-current="location"] i')?.getBoundingClientRect()
      const origin = led?.width ? led : document.querySelector('.menu-toggle')?.getBoundingClientRect()
      if (!origin?.width) return
      setSignal(current => current && !current.idle
        ? current
        : { href: activeSection, x: origin.left + origin.width / 2, y: origin.top + origin.height / 2, startScroll: window.scrollY, idle: true })
    }
    sync()
    window.addEventListener('resize', sync)
    return () => window.removeEventListener('resize', sync)
  }, [activeSection, needsSignal])

  return <div className="app-shell">
    <div className="scanlines" aria-hidden="true" /><div className="particles" aria-hidden="true" />
    <AmbientSymbols />
    <Nav activeSection={activeSection} onSignal={(href, source) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const bounds = source.getBoundingClientRect()
      setSignal({ href, x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2, startScroll: window.scrollY })
    }} />
    {signal && <NavigationSignal signal={signal} onFinish={() => setSignal(null)} />}
    <div className="section-rail" aria-hidden="true">
      {navItems.map(({ href }) => <span key={href} className={href === activeSection ? 'is-active' : undefined} />)}
    </div>
    <main>כ
      <section id="home" className="hero">
        <div className={artLoaded ? 'hero-art-wrap is-powered' : 'hero-art-wrap'}>
          <div className="image-glow" />
          <span className="hero-power-line" aria-hidden="true" />
          <div className="hero-spell-rings" aria-hidden="true"><span /><span /></div>
          <img
            className="hero-art"
            src="/cyberspell-artwork.png"
            alt="Cyberspell cybernetic jackal artwork surrounded by a luminous magical circle"
            onLoad={() => setArtLoaded(true)}
          />
        </div>
        <motion.div className="hero-copy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .35, duration: 1 }}>
          <p className="eyebrow">DARK SYNTH // CYBERPUNK // TRANSMISSION 001</p>
          <h1>ARCANE SORCERY.<br /><span>FUTURE TECHNOLOGY.</span></h1>
          <p className="hero-mantra">Break the Code. Break the Cycle. Break the Pattern.</p>
          <a className="primary-cta" href="#project">EXPLORE THE PROJECT</a>
        </motion.div>
        <div className="hero-index" aria-hidden="true">33.0138° N / SIGNAL ACTIVE</div>
      </section>

      <section id="music" className="section music-section">
        <motion.div {...reveal}>
          <div className="section-heading"><p className="eyebrow">LATEST TRANSMISSION</p><h2>CYBERMANCY</h2><span className="signal-line" /></div>
          {tracks.map(track => <article className="track" key={track.title}>
            <div className="track-meta"><p>{track.year}</p><h3>{track.title}</h3><span className="status"><i />{track.status}</span></div>
            <AudioPlayer track={track} />
          </article>)}
        </motion.div>
      </section>

      <section id="project" className="section project-section">
        <motion.div className="project-grid" {...reveal}>
          <div>
            <p className="eyebrow">THE PROJECT</p>
            <h2>MAGIC IS NO LONGER<br />SUPERNATURAL.<br /><span>IT IS ENCODED.</span></h2>
            <img
              className="project-portrait"
              src={cyberspellFigure}
              alt="A hooded cyberpunk sorcerer conjuring a glowing pink sigil"
              width={1199}
              height={1312}
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="project-copy">
            <p>CYBΞRSPΞLL exists at the intersection of ancient mysticism and futuristic technology.</p>
            <p>Blending dark electronic soundscapes, aggressive rhythms, haunting melodies, and cybernetic textures, the project explores a world where magic is no longer supernatural — it is encoded.</p>
            <blockquote>Every frequency is an invocation.<br />Every rhythm is a ritual.<br />Every transmission is a spell.</blockquote>
            <p className="closing">Break the code.<br />Break the cycle.<br /><strong>Break the pattern.</strong></p>
          </div>
        </motion.div>
      </section>

      <section id="contact" className="section contact-section">
        <motion.div {...reveal}><p className="eyebrow">OPEN CHANNEL</p><h2>CONNECT TO<br /><span>THE SIGNAL.</span></h2>
          {activeSocials.length > 0 ? <div className="socials">{activeSocials.map(([name, url]) => { const Icon = iconMap[name as keyof typeof iconMap]; return <a href={name === 'email' ? `mailto:${url}` : url} key={name} target={name === 'email' ? undefined : '_blank'} rel="noreferrer"><Icon />{name}</a> })}</div> : <p className="no-signal">Public channels are being calibrated.<br />Return when the signal is live.</p>}
        </motion.div>
      </section>
    </main>
    <footer>
      <img className="footer-brand" src={cyberspellWordmark} alt="Cyberspell" width={2172} height={724} loading="lazy" decoding="async" />
      <p>SORCERY RECOMPILED.</p>
      <small>© {new Date().getFullYear()} CYBΞRSPΞLL. ALL RIGHTS RESERVED.</small>
    </footer>
  </div>
}
