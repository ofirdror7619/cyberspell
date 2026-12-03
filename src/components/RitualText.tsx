import { useEffect, useState } from 'react'

export function RitualText({ text }: { text?: string }) {
  const content = (text ?? '').replace(/\r\n?/g, '\n').replace(/\n+$/, '')
  const [visibleCount, setVisibleCount] = useState(0)

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!content || motion.matches) {
      setVisibleCount(content.length)
      return
    }

    let count = 0
    const timer = window.setInterval(() => {
      count += 1
      setVisibleCount(count)
      if (count >= content.length) window.clearInterval(timer)
    }, 22)
    return () => window.clearInterval(timer)
  }, [content])

  let offset = 0
  const lines = content ? content.split('\n') : []

  return <p className="ritual-terminal-screen">
    {content && <span className="sr-only">{content}</span>}
    {lines.map((line, index) => {
      const count = Math.max(0, visibleCount - offset)
      offset += line.length + 1
      if (!line) return <span key={index} className="ritual-terminal-blank" aria-hidden="true" />

      const Line = index === lines.length - 1 ? 'strong' : 'span'
      return <Line key={index} aria-hidden="true">
        {line.slice(0, count)}<span style={{ visibility: 'hidden' }}>{line.slice(count)}</span>
        {Line === 'strong' && <span className="ritual-terminal-caret" style={{ visibility: count >= line.length ? 'visible' : 'hidden' }} />}
      </Line>
    })}
  </p>
}
