import { useMemo, useState } from 'react'
import { BLOCKS, LEVEL_LABEL } from '../data/blocks'
import { DOMAINS } from '../data/clauses'
import type { DomainId, Level } from '../data/types'

interface Props {
  placed: Set<string>
  addBrick: (defId: string) => void
  addCustomBrick: (domain: DomainId) => void
}

const LEVELS: Level[] = ['exige', 'recommande', 'facultatif']

export default function Palette({ placed, addBrick, addCustomBrick }: Props) {
  const [q, setQ] = useState('')
  const [levels, setLevels] = useState<Set<Level>>(new Set(LEVELS))
  const [hidePlaced, setHidePlaced] = useState(false)

  const list = useMemo(() => {
    const norm = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    const needle = norm(q.trim())
    return BLOCKS.filter(
      (b) =>
        levels.has(b.level) &&
        (!hidePlaced || !placed.has(b.id)) &&
        (!needle ||
          norm(b.title).includes(needle) ||
          norm(b.summary).includes(needle) ||
          b.tools.some((tl) => norm(tl.title).includes(needle))),
    )
  }, [q, levels, hidePlaced, placed])

  const toggle = (l: Level) =>
    setLevels((s) => {
      const n = new Set(s)
      if (n.has(l)) n.delete(l)
      else n.add(l)
      return n
    })

  return (
    <aside className="palette nokey" aria-label="Bibliothèque de briques">
      <div className="palette-head">
        <h2>Bibliothèque</h2>
        <p className="hint">Glissez une brique sur le canvas, ou cliquez pour l'ajouter.</p>
        <input
          className="input"
          type="search"
          placeholder="Rechercher (ex. portefeuille, critères)"
          aria-label="Rechercher une brique"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div className="chips">
          {LEVELS.map((l) => (
            <button
              key={l}
              className={`chip badge-${l}${levels.has(l) ? '' : ' off'}`}
              aria-pressed={levels.has(l)}
              onClick={() => toggle(l)}
            >
              {LEVEL_LABEL[l]}
            </button>
          ))}
        </div>
        <label className="check">
          <input type="checkbox" checked={hidePlaced} onChange={(e) => setHidePlaced(e.target.checked)} />
          Masquer les briques déjà posées
        </label>
      </div>
      <div className="palette-list">
        {list.length === 0 && <p className="hint no-result">Aucune brique ne correspond. Modifiez la recherche ou les filtres, ou créez une brique libre.</p>}
        {DOMAINS.map((d) => {
          const items = list.filter((b) => b.domain === d.id)
          return (
            <section key={d.id} className="palette-group">
              <h3 style={{ color: d.color }}>
                {d.clause}. {d.title}
              </h3>
              {items.map((b) => {
                const isPlaced = placed.has(b.id)
                return (
                  <button
                    key={b.id}
                    className={`pal-item level-${b.level}${isPlaced ? ' placed' : ''}`}
                    style={{ ['--dc' as string]: d.color }}
                    draggable={!isPlaced}
                    onDragStart={(e) => {
                      e.dataTransfer.setData('application/x-smi-brick', b.id)
                      e.dataTransfer.effectAllowed = 'move'
                    }}
                    onClick={() => addBrick(b.id)}
                    title={isPlaced ? 'Déjà posée : cliquer pour la sélectionner' : b.summary}
                  >
                    <span className="pal-title">{b.title}</span>
                    <span className="pal-meta">
                      <span className={`badge badge-${b.level}`}>{LEVEL_LABEL[b.level]}</span>
                      {isPlaced && <span className="pal-placed">posée ✓</span>}
                    </span>
                  </button>
                )
              })}
              <button
                className="pal-custom"
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('application/x-smi-custom', d.id)
                  e.dataTransfer.effectAllowed = 'move'
                }}
                onClick={() => addCustomBrick(d.id)}
              >
                + Brique libre
              </button>
            </section>
          )
        })}
      </div>
    </aside>
  )
}
