import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { blockById } from './data/blocks'
import {
  brickFromDef,
  buildTemplate,
  uid,
  type SuggestionAction,
  type TemplateKind,
} from './data/logic'
import type { BrickData, DomainId, JournalEntry, Phase, Ritual, SystemState } from './data/types'
import { download, loadLocal, sanitize, saveLocal } from './storage'
import StudioView from './components/StudioView'
import ComplianceView from './components/ComplianceView'
import AssistantView from './components/AssistantView'
import PresentationView from './components/PresentationView'
import PromptModal from './components/PromptModal'
import PhaseBar from './components/PhaseBar'
import GateModal from './components/GateModal'

type View = 'studio' | 'assistant' | 'conformite' | 'presentation'

const today = () => new Date().toISOString().slice(0, 10)

export default function App() {
  const [state, setState] = useState<SystemState>(() => loadLocal() ?? buildTemplate('vide'))
  const [view, setView] = useState<View>('studio')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [prompt, setPrompt] = useState<string | null>(null)
  const [gate, setGate] = useState<null | 'build' | 'run'>(null)
  const [celebrate, setCelebrate] = useState<Phase | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const closePrompt = useCallback(() => setPrompt(null), [])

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

  useEffect(() => {
    if (!toast) return
    const h = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(h)
  }, [toast])
  useEffect(() => {
    if (!celebrate) return
    const h = setTimeout(() => setCelebrate(null), 2200)
    return () => clearTimeout(h)
  }, [celebrate])

  const selected = useMemo(
    () => state.nodes.find((n) => n.id === selectedId) ?? null,
    [state.nodes, selectedId],
  )

  const addBrick = useCallback((defId: string) => {
    const def = blockById(defId)
    if (!def) return
    const existing = stateRef.current.nodes.find((n) => n.data.defId === defId)
    if (existing) {
      setSelectedId(existing.id)
      return
    }
    const id = uid()
    setState((s) =>
      s.nodes.some((n) => n.data.defId === defId)
        ? s
        : { ...s, nodes: [...s.nodes, { id, data: brickFromDef(def) }] },
    )
    setSelectedId(id)
  }, [])

  const addCustomBrick = useCallback((domain: DomainId) => {
    const id = uid()
    setState((s) => ({
      ...s,
      nodes: [
        ...s.nodes,
        {
          id,
          data: { title: 'Nouvelle brique', domain, level: 'facultatif', note: '', owner: '', status: 'a-concevoir', elements: [] },
        },
      ],
    }))
    setSelectedId(id)
  }, [])

  const updateBrick = useCallback(
    (id: string, patch: Partial<BrickData>) =>
      setState((s) => ({
        ...s,
        nodes: s.nodes.map((n) => (n.id === id ? { ...n, data: { ...n.data, ...patch } } : n)),
      })),
    [],
  )

  const removeBrick = useCallback((id: string) => {
    setState((s) => ({ ...s, nodes: s.nodes.filter((n) => n.id !== id) }))
    setSelectedId((cur) => (cur === id ? null : cur))
  }, [])

  const addTool = useCallback((nodeId: string, toolId: string) => {
    setState((s) => ({
      ...s,
      nodes: s.nodes.map((n) => {
        if (n.id !== nodeId) return n
        const tool = blockById(n.data.defId)?.tools.find((tl) => tl.id === toolId)
        if (!tool || n.data.elements.some((e) => e.id === toolId)) return n
        return {
          ...n,
          data: { ...n.data, elements: [...n.data.elements, { id: tool.id, title: tool.title, desc: tool.desc, done: false }] },
        }
      }),
    }))
  }, [])

  const setRituals = useCallback((rituals: Ritual[]) => setState((s) => ({ ...s, rituals })), [])
  const setJournal = useCallback((journal: JournalEntry[]) => setState((s) => ({ ...s, journal })), [])

  const runAction = useCallback(
    (a: SuggestionAction) => {
      if (a.type === 'add-brick') {
        addBrick(a.defId)
        setToast('Brique ajoutée au système')
      } else if (a.type === 'add-tool') {
        addTool(a.nodeId, a.toolId)
        setToast('Outil ajouté à la brique')
      } else {
        setSelectedId(a.nodeId)
        setView('studio')
      }
    },
    [addBrick, addTool],
  )

  const openBrick = useCallback((id: string) => {
    setSelectedId(id)
    setView('studio')
  }, [])

  /** Changement de phase. Avancer passe par une revue ; reculer est libre. */
  const requestPhase = (target: Phase) => {
    const order: Phase[] = ['design', 'build', 'run']
    const cur = order.indexOf(state.phase)
    const tgt = order.indexOf(target)
    if (tgt === cur) return
    if (tgt < cur) {
      setState((s) => ({ ...s, phase: target }))
      setToast(target === 'design' ? 'Design rouvert' : 'Retour en Build')
      return
    }
    if (tgt - cur > 1) {
      setToast('Validez d’abord le design pour passer en Build')
      setGate('build')
      return
    }
    setGate(target === 'build' ? 'build' : 'run')
  }

  const confirmGate = () => {
    if (!gate) return
    setState((s) =>
      gate === 'build'
        ? { ...s, phase: 'build', designValidatedAt: today() }
        : { ...s, phase: 'run', runStartedAt: today() },
    )
    setCelebrate(gate)
    setGate(null)
    setView('studio')
  }

  const newFrom = (kind: TemplateKind) => {
    setMenuOpen(false)
    if (state.nodes.length && !window.confirm('Remplacer le système actuel ? Pensez à l’exporter avant.')) return
    setState({ ...buildTemplate(kind), name: state.name, organisation: state.organisation })
    setSelectedId(null)
  }

  const exportJson = () => {
    setMenuOpen(false)
    download('im-studio-systeme.json', JSON.stringify(state, null, 2), 'application/json')
  }

  const importJson = async (file: File) => {
    try {
      const parsed = sanitize(JSON.parse(await file.text()))
      if (!parsed) throw new Error('format')
      if (state.nodes.length && !window.confirm('Remplacer le système actuel par le fichier importé ?')) return
      setState(parsed)
      setSelectedId(null)
      setToast('Système importé')
    } catch {
      setToast("Fichier illisible : ce n'est pas un export d'IM Studio")
    }
  }

  const TABS: [View, string][] = [
    ['studio', 'Studio'],
    ['assistant', 'Assistant'],
    ['conformite', 'Conformité ISO 56001'],
    ['presentation', 'Présentation'],
  ]

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="logo" aria-hidden>IM</span>
          <div className="brand-fields">
            <span className="product">IM Studio <em>Innovation Management Studio</em></span>
            <div className="brand-inputs">
              <input
                className="name-input"
                aria-label="Nom du système"
                value={state.name}
                onChange={(e) => setState((s) => ({ ...s, name: e.target.value }))}
              />
              <input
                className="org-input"
                aria-label="Organisation"
                placeholder="Nom de l'entreprise"
                value={state.organisation}
                onChange={(e) => setState((s) => ({ ...s, organisation: e.target.value }))}
              />
            </div>
          </div>
        </div>
        <nav className="tabs" role="tablist">
          {TABS.map(([id, label]) => (
            <button key={id} role="tab" aria-selected={view === id} className={view === id ? 'tab active' : 'tab'} onClick={() => setView(id)}>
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
                <button role="menuitem" onClick={() => newFrom('vide')}>Système vide</button>
                <button role="menuitem" onClick={() => newFrom('essentiel')}>Socle essentiel (14 briques)</button>
                <button role="menuitem" onClick={() => newFrom('complet')}>Système complet ISO 56001</button>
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

      <PhaseBar state={state} requestPhase={requestPhase} />

      <main className="main">
        {view === 'studio' && (
          <StudioView
            state={state}
            selected={selected}
            select={setSelectedId}
            addBrick={addBrick}
            addCustomBrick={addCustomBrick}
            updateBrick={updateBrick}
            removeBrick={removeBrick}
            addTool={addTool}
            setRituals={setRituals}
            setJournal={setJournal}
            showPrompt={setPrompt}
            requestPhase={requestPhase}
          />
        )}
        {view === 'assistant' && <AssistantView state={state} runAction={runAction} showPrompt={setPrompt} />}
        {view === 'conformite' && (
          <ComplianceView
            state={state}
            openBrick={openBrick}
            addBrick={(id) => {
              addBrick(id)
              setToast('Brique ajoutée au système')
            }}
          />
        )}
        {view === 'presentation' && <PresentationView state={state} />}
      </main>

      {gate && <GateModal kind={gate} state={state} onCancel={() => setGate(null)} onConfirm={confirmGate} addBrick={addBrick} />}
      {prompt !== null && <PromptModal text={prompt} onClose={closePrompt} />}
      {celebrate && (
        <div className="celebrate" role="status">
          <div className="celebrate-card">
            <span className="celebrate-icon" aria-hidden>{celebrate === 'build' ? '🏗️' : '🚀'}</span>
            <strong>{celebrate === 'build' ? 'Design validé' : 'Système en service'}</strong>
            <span>{celebrate === 'build' ? 'Place à la construction.' : 'Place au pilotage.'}</span>
          </div>
        </div>
      )}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}
