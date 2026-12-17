import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { DEFAULT_CASES, DEFAULT_COMBOS } from '../data/cases'
import type { Settings } from '../types'

const STORAGE_KEY = 'rus-grammar-settings-v3'

const DEFAULTS: Settings = {
  enabledCombos: DEFAULT_COMBOS,
  enabledCases: DEFAULT_CASES,
  questionLimit: 10,
  showTips: false,
  answerMode: 'fullForm',
  freqPool: 'top3000',
}

function loadSettings(): Settings {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ??
      localStorage.getItem('rus-grammar-settings-v2')
    if (!raw) return { ...DEFAULTS }
    const parsed = JSON.parse(raw) as Partial<Settings>
    return {
      enabledCombos: parsed.enabledCombos?.length
        ? parsed.enabledCombos
        : DEFAULTS.enabledCombos,
      enabledCases: parsed.enabledCases?.length
        ? parsed.enabledCases
        : DEFAULTS.enabledCases,
      questionLimit:
        parsed.questionLimit === null || typeof parsed.questionLimit === 'number'
          ? parsed.questionLimit
          : DEFAULTS.questionLimit,
      showTips: Boolean(parsed.showTips),
      answerMode:
        parsed.answerMode === 'ending' ||
        parsed.answerMode === 'fullForm' ||
        parsed.answerMode === 'fullFormType'
          ? parsed.answerMode
          : DEFAULTS.answerMode,
      freqPool:
        parsed.freqPool === 'top1000' ||
        parsed.freqPool === 'top3000' ||
        parsed.freqPool === 'top10000' ||
        parsed.freqPool === 'all'
          ? parsed.freqPool
          : DEFAULTS.freqPool,
    }
  } catch {
    return { ...DEFAULTS }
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
