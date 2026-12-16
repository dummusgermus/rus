import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { DEFAULT_COMBOS, DEFAULT_CASES } from '../data/cases'
import type { Settings } from '../types'

const STORAGE_KEY = 'rus-grammar-settings-v2'

function loadSettings(): Settings {
  const defaults: Settings = {
    enabledCombos: DEFAULT_COMBOS,
    enabledCases: DEFAULT_CASES,
    questionLimit: 10,
    showTips: false,
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaults
    const parsed = JSON.parse(raw) as Partial<Settings>
    return {
      enabledCombos: parsed.enabledCombos?.length ? parsed.enabledCombos : defaults.enabledCombos,
      enabledCases: parsed.enabledCases?.length ? parsed.enabledCases : defaults.enabledCases,
      questionLimit:
        parsed.questionLimit === null || typeof parsed.questionLimit === 'number'
          ? parsed.questionLimit
          : defaults.questionLimit,
      showTips: Boolean(parsed.showTips),
    }
  } catch {
    return defaults
  }
}

interface SettingsContextValue {
  settings: Settings
  saveSettings: (next: Settings) => void
}

const SettingsContext = createContext<SettingsContextValue | null>(null)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(loadSettings)

  const saveSettings = useCallback((next: Settings) => {
    setSettings(next)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  }, [])

  const value = useMemo(
    () => ({ settings, saveSettings }),
    [settings, saveSettings],
  )

  return (
    <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
  )
}

export function useSettings() {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings outside provider')
  return ctx
}
