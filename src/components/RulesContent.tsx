import { useRef, useState, type MouseEvent } from 'react'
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
import { useTableScrollPassThrough } from '../hooks/useTableScrollPassThrough'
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
  const rootRef = useRef<HTMLDivElement>(null)
  useTableScrollPassThrough(rootRef, [nounNumber, adjNumber, idPrefix])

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
    <div className="rules-content" ref={rootRef}>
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

        <section id={sectionDomId('verbs')} className="rule-section">
          <h2>Verben</h2>
          <p className="cheat-note">Kompakt · Formen kommen aus dem Wörterbuch</p>
          <div className="adj-grid">
            <div className="cheat-block">
              <p className="table-caption">1. Konjugation (делать)</p>
              <div className="table-wrap">
                <table className="cheat-table">
                  <tbody>
                    <tr><th>я</th><td lang="ru">-ю / -у</td><td lang="ru">делаю</td></tr>
                    <tr><th>ты</th><td lang="ru">-ешь</td><td lang="ru">делаешь</td></tr>
                    <tr><th>он</th><td lang="ru">-ет</td><td lang="ru">делает</td></tr>
                    <tr><th>мы</th><td lang="ru">-ем</td><td lang="ru">делаем</td></tr>
                    <tr><th>вы</th><td lang="ru">-ете</td><td lang="ru">делаете</td></tr>
                    <tr><th>они</th><td lang="ru">-ют / -ут</td><td lang="ru">делают</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
            <div className="cheat-block">
              <p className="table-caption">2. Konjugation (говорить)</p>
              <div className="table-wrap">
                <table className="cheat-table">
                  <tbody>
                    <tr><th>я</th><td lang="ru">-ю / -у</td><td lang="ru">говорю</td></tr>
                    <tr><th>ты</th><td lang="ru">-ишь</td><td lang="ru">говоришь</td></tr>
                    <tr><th>он</th><td lang="ru">-ит</td><td lang="ru">говорит</td></tr>
                    <tr><th>мы</th><td lang="ru">-им</td><td lang="ru">говорим</td></tr>
                    <tr><th>вы</th><td lang="ru">-ите</td><td lang="ru">говорите</td></tr>
                    <tr><th>они</th><td lang="ru">-ят / -ат</td><td lang="ru">говорят</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          <ul className="tip-list" style={{ marginTop: '0.85rem' }}>
            <li>Vergangenheit: -л / -ла / -ло / -ли (Genus/Numerus, nicht Person)</li>
            <li>Vollendet: finite Formen = einfaches Futur (напишу)</li>
            <li>Unvollendet: аналитическое будущее = буду/будешь… + Infinitiv</li>
            <li>Ausnahmen/Stammwechsel immer aus Wörterbuchformen üben</li>
          </ul>
        </section>

        <section id={sectionDomId('aspect')} className="rule-section">
          <h2>Aspekt</h2>
          <p className="cheat-note">Lesart entscheidet — nicht nur Signalwörter</p>
          <div className="table-wrap">
            <table className="cheat-table">
              <thead>
                <tr>
                  <th>Unvollendet</th>
                  <th>Vollendet</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Prozess, Gewohnheit, Wiederholung</td>
                  <td>Ergebnis, einmaliger Abschluss</td>
                </tr>
                <tr>
                  <td lang="ru">читать → читал</td>
                  <td lang="ru">прочитать → прочитал</td>
                </tr>
                <tr>
                  <td lang="ru">делать → делаю</td>
                  <td lang="ru">сделать → сделал</td>
                </tr>
              </tbody>
            </table>
          </div>
          <ul className="tip-list">
            <li>Partner nicht aus Präfix raten — echte Paare üben</li>
            <li>„вчера“ allein erzwingt keinen Aspekt</li>
            <li>Im Zweifel den Kontext der Aufgabe lesen</li>
          </ul>
        </section>

        <section id={sectionDomId('motion')} className="rule-section">
          <h2>Bewegungsverben</h2>
          <div className="table-wrap">
            <table className="cheat-table">
              <thead>
                <tr>
                  <th>Paar</th>
                  <th>Einmal / jetzt</th>
                  <th>Gewohnheit / hin+zurück</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>zu Fuß</td>
                  <td lang="ru">идти (иду)</td>
                  <td lang="ru">ходить (хожу)</td>
                </tr>
                <tr>
                  <td>Fahrzeug</td>
                  <td lang="ru">ехать (еду)</td>
                  <td lang="ru">ездить (езжу)</td>
                </tr>
                <tr>
                  <td>tragen</td>
                  <td lang="ru">нести</td>
                  <td lang="ru">носить</td>
                </tr>
                <tr>
                  <td>führen</td>
                  <td lang="ru">вести</td>
                  <td lang="ru">водить</td>
                </tr>
              </tbody>
            </table>
          </div>
          <ul className="tip-list">
            <li>„Wohin?“ reicht nicht — Fuß vs. Fahrzeug mitdenken</li>
            <li>Präfixe (прийти / приехать) zusätzlich Richtung + Art</li>
          </ul>
        </section>

        <section id={sectionDomId('pronouns')} className="rule-section">
          <h2>Pronomen</h2>
          <div className="table-wrap">
            <table className="cheat-table">
              <thead>
                <tr>
                  <th></th>
                  <th>Gen</th>
                  <th>Dat</th>
                  <th>Akk</th>
                  <th>Ins</th>
                  <th>Präp</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th>я</th>
                  <td lang="ru">меня</td>
                  <td lang="ru">мне</td>
                  <td lang="ru">меня</td>
                  <td lang="ru">мной</td>
                  <td lang="ru">мне</td>
                </tr>
                <tr>
                  <th>ты</th>
                  <td lang="ru">тебя</td>
                  <td lang="ru">тебе</td>
                  <td lang="ru">тебя</td>
                  <td lang="ru">тобой</td>
                  <td lang="ru">тебе</td>
                </tr>
                <tr>
                  <th>он</th>
                  <td lang="ru">его (у него)</td>
                  <td lang="ru">ему (к нему)</td>
                  <td lang="ru">его</td>
                  <td lang="ru">им (с ним)</td>
                  <td lang="ru">нём</td>
                </tr>
                <tr>
                  <th>она</th>
                  <td lang="ru">её (у неё)</td>
                  <td lang="ru">ей (к ней)</td>
                  <td lang="ru">её</td>
                  <td lang="ru">ей (с ней)</td>
                  <td lang="ru">ней</td>
                </tr>
                <tr>
                  <th>себя</th>
                  <td lang="ru">себя</td>
                  <td lang="ru">себе</td>
                  <td lang="ru">себя</td>
                  <td lang="ru">собой</td>
                  <td lang="ru">себе</td>
                </tr>
              </tbody>
            </table>
          </div>
          <ul className="tip-list">
            <li>Nach Präposition oft н-: у него, к ней, с ним</li>
            <li>себя hat keinen Nominativ</li>
            <li>Possessiv мой/твой deklinieren nach Bezugswort</li>
          </ul>
        </section>
      </div>
    </div>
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
    <div className="cheat-block">
      <p className="table-caption">{title}</p>
      <div className="table-wrap">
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
    <div className="cheat-block">
      <p className="table-caption">{title}</p>
      <div className="table-wrap">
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
    </div>
  )
}
