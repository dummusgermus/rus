import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { SettingsProvider } from './hooks/useSettings'
import { CaseDrill } from './pages/CaseDrill'
import { EndingDrill } from './pages/EndingDrill'
import { Home } from './pages/Home'
import { Rules } from './pages/Rules'

export default function App() {
  return (
    <SettingsProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route
              path="nouns"
              element={<EndingDrill kind="noun" title="Substantive" />}
            />
            <Route
              path="adjectives"
              element={<EndingDrill kind="adjective" title="Adjektive" />}
            />
            <Route
              path="cases"
              element={
                <CaseDrill
                  mode="context"
                  title="Fall finden"
                  subtitle="Fall finden"
                />
              }
            />
            <Route
              path="prepositions"
              element={
                <CaseDrill
                  mode="preposition"
                  title="Präpositionen"
                  subtitle="Präpositionen"
                />
              }
            />
            <Route path="rules" element={<Rules />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </SettingsProvider>
  )
}
