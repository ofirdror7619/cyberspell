import './HolographicQuote.css'

export function HolographicQuote() {
  return <div className="quote-hologram">
    <div className="quote-hologram-stack">
      <div className="quote-pane quote-pane--rear" aria-hidden="true" />
      <div className="quote-pane quote-pane--middle" aria-hidden="true" />
      <div className="quote-pane quote-pane--front">
        <blockquote>
          <span>Every composition is an encrypted spell.</span>
          <span>Every transmission is an invocation.</span>
        </blockquote>
      </div>
    </div>
  </div>
}
