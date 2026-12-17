import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  clearProgress,
  getAttemptCount,
  getWeakSkills,
  routeForSkill,
  skillLabelDe,
} from '../utils/progress'

export function ProgressPage() {
  const [tick, setTick] = useState(0)
  const count = useMemo(() => getAttemptCount(), [tick])
  const weak = useMemo(() => getWeakSkills(5), [tick])
  const emerging = useMemo(() => getWeakSkills(3).filter((w) => w.attempts < 5), [tick])

  function reset() {
    if (!window.confirm('Gesamten lokalen Lernfortschritt löschen?')) return
    clearProgress()
    setTick((t) => t + 1)
  }

  return (
    <div className="drill">
      <header className="drill__header">
        <div>
          <p className="eyebrow">Lokal im Browser</p>
          <h1>Lernfortschritt</h1>
        </div>
        <Link to="/" className="text-btn">
          Menü
        </Link>
      </header>

      <div className="prompt-panel">
        <p className="prompt-panel__label">{count} gespeicherte Versuche</p>
        <p className="muted small">
          Keine Konten, keine Cloud — nur localStorage auf diesem Gerät. Schwächen
          werden erst ab genug Versuchen je Muster ausgewertet.
        </p>
      </div>

      {weak.length === 0 ? (
        <div className="empty-state" style={{ padding: '1.5rem 0' }}>
          <h2 style={{ fontSize: '1.25rem' }}>Noch keine belastbaren Schwächen</h2>
          <p className="muted">
            {count < 5
              ? 'Einfach weiter üben — nach ein paar Runden erscheinen hier Muster.'
              : 'Entweder solide Trefferquoten oder noch zu wenig Daten pro Tag.'}
          </p>
          {emerging.length > 0 && (
            <p className="muted small" style={{ marginTop: '0.75rem' }}>
              Im Blick: {emerging.slice(0, 3).map((w) => skillLabelDe(w.tag)).join(' · ')}
            </p>
          )}
        </div>
      ) : (
        <section className="setup-block">
          <h2>Schwächen trainieren</h2>
          <div className="menu__list" style={{ marginTop: '0.75rem' }}>
            {weak.slice(0, 8).map((w) => (
              <Link key={w.tag} to={routeForSkill(w.tag)} className="menu-btn">
                <span className="menu-btn__title">{skillLabelDe(w.tag)}</span>
                <span className="menu-btn__sub">
                  {w.wrong}/{w.attempts} Fehler · Rate {(w.rate * 100).toFixed(0)}%
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <footer className="setup__footer" style={{ marginTop: '1.5rem' }}>
        <button type="button" className="btn btn--ghost" onClick={reset} disabled={count === 0}>
          Fortschritt löschen
        </button>
        <Link to="/" className="btn btn--primary">
          Zum Menü
        </Link>
      </footer>
    </div>
  )
}
