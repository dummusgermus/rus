import { Link } from 'react-router-dom'

export function Home() {
  return (
    <div className="menu">
      <header className="menu__header">
        <p className="eyebrow">Русский язык</p>
        <h1>Падежи</h1>
      </header>

      <nav className="menu__list" aria-label="Hauptmenü">
        <Link to="/nouns" className="menu-btn">
          <span className="menu-btn__title">Substantive</span>
          <span className="menu-btn__sub">Endungen üben</span>
        </Link>
        <Link to="/adjectives" className="menu-btn">
          <span className="menu-btn__title">Adjektive</span>
          <span className="menu-btn__sub">Endungen üben</span>
        </Link>
        <Link to="/cases" className="menu-btn">
          <span className="menu-btn__title">Fall finden</span>
          <span className="menu-btn__sub">Gemischt aus dem Kontext</span>
        </Link>
        <Link to="/prepositions" className="menu-btn">
          <span className="menu-btn__title">Präpositionen</span>
          <span className="menu-btn__sub">Welcher Fall gehört dazu?</span>
        </Link>
        <Link to="/rules" className="menu-btn menu-btn--muted">
          <span className="menu-btn__title">Tabellen</span>
          <span className="menu-btn__sub">Regeln nachschlagen</span>
        </Link>
      </nav>
    </div>
  )
}
