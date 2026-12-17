interface Props {
  visible: boolean
  label?: string
  onContinue: () => void
}

/** Fixed bottom continue control — keeps „Weiter“ on-screen after a wrong answer. */
export function DrillContinueBar({
  visible,
  label = 'Weiter',
  onContinue,
}: Props) {
  if (!visible) return null
  return (
    <div className="drill-continue">
      <button type="button" className="btn btn--primary" onClick={onContinue}>
        {label}
      </button>
    </div>
  )
}
