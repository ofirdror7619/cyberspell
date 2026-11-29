import { useState } from 'react'

function nextSymbol(slot: number, cycle: number) {
  const fromEdge = 6 + Math.random() * 4
  return {
    x: slot === 1 ? 100 - fromEdge : fromEdge,
    y: 12 + slot * 26 + Math.random() * 20,
    width: 38 + Math.random() * 20,
    delay: cycle === 0 ? slot * .7 : .4 + Math.random() * 2,
    duration: 5 + Math.random() * 3,
    cycle,
  }
}

function SymbolSlot({ slot }: { slot: number }) {
  const [symbol, setSymbol] = useState(() => nextSymbol(slot, 0))
  const { x, y, width, delay, duration, cycle } = symbol

  return (
    <span key={cycle} className="ambient-trace" data-side={slot === 1 ? 'right' : 'left'} style={{
      left: `${x}%`,
      top: `${y}%`,
      width,
      animationDelay: `${delay}s`,
      animationDuration: `${duration}s`,
    }} onAnimationEnd={() => setSymbol(nextSymbol(slot, cycle + 1))} />
  )
}

export function AmbientSymbols() {
  return (
    <div className="ambient-traces" aria-hidden="true">
      {[0, 1, 2].map(slot => <SymbolSlot key={slot} slot={slot} />)}
    </div>
  )
}
