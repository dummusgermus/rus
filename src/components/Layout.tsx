import { NavLink, Outlet } from 'react-router-dom'

export function Layout() {
  return (
    <div className="app-shell">
      <div className="bg-glow" aria-hidden />
      <header className="topbar topbar--simple">
        <NavLink to="/" end className="brand">
          <span className="brand__mark">П</span>
          <span className="brand__text">
            <strong>Падежи</strong>
          </span>
        </NavLink>
      </header>

      <main className="main">
        <Outlet />
      </main>
    </div>
  )
}
