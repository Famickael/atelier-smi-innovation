import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { blockById } from './data/blocks'
import { brickFromDef, buildTemplate, uid, type TemplateKind } from './data/logic'
import type { BrickData, DomainId, SystemState } from './data/types'
import { download, loadLocal, sanitize, saveLocal } from './storage'
import StudioView from './components/StudioView'
import ComplianceView from './components/ComplianceView'
import PresentationView from './components/PresentationView'
import PromptModal from './components/PromptModal'
import IndicatorBar from './components/IndicatorBar'
import DiagnosticModal from './components/DiagnosticModal'
import Icon from './components/Icon'
import BrickWizard from './components/BrickWizard'

type View = 'studio' | 'conformite' | 'presentation'

export default function App() {
  const [state, setState] = useState<SystemState>(() => loadLocal() ?? buildTemplate('vide'))
  const [view, setView] = useState<View>('studio')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [prompt, setPrompt] = useState<string | null>(null)
  const [diagnostic, setDiagnostic] = useState(false)
  const [wizardId, setWizardId] = useState<string | null>(null)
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

  // Flèches du clavier dans les groupes d'onglets et de choix.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      const role = el.getAttribute?.('role')
      if ((role !== 'tab' && role !== 'radio') || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return
      const group = el.closest('[role=tablist], [role=radiogroup]')
      if (!group) return
      const items = Array.from(group.querySelectorAll<HTMLElement>(`[role=${role}]`))
      const next = items[(items.indexOf(el) + (e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1) + items.length) % items.length]
      e.preventDefault()
      next.focus()
      next.click()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (!toast) return
    const h = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(h)
  }, [toast])
  const selected = useMemo(
    () => state.nodes.find((n) => n.id === selectedId) ?? null,
    [state.nodes, selectedId],
  )

  /** Ajoute une brique du catalogue. Par défaut, ouvre le questionnaire « chez nous ». */
  const addBrick = useCallback((defId: string, ask = true) => {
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
    if (ask) {
      setSelectedId(null)
      setWizardId(id)
    }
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
    setSelectedId(null)
    setWizardId(id)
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

  const openBrick = useCallback((id: string) => {
    setSelectedId(id)
    setView('studio')
  }, [])

  const wizardNode = wizardId ? state.nodes.find((n) => n.id === wizardId) ?? null : null

  const newFrom = (kind: TemplateKind) => {
    setMenuOpen(false)
    if (state.nodes.length && !window.confirm('Remplacer le système actuel ? Pensez à l’exporter avant.')) return
    const tpl = buildTemplate(kind)
    setState({ ...tpl, name: state.name, organisation: state.organisation })
    setSelectedId(null)
    setToast(tpl.nodes.length ? `Modèle chargé : ${tpl.nodes.length} briques, toutes à faire` : 'Système vidé')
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
    ['conformite', 'Couverture ISO 56001'],
    ['presentation', 'Présentation'],
  ]

  return (
    <div className="app">
      <h1 className="sr-only">IM Studio, Innovation Management Studio</h1>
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
            Fichier <Icon name="down" size={14} />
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
                <button role="menuitem" onClick={exportJson}>Enregistrer une copie (fichier)</button>
                <button
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false)
                    fileRef.current?.click()
                  }}
                >
                  Ouvrir une copie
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

      <IndicatorBar state={state} openDiagnostic={() => setDiagnostic(true)} />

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
            showPrompt={setPrompt}
            notify={setToast}
          />
        )}
        {view === 'conformite' && (
          <ComplianceView
            state={state}
            openBrick={openBrick}
            addBrick={addBrick}
          />
        )}
        {view === 'presentation' && <PresentationView state={state} />}
      </main>

      {diagnostic && (
        <DiagnosticModal
          state={state}
          onClose={() => setDiagnostic(false)}
          addBrick={(id) => {
            addBrick(id, false)
            setToast('Brique ajoutée. Ouvrez-la pour la décrire.')
          }}
        />
      )}
      {wizardNode && (
        <BrickWizard
          key={wizardNode.id}
          data={wizardNode.data}
          save={(patch) => {
            updateBrick(wizardNode.id, patch)
            setWizardId(null)
            setToast('Brique ajoutée au système')
          }}
          cancel={() => {
            removeBrick(wizardNode.id)
            setWizardId(null)
          }}
        />
      )}
      {prompt !== null && <PromptModal text={prompt} onClose={closePrompt} />}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}
