import { useMemo, useState } from 'react'
import { BLOCKS, blockById, LEVEL_LABEL, STATUS_LABEL } from '../data/blocks'
import { LEVELS, levelOfDomain, PROCESS_CHAIN } from '../data/clauses'
import { INDICATORS } from '../data/impacts'
import { isDescribed } from '../data/logic'
import type { BlockDef, BrickData, DomainId, LevelId, SystemState } from '../data/types'
import Icon from './Icon'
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
  showPrompt: (text: string) => void
  notify: (text: string) => void
}

function ImpactChips({ def }: { def: BlockDef }) {
  return (
    <span className="chips">
      {INDICATORS.filter((i) => def.impact[i.id] > 0).map((i) => (
        <span key={i.id} className={`chip ind-${i.id}`} title={`${i.title} : +${def.impact[i.id]}`}>
          <Icon name={i.id} size={12} />+{def.impact[i.id]}
        </span>
      ))}
    </span>
  )
}

export default function StudioView(p: Props) {
  const { state, selected } = p
  const [tab, setTab] = useState<LevelId | 'tout'>('strategique')
  const [query, setQuery] = useState('')
  const [over, setOver] = useState<LevelId | null>(null)
  const [catOpen, setCatOpen] = useState(false)
  /** Brique en cours de glissement : sert à ne surligner que son niveau. */
  const [dragging, setDragging] = useState<string | null>(null)
  const targetLevel = (payload: string | null) => (payload && payload !== 'libre' ? levelOfDomain(blockById(payload)!.domain).id : null)
  const undescribed = state.nodes.filter((n) => !isDescribed(n.data)).length

  const present = useMemo(() => new Set(state.nodes.map((n) => n.data.defId).filter(Boolean) as string[]), [state.nodes])
  const remaining = BLOCKS.filter((b) => !present.has(b.id))
  const q = query.trim().toLowerCase()
  const catalogue = remaining.filter((b) =>
    q ? (b.title + ' ' + b.summary).toLowerCase().includes(q) : tab === 'tout' || levelOfDomain(b.domain).id === tab,
  )

  const onDrop = (e: React.DragEvent, level: (typeof LEVELS)[number]) => {
    e.preventDefault()
    setOver(null)
    const payload = e.dataTransfer.getData(MIME)
    if (!payload) return
    setDragging(null)
    setCatOpen(false)
    if (payload === 'libre') p.addCustomBrick(level.domains[0])
    else {
      const own = LEVELS.find((l) => l.id === targetLevel(payload))!
      if (own.id !== level.id) p.notify(`Brique rangée dans son niveau : ${own.title}`)
      p.addBrick(payload)
    }
  }

  const brickCard = (n: { id: string; data: BrickData }) => {
    const d = n.data
    const def = blockById(d.defId)
    const late = d.due && d.status !== 'en-place' && d.due < todayIso()
    return (
      <button
        key={n.id}
        className={`brick lvl-${d.level} st-${d.status}${selected?.id === n.id ? ' selected' : ''}`}
        onClick={() => p.select(selected?.id === n.id ? null : n.id)}
        aria-pressed={selected?.id === n.id}
      >
        <span className="brick-title">{d.title.trim() || 'Brique sans titre'}</span>
        <span className="brick-meta">
          <span className={`pill cov-${d.status}`}>{STATUS_LABEL[d.status]}</span>
          {!def && <span className="badge badge-libre">Libre</span>}
          {!isDescribed(d) && <span className="unnoted">à décrire</span>}
        </span>
        {(d.owner.trim() || d.due) && (
          <span className="brick-meta sub">
            {d.owner.trim() && <span>{d.owner}</span>}
            {d.due && <span className={late ? 'late' : ''}>{late ? 'En retard : ' : 'Échéance '}{frDate(d.due)}</span>}
          </span>
        )}
      </button>
    )
  }

  return (
    <div className={`studio${selected ? ' with-fiche' : ''}`}>
      <aside className={`catalogue${catOpen ? ' open' : ''}`} aria-label="Catalogue de briques">
        <button className="cat-toggle btn" onClick={() => setCatOpen((o) => !o)} aria-expanded={catOpen}>
          {catOpen ? 'Fermer le catalogue' : `Ouvrir le catalogue (${remaining.length} briques à ajouter)`}
        </button>
        <div className="cat-rail" role="tablist" aria-orientation="vertical" aria-label="Niveaux du système">
          {LEVELS.map((l, i) => {
            const left = remaining.filter((b) => l.domains.includes(b.domain))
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
                <span className="rail-c">{left.length ? `${left.length} à ajouter` : 'Tout est ajouté'}</span>
              </button>
            )
          })}
          <button role="tab" aria-selected={!q && tab === 'tout'} className={`rail-tab${!q && tab === 'tout' ? ' on' : ''}`} onClick={() => { setTab('tout'); setQuery('') }}>
            <span className="rail-n"><Icon name="all" size={12} /></span>
            <span className="rail-t">Tout le catalogue</span>
            <span className="rail-c">{remaining.length} à ajouter</span>
          </button>
        </div>
        <div className="cat-list">
          <h2 className="cat-h">Briques à ajouter</h2>
          <input className="input" type="search" placeholder="Chercher une brique" aria-label="Chercher une brique" value={query} onChange={(e) => setQuery(e.target.value)} />
          <p className="hint">Glissez une brique vers le centre, ou cliquez dessus. Quelques questions vous aideront à la décrire.</p>
          <ul>
            {catalogue.map((b) => (
              <li key={b.id}>
                <button
                  className={`cat-card lvl-${b.level}`}
                  style={{ ['--lc' as string]: levelOfDomain(b.domain).color }}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData(MIME, b.id)
                    setDragging(b.id)
                    e.dataTransfer.setData('text/plain', b.title)
                    e.dataTransfer.effectAllowed = 'copy'
                  }}
                  onDragEnd={() => { setDragging(null); setOver(null) }}
                  onClick={() => { setCatOpen(false); p.addBrick(b.id) }}
                  title={b.summary}
                >
                  <span className="cat-title"><i className="lvl-dot" />{b.title}</span>
                  <span className="cat-meta">
                    <span className={`badge badge-${b.level}`}>{LEVEL_LABEL[b.level]}</span>
                    <ImpactChips def={b} />
                  </span>
                </button>
              </li>
            ))}
            {catalogue.length === 0 && <li className="hint cat-empty">{q ? 'Aucune brique à ajouter ne correspond.' : 'Toutes les briques de ce niveau sont dans votre système.'}</li>}
          </ul>
          <button
            className="cat-card free"
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData(MIME, 'libre')
              setDragging('libre')
              e.dataTransfer.effectAllowed = 'copy'
            }}
            onDragEnd={() => { setDragging(null); setOver(null) }}
            onClick={() => p.addCustomBrick(tab === 'tout' ? 'contexte' : LEVELS.find((l) => l.id === tab)!.domains[0])}
          >
            <span className="cat-title">+ Brique libre</span>
            <span className="cat-meta">Une brique à vous, hors catalogue.</span>
          </button>
        </div>
      </aside>

      <div className="center">
        <div className="board">
          <div className="board-tools">
            <h2 className="board-h">Votre système <span className="count">{state.nodes.length} brique{state.nodes.length > 1 ? 's' : ''}</span>{undescribed > 0 && <span className="count warn">{undescribed} à décrire</span>}</h2>
            {state.nodes.length === 0 && <p className="hint">Il est vide pour l'instant. Piochez une première brique dans le catalogue, ou partez d'un modèle (menu Fichier).</p>}
          </div>
          {LEVELS.map((l, idx) => {
            const nodes = state.nodes.filter((n) => l.domains.includes(n.data.domain))
            const required = BLOCKS.filter((b) => b.level === 'exige' && l.domains.includes(b.domain))
            const got = required.filter((b) => present.has(b.id)).length
            const chainIds = l.id === 'operationnel' ? PROCESS_CHAIN : []
            const chain = chainIds.map((id) => nodes.find((n) => n.data.defId === id)).filter(Boolean) as typeof nodes
            const others = nodes.filter((n) => !chainIds.includes(n.data.defId ?? ''))
            return (
              <section
                key={l.id}
                className={`level${(dragging && dragging !== 'libre' ? targetLevel(dragging) === l.id : over === l.id) ? ' over' : ''}`}
                style={{ ['--lc' as string]: l.color }}
                aria-label={`Niveau ${l.title}`}
                onDragOver={(e) => {
                  if (e.dataTransfer.types.includes(MIME)) {
                    e.preventDefault()
                    e.dataTransfer.dropEffect = 'copy'
                    if (over !== l.id) setOver(l.id)
                  }
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(null)
                }}
                onDrop={(e) => onDrop(e, l)}
              >
                <header className="level-head">
                  <span className="level-n">{idx + 1}</span>
                  <div>
                    <h3>{l.title}</h3>
                    <p>{l.question}</p>
                  </div>
                  <span className={`level-count${got === required.length ? ' full' : ''}`} title="Briques exigées par l'ISO 56001 présentes dans ce niveau">
                    {got} / {required.length} exigées
                  </span>
                </header>
                <div className="level-body">
                  {chain.length > 0 && (
                    <div className="chain" aria-label="Chaîne de réalisation">
                      {chain.map((n, i) => (
                        <span className="chain-step" key={n.id}>
                          {i > 0 && <span className="chain-arrow"><Icon name="arrow" /></span>}
                          {brickCard(n)}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="bricks">
                    {others.map(brickCard)}
                    {nodes.length === 0 && <p className="level-empty">Rien à ce niveau pour l'instant. Déposez ici une brique du catalogue.</p>}
                  </div>
                </div>
              </section>
            )
          })}
        </div>
      </div>

      {selected && (
        <Fiche
          key={selected.id}
          id={selected.id}
          data={selected.data}
          state={state}
          update={(patch) => {
            if (patch.status === 'en-place' && selected.data.status !== 'en-place') p.notify('Brique en run : ses indicateurs passent en réel')
            p.updateBrick(selected.id, patch)
          }}
          remove={() => {
            p.removeBrick(selected.id)
            p.notify('Brique retirée, de retour dans le catalogue')
          }}
          close={() => p.select(null)}
          addTool={(toolId) => p.addTool(selected.id, toolId)}
          showPrompt={p.showPrompt}
        />
      )}
    </div>
  )
}
