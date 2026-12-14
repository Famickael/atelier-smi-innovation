import { useMemo, useState } from 'react'
import { BLOCKS, blockById, HEALTH_LABEL, LEVEL_LABEL, STATUS_LABEL } from '../data/blocks'
import { LEVELS, levelOfDomain, PROCESS_CHAIN } from '../data/clauses'
import { INDICATORS } from '../data/impacts'
import { ritualStatus, uid } from '../data/logic'
import type { BlockDef, BrickData, DomainId, JournalEntry, LevelId, Phase, Ritual, SystemState } from '../data/types'
import Fiche from './Fiche'

const MIME = 'application/x-smi-brick'
const todayIso = () => new Date().toISOString().slice(0, 10)
const frDate = (iso?: string) => (iso ? iso.split('-').reverse().join('/') : '')

interface Props {
  state: SystemState
  selected: { id: string; data: BrickData } | null
  select: (id: string | null) => void
  addBrick: (defId: string) => void
  addCustomBrick: (domain: DomainId) => void
  updateBrick: (id: string, patch: Partial<BrickData>) => void
  removeBrick: (id: string) => void
  addTool: (nodeId: string, toolId: string) => void
  setRituals: (r: Ritual[]) => void
  setJournal: (j: JournalEntry[]) => void
  showPrompt: (text: string) => void
  requestPhase: (p: Phase) => void
}

function ImpactChips({ def }: { def: BlockDef }) {
  return (
    <span className="chips">
      {INDICATORS.filter((i) => def.impact[i.id] > 0).map((i) => (
        <span key={i.id} className={`chip ind-${i.id}`} title={`${i.title} : +${def.impact[i.id]}`}>
          <span aria-hidden>{i.icon}</span>+{def.impact[i.id]}
        </span>
      ))}
    </span>
  )
}

const Cost = ({ n }: { n: number }) => (
  <span className="cost" title={`Effort de mise en place : ${n} sur 3`} aria-label={`Effort ${n} sur 3`}>
    {'●'.repeat(n)}
    <i>{'●'.repeat(3 - n)}</i>
  </span>
)

export default function StudioView(p: Props) {
  const { state, selected } = p
  const phase = state.phase
  const [tab, setTab] = useState<LevelId | 'tout'>('strategique')
  const [query, setQuery] = useState('')
  const [over, setOver] = useState<LevelId | null>(null)
  const [showMissing, setShowMissing] = useState(true)
  const [runTab, setRunTab] = useState<'systeme' | 'rendez-vous' | 'journal'>('systeme')
  const [catOpen, setCatOpen] = useState(false)

  const present = useMemo(() => new Map(state.nodes.filter((n) => n.data.defId).map((n) => [n.data.defId!, n.id])), [state.nodes])

  const q = query.trim().toLowerCase()
  const catalogue = BLOCKS.filter((b) => {
    if (q) return (b.title + ' ' + b.summary).toLowerCase().includes(q)
    return tab === 'tout' || levelOfDomain(b.domain).id === tab
  }).sort((x, y) => Number(present.has(x.id)) - Number(present.has(y.id)))

  const lateRituals = state.rituals.filter((r) => ritualStatus(r).state !== 'ok').length
  const openJournal = state.journal.filter((j) => !j.done).length

  const onDrop = (e: React.DragEvent, level: (typeof LEVELS)[number]) => {
    e.preventDefault()
    setOver(null)
    const payload = e.dataTransfer.getData(MIME)
    if (!payload) return
    if (payload === 'libre') p.addCustomBrick(level.domains[0])
    else p.addBrick(payload)
  }

  const brickCard = (n: { id: string; data: BrickData }) => {
    const def = blockById(n.data.defId)
    const d = n.data
    const done = d.elements.filter((e) => e.done).length
    const late = phase === 'build' && d.due && d.status !== 'en-place' && d.due < todayIso()
    return (
      <button
        key={n.id}
        className={`brick lvl-${d.level}${selected?.id === n.id ? ' selected' : ''}${phase !== 'design' ? ` st-${d.status}` : ''}`}
        onClick={() => p.select(selected?.id === n.id ? null : n.id)}
        aria-pressed={selected?.id === n.id}
      >
        <span className="brick-title">{d.title.trim() || 'Brique sans titre'}</span>
        {phase === 'design' && (
          <span className="brick-meta">
            <span className={`badge badge-${def ? d.level : 'libre'}`}>{def ? LEVEL_LABEL[d.level] : 'Brique libre'}</span>
            {d.note.trim() ? <span className="noted" title="Brique décrite">✎ décrite</span> : <span className="unnoted">à décrire</span>}
          </span>
        )}
        {phase === 'build' && (
          <>
            <span className="brick-meta">
              <span className={`pill cov-${d.status}`}>{STATUS_LABEL[d.status]}</span>
              {d.elements.length > 0 && <span className="tools-count">{done}/{d.elements.length} outils</span>}
            </span>
            <span className="brick-meta sub">
              <span className={d.owner.trim() ? '' : 'unnoted'}>{d.owner.trim() || 'Sans responsable'}</span>
              {d.due && <span className={late ? 'late' : ''}>{late ? 'En retard : ' : 'Échéance '}{frDate(d.due)}</span>}
            </span>
          </>
        )}
        {phase === 'run' && (
          <span className="brick-meta">
            {d.status === 'en-place' ? (
              <span className={`pill health-${d.health ?? 'ok'}`}>{HEALTH_LABEL[d.health ?? 'ok']}</span>
            ) : (
              <span className={`pill cov-${d.status}`}>{STATUS_LABEL[d.status]}</span>
            )}
            {d.owner.trim() && <span className="owner">{d.owner}</span>}
          </span>
        )}
      </button>
    )
  }

  const board = (
    <div className="board">
      {phase === 'design' && (
        <div className="board-tools">
          <p className="hint">
            Piochez une brique dans le catalogue et déposez-la ici : elle se range dans son niveau. Les cases en pointillé sont les briques exigées par la norme que vous n'avez pas encore retenues.
          </p>
          <label className="toggle">
            <input type="checkbox" checked={showMissing} onChange={(e) => setShowMissing(e.target.checked)} />
            Montrer ce qui manque
          </label>
        </div>
      )}
      {LEVELS.map((l, idx) => {
        const nodes = state.nodes.filter((n) => l.domains.includes(n.data.domain))
        const required = BLOCKS.filter((b) => b.level === 'exige' && l.domains.includes(b.domain))
        const missing = required.filter((b) => !present.has(b.id))
        const chainIds = l.id === 'operationnel' ? PROCESS_CHAIN : []
        const chain = chainIds.map((id) => ({ id, node: nodes.find((n) => n.data.defId === id) }))
        const others = nodes.filter((n) => !chainIds.includes(n.data.defId ?? ''))
        const missingOthers = missing.filter((b) => !chainIds.includes(b.id))
        const ghost = (b: BlockDef) => (
          <button key={b.id} className="brick ghost" onClick={() => p.addBrick(b.id)} title={`Ajouter « ${b.title} » au système`}>
            <span className="brick-title">{b.title}</span>
            <span className="brick-meta"><span className="ghost-plus">+ Exigée, non retenue</span></span>
          </button>
        )
        return (
          <section
            key={l.id}
            className={`level${over === l.id ? ' over' : ''}`}
            style={{ ['--lc' as string]: l.color }}
            aria-label={`Niveau ${l.title}`}
            onDragOver={(e) => {
              if (phase === 'design' && e.dataTransfer.types.includes(MIME)) {
                e.preventDefault()
                e.dataTransfer.dropEffect = 'copy'
                if (over !== l.id) setOver(l.id)
              }
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(null)
            }}
            onDrop={(e) => phase === 'design' && onDrop(e, l)}
          >
            <header className="level-head">
              <span className="level-n">{idx + 1}</span>
              <div>
                <h3>{l.title}</h3>
                <p>{l.question}</p>
              </div>
              <span className={`level-count${missing.length === 0 ? ' full' : ''}`} title="Briques exigées par l'ISO 56001 retenues dans ce niveau">
                {required.length - missing.length} / {required.length} exigées
              </span>
            </header>
            <div className="level-body">
              {l.id === 'operationnel' && (chain.some((c) => c.node) || (phase === 'design' && showMissing)) && (
                <div className="chain" aria-label="Chaîne de réalisation">
                  {chain.map((c, i) => {
                    const def = blockById(c.id)!
                    const el = c.node ? brickCard(c.node) : phase === 'design' && showMissing ? ghost(def) : null
                    return el ? (
                      <span className="chain-step" key={c.id}>
                        {i > 0 && <span className="chain-arrow" aria-hidden>→</span>}
                        {el}
                      </span>
                    ) : null
                  })}
                </div>
              )}
              <div className="bricks">
                {others.map(brickCard)}
                {phase === 'design' && showMissing && missingOthers.map(ghost)}
                {nodes.length === 0 && !(phase === 'design' && showMissing && missing.length) && (
                  <p className="level-empty">{phase === 'design' ? 'Déposez ici une brique du catalogue.' : 'Aucune brique retenue à ce niveau.'}</p>
                )}
              </div>
              {phase === 'design' && (
                <button className="link-btn add-free" onClick={() => p.addCustomBrick(l.domains[0])}>+ Brique libre</button>
              )}
            </div>
          </section>
        )
      })}
    </div>
  )

  return (
    <div className={`studio phase-${phase}${selected ? ' with-fiche' : ''}`}>
      {phase === 'design' ? (
        <aside className={`catalogue${catOpen ? ' open' : ''}`} aria-label="Catalogue de briques">
          <button className="cat-toggle btn" onClick={() => setCatOpen((o) => !o)} aria-expanded={catOpen}>
            {catOpen ? 'Fermer le catalogue' : 'Ouvrir le catalogue de briques'}
          </button>
          <div className="cat-rail" role="tablist" aria-orientation="vertical" aria-label="Niveaux du système">
            {LEVELS.map((l, i) => {
              const all = BLOCKS.filter((b) => l.domains.includes(b.domain))
              const inSys = all.filter((b) => present.has(b.id)).length
              return (
                <button
                  key={l.id}
                  role="tab"
                  aria-selected={!q && tab === l.id}
                  className={`rail-tab${!q && tab === l.id ? ' on' : ''}`}
                  style={{ ['--lc' as string]: l.color }}
                  onClick={() => {
                    setTab(l.id)
                    setQuery('')
                  }}
                >
                  <span className="rail-n">{i + 1}</span>
                  <span className="rail-t">{l.title}</span>
                  <span className="rail-c">{inSys}/{all.length}</span>
                </button>
              )
            })}
            <button role="tab" aria-selected={!q && tab === 'tout'} className={`rail-tab${!q && tab === 'tout' ? ' on' : ''}`} onClick={() => { setTab('tout'); setQuery('') }}>
              <span className="rail-n">∑</span>
              <span className="rail-t">Tout le catalogue</span>
              <span className="rail-c">{present.size}/{BLOCKS.length}</span>
            </button>
          </div>
          <div className="cat-list">
            <input className="input" type="search" placeholder="Chercher une brique" aria-label="Chercher une brique" value={query} onChange={(e) => setQuery(e.target.value)} />
            <p className="hint">Glissez une brique vers le centre, ou cliquez dessus.</p>
            <ul>
              {catalogue.map((b) => {
                const inId = present.get(b.id)
                return (
                  <li key={b.id}>
                    <button
                      className={`cat-card lvl-${b.level}${inId ? ' in' : ''}`}
                      style={{ ['--lc' as string]: levelOfDomain(b.domain).color }}
                      draggable={!inId}
                      onDragStart={(e) => {
                        e.dataTransfer.setData(MIME, b.id)
                        e.dataTransfer.setData('text/plain', b.title)
                        e.dataTransfer.effectAllowed = 'copy'
                      }}
                      onClick={() => (inId ? p.select(inId) : p.addBrick(b.id))}
                      title={inId ? 'Déjà dans votre système : cliquez pour ouvrir' : b.summary}
                    >
                      <span className="cat-title">{b.title}</span>
                      <span className="cat-meta">
                        <span className={`badge badge-${b.level}`}>{LEVEL_LABEL[b.level]}</span>
                        {inId && <span className="in-sys">✓ Dans le système</span>}
                      </span>
                      <span className="cat-meta">
                        <Cost n={b.cost} />
                        <ImpactChips def={b} />
                      </span>
                    </button>
                  </li>
                )
              })}
              {catalogue.length === 0 && <li className="hint">Aucune brique ne correspond.</li>}
            </ul>
            <button
              className="cat-card free"
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData(MIME, 'libre')
                e.dataTransfer.effectAllowed = 'copy'
              }}
              onClick={() => p.addCustomBrick(tab === 'tout' ? 'contexte' : LEVELS.find((l) => l.id === tab)!.domains[0])}
            >
              <span className="cat-title">+ Brique libre</span>
              <span className="cat-meta">Une brique à vous, hors catalogue. Déposez-la dans le niveau de votre choix.</span>
            </button>
          </div>
        </aside>
      ) : (
        <aside className="catalogue locked" aria-label="Catalogue de briques">
          <div className="locked-card">
            <strong>Design validé{state.designValidatedAt ? ` le ${frDate(state.designValidatedAt)}` : ''}</strong>
            <p>Le catalogue est fermé : le système se {phase === 'build' ? 'construit' : 'pilote'} à partir du design retenu.</p>
            <button className="btn" onClick={() => p.requestPhase('design')}>Rouvrir le design</button>
          </div>
          {phase === 'build' && (
            <div className="locked-card">
              <strong>À faire en Build</strong>
              <p>Pour chaque brique : choisir ses outils, nommer un responsable, fixer une échéance, puis la passer « En place ».</p>
            </div>
          )}
          {phase === 'run' && (
            <div className="locked-card">
              <strong>À faire en Run</strong>
              <p>Noter l'état de fonctionnement des briques, tenir les rendez-vous du système et consigner les améliorations.</p>
            </div>
          )}
        </aside>
      )}

      <div className="center">
        {phase === 'run' && (
          <div className="subtabs" role="tablist">
            <button role="tab" aria-selected={runTab === 'systeme'} className={runTab === 'systeme' ? 'on' : ''} onClick={() => setRunTab('systeme')}>Système</button>
            <button role="tab" aria-selected={runTab === 'rendez-vous'} className={runTab === 'rendez-vous' ? 'on' : ''} onClick={() => setRunTab('rendez-vous')}>
              Rendez-vous{lateRituals > 0 && <span className="count warn">{lateRituals}</span>}
            </button>
            <button role="tab" aria-selected={runTab === 'journal'} className={runTab === 'journal' ? 'on' : ''} onClick={() => setRunTab('journal')}>
              Journal d'amélioration{openJournal > 0 && <span className="count">{openJournal}</span>}
            </button>
          </div>
        )}
        {(phase !== 'run' || runTab === 'systeme') && board}
        {phase === 'run' && runTab === 'rendez-vous' && <Rituals rituals={state.rituals} set={p.setRituals} />}
        {phase === 'run' && runTab === 'journal' && <Journal journal={state.journal} set={p.setJournal} />}
      </div>

      {selected && (
        <Fiche
          key={selected.id}
          id={selected.id}
          data={selected.data}
          state={state}
          update={(patch) => p.updateBrick(selected.id, patch)}
          remove={() => p.removeBrick(selected.id)}
          close={() => p.select(null)}
          addTool={(toolId) => p.addTool(selected.id, toolId)}
          showPrompt={p.showPrompt}
        />
      )}
    </div>
  )
}

function Rituals({ rituals, set }: { rituals: Ritual[]; set: (r: Ritual[]) => void }) {
  const [title, setTitle] = useState('')
  const patch = (id: string, x: Partial<Ritual>) => set(rituals.map((r) => (r.id === id ? { ...r, ...x } : r)))
  return (
    <div className="panel">
      <h3>Rendez-vous du système</h3>
      <p className="hint">Les rendez-vous récurrents qui font vivre le système. IM Studio signale ceux qui sont en retard.</p>
      <table className="table">
        <thead>
          <tr><th>Rendez-vous</th><th>Tous les</th><th>Dernière tenue</th><th>Prochaine</th><th></th></tr>
        </thead>
        <tbody>
          {rituals.map((r) => {
            const st = ritualStatus(r)
            return (
              <tr key={r.id}>
                <td><input className="input" aria-label="Intitulé" value={r.title} onChange={(e) => patch(r.id, { title: e.target.value })} /></td>
                <td className="nowrap">
                  <input className="input num" type="number" min={1} max={60} aria-label="Périodicité en mois" value={r.every} onChange={(e) => patch(r.id, { every: Math.min(60, Math.max(1, Number(e.target.value) || 1)) })} /> mois
                </td>
                <td><input className="input" type="date" aria-label="Dernière tenue" value={r.last ?? ''} max={todayIso()} onChange={(e) => patch(r.id, { last: e.target.value || undefined })} /></td>
                <td>
                  {st.state === 'jamais' && <span className="pill cov-non-couvert">Jamais tenu</span>}
                  {st.state === 'retard' && <span className="pill cov-non-couvert">En retard depuis le {frDate(st.next)}</span>}
                  {st.state === 'ok' && <span className="pill cov-en-place">{frDate(st.next)}</span>}
                </td>
                <td className="nowrap">
                  <button className="btn small" onClick={() => patch(r.id, { last: todayIso() })}>Tenu aujourd'hui</button>
                  <button className="icon-btn" aria-label={`Supprimer ${r.title}`} onClick={() => set(rituals.filter((x) => x.id !== r.id))}>✕</button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <form
        className="add-row"
        onSubmit={(e) => {
          e.preventDefault()
          if (!title.trim()) return
          set([...rituals, { id: uid(), title: title.trim(), every: 12 }])
          setTitle('')
        }}
      >
        <input className="input" placeholder="Ajouter un rendez-vous (ex. comité innovation)" aria-label="Nouveau rendez-vous" value={title} onChange={(e) => setTitle(e.target.value)} />
        <button className="btn" type="submit" disabled={!title.trim()}>Ajouter</button>
      </form>
    </div>
  )
}

const KIND_LABEL: Record<JournalEntry['kind'], string> = {
  amelioration: 'Amélioration',
  'non-conformite': 'Écart ou non-conformité',
  decision: 'Décision',
}

function Journal({ journal, set }: { journal: JournalEntry[]; set: (j: JournalEntry[]) => void }) {
  const [text, setText] = useState('')
  const [kind, setKind] = useState<JournalEntry['kind']>('amelioration')
  return (
    <div className="panel">
      <h3>Journal d'amélioration</h3>
      <p className="hint">Consignez les écarts constatés, les améliorations décidées et les décisions de la direction. Cochez quand c'est traité.</p>
      <form
        className="add-row"
        onSubmit={(e) => {
          e.preventDefault()
          if (!text.trim()) return
          set([{ id: uid(), date: todayIso(), kind, text: text.trim(), done: false }, ...journal])
          setText('')
        }}
      >
        <select className="select" aria-label="Type d'entrée" value={kind} onChange={(e) => setKind(e.target.value as JournalEntry['kind'])}>
          {(Object.keys(KIND_LABEL) as JournalEntry['kind'][]).map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}
        </select>
        <input className="input" placeholder="Que s'est-il passé, qu'est-ce qui est décidé ?" aria-label="Nouvelle entrée" value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn" type="submit" disabled={!text.trim()}>Consigner</button>
      </form>
      {journal.length === 0 && <p className="level-empty">Aucune entrée pour l'instant.</p>}
      <ul className="journal">
        {journal.map((j) => (
          <li key={j.id} className={j.done ? 'done' : ''}>
            <label className="el-check">
              <input type="checkbox" checked={j.done} onChange={(e) => set(journal.map((x) => (x.id === j.id ? { ...x, done: e.target.checked } : x)))} />
              <span>
                <span className="j-meta">{frDate(j.date)} · <span className={`j-kind k-${j.kind}`}>{KIND_LABEL[j.kind]}</span></span>
                <span className="el-title">{j.text}</span>
              </span>
            </label>
            <button className="icon-btn" aria-label="Supprimer l'entrée" onClick={() => set(journal.filter((x) => x.id !== j.id))}>✕</button>
          </li>
        ))}
      </ul>
    </div>
  )
}
