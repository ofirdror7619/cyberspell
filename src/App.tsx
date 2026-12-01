import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Camera, Mail, Music2, Radio, Video } from 'lucide-react'
import { AudioPlayer } from './components/AudioPlayer'
import { AmbientSymbols } from './components/AmbientSymbols'
import { Nav } from './components/Nav'
import { NavigationSignal, type Signal } from './components/NavigationSignal'
import { navItems, socialLinks, terminology, tracks } from './config'
import cyberspellFigure from '../assets/Cyberspell Figure.png'
import cyberspellWordmark from '../assets/Cyberspell logo just text.png'

const reveal = { initial: { opacity: 0, y: 28 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: .2 }, transition: { duration: .7 } }
const iconMap = { spotify: Music2, youtube: Video, bandcamp: Radio, soundcloud: Radio, instagram: Camera, email: Mail }

function GlassTelemetry() {
  return <span className="glass-telemetry" aria-hidden="true">
    <span className="glass-microtext">0xA7 ∷ 03.F9<br />Δ8 / 11.0C / Ξ2<br />01.7D ∷ 8F.04</span>
    <span className="glass-chart" />
  </span>
}

export function App() {
  const [artLoaded, setArtLoaded] = useState(false)
  const [activeSection, setActiveSection] = useState('#home')
  const [signal, setSignal] = useState<Signal | null>(null)
  const activeSocials = Object.entries(socialLinks).filter(([, url]) => Boolean(url))

  useEffect(() => {
    const { hash, pathname, search } = window.location
    if (!hash) return
    const section = navItems.some(item => item.href === hash)
      ? document.getElementById(hash.slice(1))
      : null
    window.history.replaceState(window.history.state, '', pathname + search)
    if (hash === '#home') window.scrollTo({ top: 0, behavior: 'instant' })
    else section?.scrollIntoView({ behavior: 'instant' })
  }, [])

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

  return <div className="app-shell" onClick={event => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null
    const href = link?.getAttribute('href')
    if (!href || !navItems.some(item => item.href === href)) return
    const section = document.getElementById(href.slice(1))
    if (!section) return
    event.preventDefault()
    section.scrollIntoView()
  }}>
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
          <p className="eyebrow">ENCRYPTED SIGNAL // DECODED SPELL SEQUENCE 001</p>
          <h1>ARCANE SORCERY.<br /><span>FUTURE TECHNOLOGY.</span></h1>
          <p className="hero-mantra">Break the Code. Break the Cycle. Break the Pattern.</p>
          <a className="primary-cta" href="#project">EXPLORE THE PROJECT</a>
        </motion.div>
        <div className="hero-index" aria-hidden="true">33.0138° N / SIGNAL ACTIVE</div>
      </section>

      <section id="music" className="section music-section">
        <motion.div {...reveal}>
          <div className="section-heading"><p className="eyebrow">{terminology.newlyDecoded}</p><h2>{terminology.archive}</h2><span className="signal-line" /></div>
          <AudioPlayer tracks={tracks} />
          <div className="ritual-terminal">
            <div className="ritual-terminal-label">
              <span className="ritual-terminal-active">ACTIVE</span>
              <span>RITUAL PROTOCOL</span>
            </div>
            <p className="ritual-terminal-screen">
              <span>Amon Ra fell when power became arrogance.</span>
              <span className="ritual-terminal-paragraph">Millennia have passed.</span>
              <span>Our gods have changed.</span>
              <span>Our nature has not.</span>
              <span className="ritual-terminal-paragraph">Those who forget the fall of gods...</span>
              <strong className="ritual-terminal-paragraph">Are destined to fall like them.<span className="ritual-terminal-caret" aria-hidden="true" /></strong>
            </p>
            <div className="ritual-terminal-override">SYSTEM OVERRIDE</div>
          </div>
        </motion.div>
      </section>

      <section id="project" className="section project-section">
        <motion.div className="project-grid" {...reveal}>
          <div>
            <p className="eyebrow">THE PROJECT</p>
            <h2>MAGIC IS NO LONGER<br />SUPERNATURAL.<br /><span>IT IS ENCODED.</span></h2>
            <figure className="portrait-scan">
              <div className="portrait-scan-frame">
                <img
                  className="project-portrait"
                  src={cyberspellFigure}
                  alt="A hooded cyberpunk sorcerer conjuring a glowing pink sigil"
                  width={1199}
                  height={1312}
                  loading="lazy"
                  decoding="async"
                />
                <div className="portrait-scan-overlay" aria-hidden="true">
                  <span className="portrait-scan-line" />
                  <span className="portrait-target portrait-target--shoulder" />
                  <span className="portrait-target portrait-target--chest" />
                  <span className="portrait-target portrait-target--arm" />
                </div>
              </div>
              <figcaption>ENTITY: CYBERSPELL // CLASS: TECHNO-SORCERER</figcaption>
            </figure>
          </div>
          <div className="project-copy">
            <p>CYBΞRSPΞLL exists at the intersection of ancient mysticism and futuristic technology.</p>
            <p>Blending dark electronic soundscapes, aggressive rhythms, haunting melodies, and cybernetic textures, the project explores a world where magic is no longer supernatural — it is encoded.</p>
            <p>Created by an experienced musician and composer with deep roots in metal, CYBΞRSPΞLL represents a new chapter in an ongoing musical journey, bringing the intensity, darkness, and melodic depth of metal into the realm of electronic music.</p>
            <div className="quote-glass">
              <blockquote><GlassTelemetry />Every composition is an encrypted spell.<br />Every transmission is an invocation.</blockquote>
              <span className="glass-projector" aria-hidden="true" />
            </div>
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

