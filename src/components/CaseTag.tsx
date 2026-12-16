import { CASES, numberShort } from '../data/cases'
import type { CaseId, NumberId } from '../types'

export function CaseNumberTags({
  caseId,
  number,
}: {
  caseId: CaseId
  number: NumberId
}) {
  const meta = CASES.find((c) => c.id === caseId)!
  return (
    <div className="prompt-panel__tags">
      <span className={`tag tag--case tag--case-${caseId}`}>{meta.nameDe}</span>
      <span className={`tag tag--number tag--number-${number}`}>
        {numberShort(number)}
      </span>
    </div>
  )
}
