import { useEffect, useEffectEvent, useRef } from 'react'
import { navItems } from '../config'

export type Signal = { href: string; x: number; y: number; startScroll: number; idle?: boolean }

export function NavigationSignal({ signal, onFinish }: { signal: Signal; onFinish: () => void }) {
  const finish = useEffectEvent(onFinish)
  const pathRef = useRef<SVGPathElement>(null)
  const pulseRef = useRef<SVGCircleElement>(null)

  useEffect(() => {
    const path = pathRef.current
    const pulse = pulseRef.current
    const section = document.getElementById(signal.href.slice(1))
    if (!path || !pulse || !section) return

    const rail = document.querySelector('.section-rail')
    const node = rail?.querySelectorAll('span')[navItems.findIndex(item => item.href === signal.href)]
    const bounds = node?.getBoundingClientRect()
    const mobile = !bounds?.width
    const railX = mobile ? 12 : bounds.left + bounds.width / 2
    const railY = mobile ? window.innerHeight * .36 : bounds.top + bounds.height / 2
    const panelBottom = document.querySelector('.nav-links')?.getBoundingClientRect().bottom ?? 0
    const headerBottom = document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? 0
    const busY = mobile
      ? Math.max(signal.y + 12, headerBottom + 8, panelBottom + 8)
      : panelBottom + 4
    path.setAttribute('d', `M ${signal.x} ${busY} H ${railX} V ${railY} H ${railX + 22}`)
    if (signal.idle) {
      pulse.setAttribute('cx', String(railX))
      pulse.setAttribute('cy', String(railY))
      pulse.style.opacity = '1'
      return
    }
    const length = path.getTotalLength()
    const { startScroll } = signal
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight
    const destination = Math.max(0, Math.min(maxScroll, section.getBoundingClientRect().top + window.scrollY))
    const distance = Math.abs(destination - startScroll)
    const duration = Math.min(850, 420 + distance * .22)
    const start = performance.now()
    let frame = 0

    const tick = (now: number) => {
      const elapsed = now - start
      const remaining = Math.abs(destination - window.scrollY)
      const arrived = remaining < 3
      const progress = Math.min(1, elapsed / duration)
      const point = path.getPointAtLength(length * progress)
      pulse.setAttribute('cx', String(point.x))
      pulse.setAttribute('cy', String(point.y))
      pulse.style.opacity = '1'
      if (progress < 1) {
        frame = requestAnimationFrame(tick)
        return
      }
      pulse.style.opacity = '0'
      const targetBounds = section.getBoundingClientRect()
      if (arrived || (targetBounds.top < window.innerHeight * .6 && targetBounds.bottom > 82)) {
        section.querySelector('h1, h2')?.animate(
          [{ filter: 'drop-shadow(0 0 12px #35e9ff)' }, { filter: 'drop-shadow(0 0 0 transparent)' }],
          { duration: 650, easing: 'ease-out' },
        )
      }
      finish()
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
    }
  }, [signal])

  return <svg className="navigation-signal" aria-hidden="true">
    <path ref={pathRef} />
    <circle ref={pulseRef} r="3" />
  </svg>
}
