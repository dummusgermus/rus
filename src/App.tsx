import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { SettingsProvider } from './hooks/useSettings'
import { ThemeProvider } from './hooks/useTheme'
import { Home } from './pages/Home'
import { ProgressPage } from './pages/ProgressPage'
import { Rules } from './pages/Rules'

const EndingDrill = lazy(() =>
  import('./pages/EndingDrill').then((m) => ({ default: m.EndingDrill })),
)
const PronounDrill = lazy(() =>
  import('./pages/PronounDrill').then((m) => ({ default: m.PronounDrill })),
)
const VerbDrill = lazy(() =>
  import('./pages/VerbDrill').then((m) => ({ default: m.VerbDrill })),
)
const AspectDrill = lazy(() =>
  import('./pages/AspectDrill').then((m) => ({ default: m.AspectDrill })),
)
const MotionDrill = lazy(() =>
  import('./pages/MotionDrill').then((m) => ({ default: m.MotionDrill })),
)
const PhraseDrill = lazy(() =>
  import('./pages/PhraseDrill').then((m) => ({ default: m.PhraseDrill })),
)
const GovernmentDrill = lazy(() =>
  import('./pages/GovernmentDrill').then((m) => ({ default: m.GovernmentDrill })),
)
const CaseDrill = lazy(() =>
  import('./pages/CaseDrill').then((m) => ({ default: m.CaseDrill })),
)

function DrillFallback() {
  return (
    <div className="drill">
      <div className="empty-state">
        <p className="eyebrow">Laden…</p>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <SettingsProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route
              path="nouns"
              element={
                <Suspense fallback={<DrillFallback />}>
                  <EndingDrill kind="noun" title="Substantive" />
                </Suspense>
              }
            />
            <Route
              path="adjectives"
              element={
                <Suspense fallback={<DrillFallback />}>
                  <EndingDrill kind="adjective" title="Adjektive" />
                </Suspense>
              }
            />
            <Route
              path="pronouns"
              element={
                <Suspense fallback={<DrillFallback />}>
                  <PronounDrill />
                </Suspense>
              }
            />
            <Route
              path="phrases"
              element={
                <Suspense fallback={<DrillFallback />}>
                  <PhraseDrill />
                </Suspense>
              }
            />
            <Route
              path="verbs"
              element={
                <Suspense fallback={<DrillFallback />}>
                  <VerbDrill />
                </Suspense>
              }
            />
            <Route
              path="verbs/aspect"
              element={
                <Suspense fallback={<DrillFallback />}>
                  <AspectDrill />
                </Suspense>
              }
            />
            <Route
              path="verbs/motion"
              element={
                <Suspense fallback={<DrillFallback />}>
                  <MotionDrill />
                </Suspense>
              }
            />
            <Route
              path="government"
              element={
                <Suspense fallback={<DrillFallback />}>
                  <GovernmentDrill />
                </Suspense>
              }
            />
            <Route
              path="cases"
              element={
                <Suspense fallback={<DrillFallback />}>
                  <CaseDrill mode="context" title="Fall finden" subtitle="Fall finden" />
                </Suspense>
              }
            />
            <Route
              path="prepositions"
              element={
                <Suspense fallback={<DrillFallback />}>
                  <CaseDrill
                    mode="preposition"
                    title="Präpositionen"
                    subtitle="Präpositionen"
                  />
                </Suspense>
              }
            />
            <Route path="progress" element={<ProgressPage />} />
            <Route path="rules" element={<Rules />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
        </BrowserRouter>
      </SettingsProvider>
    </ThemeProvider>
  )
}
