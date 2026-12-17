import { NavLink, Outlet } from 'react-router-dom'
import { useTheme } from '../hooks/useTheme'

export function Layout() {
  const { theme, toggleTheme } = useTheme()

  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink to="/" end className="brand">
          <img
            className="brand__mark"
            src={theme === 'dark' ? '/bar_dark.png' : '/bar.png'}
            alt=""
            width={38}
            height={38}
            decoding="async"
          />
          <span className="brand__text">
            <strong>РУС</strong>
          </span>
        </NavLink>
        <div className="topbar__actions">
          <div id="topbar-rules-slot" />
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Hellmodus' : 'Dunkelmodus'}
            title={theme === 'dark' ? 'Hellmodus' : 'Dunkelmodus'}
          >
            {theme === 'dark' ? (
              <svg className="theme-toggle__icon" viewBox="0 0 24 24" aria-hidden>
                <circle cx="12" cy="12" r="4.25" fill="currentColor" />
                <g stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
                  <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2" />
                  <path d="M5.05 5.05l1.55 1.55M17.4 17.4l1.55 1.55M5.05 18.95l1.55-1.55M17.4 6.6l1.55-1.55" />
                </g>
              </svg>
            ) : (
              <svg className="theme-toggle__icon" viewBox="0 0 24 24" aria-hidden>
                <path
                  fill="currentColor"
                  d="M14.6 2.2a1 1 0 0 0-1.15.2A8.75 8.75 0 1 0 21.6 14.5a1 1 0 0 0-.2-1.15 6.9 6.9 0 0 1-6.8-11.15Z"
                />
              </svg>
            )}
          </button>
        </div>
      </header>

      <main className="main">
        <Outlet />
      </main>
    </div>
  )
}
