import { Link } from 'react-router-dom'

export function Home() {
  return (
    <div className="menu">
      <header className="menu__header">
        <h1>РУС</h1>
        <p className="menu__tagline">Russische Grammatik</p>
      </header>

      <nav className="menu__list" aria-label="Hauptmenü">
        <section className="menu-section">
          <p className="menu-group">Deklination</p>
          <Link to="/nouns" className="menu-btn">
            <span className="menu-btn__title">Substantive</span>
            <span className="menu-btn__sub">Endungen & Wörterbuchformen</span>
          </Link>
          <Link to="/adjectives" className="menu-btn">
            <span className="menu-btn__title">Adjektive</span>
            <span className="menu-btn__sub">Endungen & Wörterbuchformen</span>
          </Link>
          <Link to="/pronouns" className="menu-btn">
            <span className="menu-btn__title">Pronomen</span>
            <span className="menu-btn__sub">Personal, Possessiv, …</span>
          </Link>
          <Link to="/phrases" className="menu-btn">
            <span className="menu-btn__title">Wortgruppen</span>
            <span className="menu-btn__sub">Adj / Possessiv + Adj + Nomen</span>
          </Link>
        </section>

        <section className="menu-section">
          <p className="menu-group">Verben</p>
          <Link to="/verbs" className="menu-btn">
            <span className="menu-btn__title">Konjugation</span>
            <span className="menu-btn__sub">Präsens, Futur, Vergangenheit</span>
          </Link>
          <Link to="/verbs/aspect" className="menu-btn">
            <span className="menu-btn__title">Aspekt</span>
            <span className="menu-btn__sub">Paare & Kontext</span>
          </Link>
          <Link to="/verbs/motion" className="menu-btn">
            <span className="menu-btn__title">Bewegungsverben</span>
            <span className="menu-btn__sub">идти/ходить, ехать/ездить, …</span>
          </Link>
          <Link to="/government" className="menu-btn">
            <span className="menu-btn__title">Rektion</span>
            <span className="menu-btn__sub">Welcher Fall nach dem Verb?</span>
          </Link>
        </section>

        <section className="menu-section">
          <p className="menu-group">Anwendung</p>
          <Link to="/cases" className="menu-btn">
            <span className="menu-btn__title">Fall finden</span>
            <span className="menu-btn__sub">Gemischt aus dem Kontext</span>
          </Link>
          <Link to="/prepositions" className="menu-btn">
            <span className="menu-btn__title">Präpositionen</span>
            <span className="menu-btn__sub">Welcher Fall gehört dazu?</span>
          </Link>
          <Link to="/progress" className="menu-btn">
            <span className="menu-btn__title">Schwächen</span>
            <span className="menu-btn__sub">Lokaler Lernfortschritt</span>
          </Link>
          <Link to="/rules" className="menu-btn menu-btn--muted">
            <span className="menu-btn__title">Tabellen</span>
            <span className="menu-btn__sub">Cheatsheet</span>
          </Link>
        </section>
      </nav>
    </div>
  )
}
