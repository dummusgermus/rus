import { Link } from 'react-router-dom'
import { RulesContent } from '../components/RulesContent'

export function Rules() {
  return (
    <div className="rules">
      <header className="rules__header">
        <p className="eyebrow">Nachschlagen</p>
        <h1>Tabellen</h1>
        <Link to="/" className="text-btn" style={{ marginTop: '0.5rem', display: 'inline-block' }}>
          ← Menü
        </Link>
      </header>

      <RulesContent />
    </div>
  )
}
