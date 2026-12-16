import { useState, type MouseEvent } from 'react'
import { CASES } from '../data/cases'
import {
  ADJ_HARD_PL,
  ADJ_HARD_SG,
  ADJ_SOFT_PL,
  ADJ_SOFT_SG,
  NOUN_PL,
  NOUN_SG,
  PREP_BY_CASE,
  PREP_CASE_ORDER,
  RULE_TOC,
  type NounCheatRow,
} from '../data/rules'
import type { CaseId, NumberId } from '../types'

interface Props {
  idPrefix?: string
  onNavigateSection?: (sectionId: string) => void
}

function caseName(id: CaseId): string {
  return CASES.find((c) => c.id === id)?.shortDe ?? id
}

function caseNameFull(id: CaseId): string {
  return CASES.find((c) => c.id === id)?.nameDe ?? id
}

export function RulesContent({ idPrefix = '', onNavigateSection }: Props) {
  const [nounNumber, setNounNumber] = useState<NumberId>('singular')
  const [adjNumber, setAdjNumber] = useState<NumberId>('singular')

  function sectionDomId(id: string) {
    return `${idPrefix}${id}`
  }

  function handleTocClick(e: MouseEvent<HTMLAnchorElement>, sectionId: string) {
    if (!onNavigateSection) return
    e.preventDefault()
    onNavigateSection(sectionId)
  }

  const nounRows = nounNumber === 'singular' ? NOUN_SG : NOUN_PL

  return (
    <>
      <nav className="rules-toc" aria-label="Abschnitte">
        {RULE_TOC.map((s) => (
          <a
            key={s.id}
            href={`#${sectionDomId(s.id)}`}
            onClick={(e) => handleTocClick(e, s.id)}
          >
            {s.title}
          </a>
        ))}
      </nav>

      <div className="rules-list">
        <section id={sectionDomId('prepositions')} className="rule-section">
          <h2>Präpositionen</h2>
          <div className="table-wrap">
            <table className="cheat-table">
              <thead>
                <tr>
                  <th>Fall</th>
                  <th>Präpositionen</th>
                </tr>
              </thead>
              <tbody>
                {PREP_CASE_ORDER.map((caseId) => (
                  <tr key={caseId}>
                    <th scope="row" className={`cheat-case tag--case-${caseId}`}>
                      {caseNameFull(caseId)}
                    </th>
                    <td lang="ru">
                      <div className="prep-list">
                        {PREP_BY_CASE[caseId].map((entry) => (
                          <span key={`${entry.prep}-${entry.note ?? ''}`} className="prep-pill">
                            {entry.prep}
                            {entry.note ? (
                              <small> {entry.note}</small>
                            ) : null}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id={sectionDomId('nouns')} className="rule-section">
          <div className="rule-section__head">
            <h2>Substantive</h2>
            <NumberSwitch value={nounNumber} onChange={setNounNumber} />
          </div>
          <p className="cheat-note">
            {nounNumber === 'singular'
              ? 'Nom.: mögliche Endungen · danach: Nom.Sg. → Zielendung'
              : 'Alles bezogen auf die Endung im Nominativ Singular'}
          </p>
          <NounTable rows={nounRows} />
        </section>

        <section id={sectionDomId('adjectives')} className="rule-section">
          <div className="rule-section__head">
            <h2>Adjektive</h2>
            <NumberSwitch value={adjNumber} onChange={setAdjNumber} />
          </div>
          <p className="cheat-note">Hart (новый) und weich (синий)</p>

          {adjNumber === 'singular' ? (
            <div className="adj-grid">
              <AdjSgTable title="Hart" rows={ADJ_HARD_SG} />
              <AdjSgTable title="Weich" rows={ADJ_SOFT_SG} />
            </div>
          ) : (
            <div className="adj-grid">
              <AdjPlTable title="Hart" rows={ADJ_HARD_PL} />
              <AdjPlTable title="Weich" rows={ADJ_SOFT_PL} />
            </div>
          )}
        </section>
      </div>
    </>
  )
}

function NumberSwitch({
  value,
  onChange,
}: {
  value: NumberId
  onChange: (v: NumberId) => void
}) {
  return (
    <div className="number-switch" role="group" aria-label="Numerus">
      <button
        type="button"
        className={value === 'singular' ? 'is-on' : ''}
        onClick={() => onChange('singular')}
      >
        Singular
      </button>
      <button
        type="button"
        className={value === 'plural' ? 'is-on' : ''}
        onClick={() => onChange('plural')}
      >
        Plural
      </button>
    </div>
  )
}

function NounTable({ rows }: { rows: NounCheatRow[] }) {
  return (
    <div className="table-wrap">
      <table className="cheat-table cheat-table--nouns">
        <thead>
          <tr>
            <th>Fall</th>
            <th>Maskulin</th>
            <th>Feminin</th>
            <th>Neutrum</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.caseId}>
              <th scope="row" className={`cheat-case tag--case-${row.caseId}`}>
                {caseName(row.caseId)}
              </th>
              <td lang="ru">
                <CellLines lines={row.cells.masculine} />
              </td>
              <td lang="ru">
                <CellLines lines={row.cells.feminine} />
              </td>
              <td lang="ru">
                <CellLines lines={row.cells.neuter} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function CellLines({ lines }: { lines: string[] }) {
  return (
    <ul className="map-list">
      {lines.map((line) => (
        <li key={line}>{line}</li>
      ))}
    </ul>
  )
}

function AdjSgTable({
  title,
  rows,
}: {
  title: string
  rows: { caseId: CaseId; m: string; f: string; n: string }[]
}) {
  return (
    <div className="table-wrap">
      <p className="table-caption">{title}</p>
      <table className="cheat-table">
        <thead>
          <tr>
            <th>Fall</th>
            <th>m</th>
            <th>f</th>
            <th>n</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.caseId}>
              <th scope="row" className={`cheat-case tag--case-${row.caseId}`}>
                {caseName(row.caseId)}
              </th>
              <td lang="ru">{row.m}</td>
              <td lang="ru">{row.f}</td>
              <td lang="ru">{row.n}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function AdjPlTable({
  title,
  rows,
}: {
  title: string
  rows: { caseId: CaseId; ending: string }[]
}) {
  return (
    <div className="table-wrap">
      <p className="table-caption">{title}</p>
      <table className="cheat-table">
        <thead>
          <tr>
            <th>Fall</th>
            <th>Plural</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.caseId}>
              <th scope="row" className={`cheat-case tag--case-${row.caseId}`}>
                {caseName(row.caseId)}
              </th>
              <td lang="ru">{row.ending}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
