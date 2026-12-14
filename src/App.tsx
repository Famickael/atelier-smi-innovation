import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  addEdge,
  useEdgesState,
  useReactFlow,
  useNodesState,
  type Connection,
  type Edge,
  type Node,
} from '@xyflow/react'
import { blockById } from './data/blocks'
import { DOMAINS } from './data/clauses'
import {
  brickFromDef,
  buildTemplate,
  COL_W,
  ROW_H,
  uid,
  type SuggestionAction,
  type TemplateKind,
} from './data/logic'
import type { BrickData, DomainId, SystemState } from './data/types'
import { download, loadLocal, sanitize, saveLocal } from './storage'
import CanvasView from './components/CanvasView'
import ComplianceView from './components/ComplianceView'
import AssistantView from './components/AssistantView'
import PresentationView from './components/PresentationView'
import PromptModal from './components/PromptModal'

export type BrickNodeT = Node<BrickData, 'brick'>
type View = 'canvas' | 'assistant' | 'conformite' | 'presentation'

const toNodes = (s: SystemState): BrickNodeT[] =>
  s.nodes.map((n) => ({ id: n.id, type: 'brick', position: { x: n.x, y: n.y }, data: n.data }))
const toEdges = (s: SystemState): Edge[] =>
  s.edges.map((e) => ({ id: e.id, source: e.source, target: e.target }))

const initial = (): SystemState => loadLocal() ?? buildTemplate('essentiel')

export default function App() {
  const first = useRef<SystemState | null>(null)
  if (!first.current) first.current = initial()
  const [nodes, setNodes, onNodesChange] = useNodesState<BrickNodeT>(toNodes(first.current))
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(toEdges(first.current))
  const [meta, setMeta] = useState({
    name: first.current.name,
    organisation: first.current.organisation,
  })
  const [view, setView] = useState<View>('canvas')
  const rf = useReactFlow()
  const [menuOpen, setMenuOpen] = useState(false)
  const [prompt, setPrompt] = useState<string | null>(null)
  const closePrompt = useCallback(() => setPrompt(null), [])
  const [toast, setToast] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const state: SystemState = useMemo(
    () => ({
      version: 1,
      name: meta.name,
      organisation: meta.organisation,
      nodes: nodes.map((n) => ({ id: n.id, x: n.position.x, y: n.position.y, data: n.data })),
      edges: edges.map((e) => ({ id: e.id, source: e.source, target: e.target })),
    }),
    [nodes, edges, meta],
  )

  // Une seule source de vérité pour la sélection : l'état des nœuds React Flow.
  const selectedNodes = nodes.filter((n) => n.selected)
  const selectedId = selectedNodes.length === 1 ? selectedNodes[0].id : null

  const stateRef = useRef(state)
  stateRef.current = state
  useEffect(() => {
    const h = setTimeout(() => saveLocal(state), 400)
    return () => clearTimeout(h)
  }, [state])
  useEffect(() => {
    const flush = () => saveLocal(stateRef.current)
    const onVis = () => document.visibilityState === 'hidden' && flush()
    window.addEventListener('pagehide', flush)
    document.addEventListener('visibilitychange', onVis)
    return () => {
      window.removeEventListener('pagehide', flush)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  const fitSoon = useCallback(() => {
    setTimeout(() => void rf.fitView({ padding: 0.15, maxZoom: 1, minZoom: 0.5, duration: 200 }), 60)
  }, [rf])

  /** Amène une brique au centre de la zone visible. */
  const focusNode = useCallback(
    (id: string) => {
      setTimeout(() => {
        const n = rf.getNode(id)
        if (n) void rf.setCenter(n.position.x + 110, n.position.y + 40, { zoom: Math.max(rf.getZoom(), 0.8), duration: 250 })
      }, 80)
    },
    [rf],
  )

  useEffect(() => {
    if (!toast) return
    const h = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(h)
  }, [toast])

  const loadState = useCallback(
    (s: SystemState) => {
      setNodes(toNodes(s))
      setEdges(toEdges(s))
      setMeta({ name: s.name, organisation: s.organisation })
      fitSoon()
    },
    [setNodes, setEdges, fitSoon],
  )

  const freeSpot = useCallback(
    (domain: DomainId) => {
      const col = DOMAINS.findIndex((d) => d.id === domain)
      const x = col * COL_W
      const ys = nodes.filter((n) => Math.abs(n.position.x - x) < COL_W / 2).map((n) => n.position.y)
      return { x, y: ys.length ? Math.max(...ys) + ROW_H : 0 }
    },
    [nodes],
  )

  const select = useCallback(
    (id: string | null) => {
      setNodes((ns) => ns.map((n) => (n.selected !== (n.id === id) ? { ...n, selected: n.id === id } : n)))
    },
    [setNodes],
  )

  const addBrick = useCallback(
    (defId: string, position?: { x: number; y: number }) => {
      const existing = nodes.find((n) => n.data.defId === defId)
      if (existing) {
        select(existing.id)
        focusNode(existing.id)
        return existing.id
      }
      const def = blockById(defId)
      if (!def) return null
      const id = uid()
      const node: BrickNodeT = {
        id,
        type: 'brick',
        position: position ?? freeSpot(def.domain),
        data: brickFromDef(def),
        selected: true,
      }
      setNodes((ns) => [...ns.map((n) => (n.selected ? { ...n, selected: false } : n)), node])
      if (!position) focusNode(id)
      return id
    },
    [nodes, freeSpot, select, setNodes, focusNode],
  )

  const addCustomBrick = useCallback(
    (domain: DomainId, position?: { x: number; y: number }) => {
      const id = uid()
      const node: BrickNodeT = {
        id,
        type: 'brick',
        position: position ?? freeSpot(domain),
        selected: true,
        data: {
          title: 'Nouvelle brique',
          domain,
          level: 'facultatif',
          note: '',
          owner: '',
          status: 'a-concevoir',
          elements: [],
        },
      }
      setNodes((ns) => [...ns.map((n) => (n.selected ? { ...n, selected: false } : n)), node])
      if (!position) focusNode(id)
    },
    [freeSpot, setNodes, focusNode],
  )

  const updateBrick = useCallback(
    (id: string, patch: Partial<BrickData>) =>
      setNodes((ns) => ns.map((n) => (n.id === id ? { ...n, data: { ...n.data, ...patch } } : n))),
    [setNodes],
  )

  const deleteBrick = useCallback(
    (id: string) => {
      setNodes((ns) => ns.filter((n) => n.id !== id))
      setEdges((es) => es.filter((e) => e.source !== id && e.target !== id))
    },
    [setNodes, setEdges],
  )

  const addTool = useCallback(
    (nodeId: string, toolId: string) => {
      setNodes((ns) =>
        ns.map((n) => {
          if (n.id !== nodeId) return n
          const tool = blockById(n.data.defId)?.tools.find((tl) => tl.id === toolId)
          if (!tool || n.data.elements.some((e) => e.id === toolId)) return n
          return {
            ...n,
            data: {
              ...n.data,
              elements: [...n.data.elements, { id: tool.id, title: tool.title, desc: tool.desc, done: false }],
            },
          }
        }),
      )
    },
    [setNodes],
  )

  const onConnect = useCallback(
    (c: Connection) => {
      if (c.source === c.target) return
      setEdges((es) =>
        es.some((e) => e.source === c.source && e.target === c.target)
          ? es
          : addEdge({ ...c, id: `e-${c.source}-${c.target}` }, es),
      )
    },
    [setEdges],
  )

  const runAction = useCallback(
    (a: SuggestionAction) => {
      if (a.type === 'add-brick') {
        addBrick(a.defId)
        setToast('Brique ajoutée au canvas')
      } else if (a.type === 'add-tool') {
        addTool(a.nodeId, a.toolId)
        setToast('Outil ajouté à la brique')
      } else {
        select(a.nodeId)
        setView('canvas')
        focusNode(a.nodeId)
      }
    },
    [addBrick, addTool, select, focusNode],
  )

  const openBrick = useCallback(
    (id: string) => {
      select(id)
      setView('canvas')
      focusNode(id)
    },
    [select, focusNode],
  )

  const newFrom = (kind: TemplateKind) => {
    setMenuOpen(false)
    if (nodes.length && !window.confirm('Remplacer le système actuel ? Pensez à l’exporter avant.')) return
    loadState({ ...buildTemplate(kind), name: meta.name, organisation: meta.organisation })
  }

  const exportJson = () => {
    setMenuOpen(false)
    download('systeme-innovation.json', JSON.stringify(state, null, 2), 'application/json')
  }

  const importJson = async (file: File) => {
    try {
      const parsed = sanitize(JSON.parse(await file.text()))
      if (!parsed) throw new Error('format')
      if (nodes.length && !window.confirm('Remplacer le système actuel par le fichier importé ?')) return
      loadState(parsed)
      setToast('Système importé')
    } catch {
      setToast("Fichier illisible : ce n'est pas un export de l'atelier")
    }
  }

  const TABS: [View, string][] = [
    ['canvas', 'Canvas'],
    ['assistant', 'Assistant'],
    ['conformite', 'Conformité ISO 56001'],
    ['presentation', 'Présentation'],
  ]

  return (
    <div className="app">
      <header className="topbar nokey">
        <div className="brand">
          <span className="logo" aria-hidden>◈</span>
          <div className="brand-fields">
            <input
              className="name-input"
              aria-label="Nom du système"
              value={meta.name}
              onChange={(e) => setMeta((m) => ({ ...m, name: e.target.value }))}
            />
            <input
              className="org-input"
              aria-label="Organisation"
              placeholder="Nom de l'entreprise"
              value={meta.organisation}
              onChange={(e) => setMeta((m) => ({ ...m, organisation: e.target.value }))}
            />
          </div>
        </div>
        <nav className="tabs" role="tablist">
          {TABS.map(([id, label]) => (
            <button
              key={id}
              role="tab"
              aria-selected={view === id}
              className={view === id ? 'tab active' : 'tab'}
              onClick={() => setView(id)}
            >
              {label}
            </button>
          ))}
        </nav>
        <div
          className="menu-wrap"
          onKeyDown={(e) => {
            if (e.key === 'Escape' && menuOpen) {
              setMenuOpen(false)
              ;(e.currentTarget.querySelector('button') as HTMLButtonElement | null)?.focus()
            }
          }}
        >
          <button className="btn" aria-haspopup="menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
            Fichier ▾
          </button>
          {menuOpen && (
            <>
              <div className="menu-backdrop" onClick={() => setMenuOpen(false)} />
              <div className="menu" role="menu">
                <div className="menu-title">Repartir d'un modèle</div>
                <button role="menuitem" onClick={() => newFrom('essentiel')}>Socle essentiel (14 briques)</button>
                <button role="menuitem" onClick={() => newFrom('complet')}>Système complet ISO 56001</button>
                <button role="menuitem" onClick={() => newFrom('vide')}>Canvas vide</button>
                <div className="menu-sep" />
                <button role="menuitem" onClick={exportJson}>Exporter (JSON)</button>
                <button
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false)
                    fileRef.current?.click()
                  }}
                >
                  Importer (JSON)
                </button>
              </div>
            </>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) void importJson(f)
              e.target.value = ''
            }}
          />
        </div>
      </header>

      <main className="main">
        {view === 'canvas' && (
          <CanvasView
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            selectedId={selectedId}
            onSelect={select}
            addBrick={addBrick}
            addCustomBrick={addCustomBrick}
            updateBrick={updateBrick}
            deleteBrick={deleteBrick}
            addTool={addTool}
            state={state}
            showPrompt={setPrompt}
          />
        )}
        {view === 'assistant' && (
          <AssistantView state={state} runAction={runAction} showPrompt={setPrompt} />
        )}
        {view === 'conformite' && (
          <ComplianceView state={state} openBrick={openBrick} addBrick={(id) => { addBrick(id); setToast('Brique ajoutée au canvas') }} />
        )}
        {view === 'presentation' && <PresentationView state={state} />}
      </main>

      {prompt !== null && <PromptModal text={prompt} onClose={closePrompt} />}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}
