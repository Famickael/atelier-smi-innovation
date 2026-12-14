import { useCallback, useMemo, type DragEvent } from 'react'
import {
  Background,
  Controls,
  MarkerType,
  MiniMap,
  ReactFlow,
  useReactFlow,
  type Connection,
  type Edge,
  type OnEdgesChange,
  type OnNodesChange,
} from '@xyflow/react'
import type { BrickNodeT } from '../App'
import { domainById } from '../data/clauses'
import type { BrickData, DomainId, SystemState } from '../data/types'
import BrickNode from './BrickNode'
import Fiche from './Fiche'
import Palette from './Palette'

interface Props {
  nodes: BrickNodeT[]
  edges: Edge[]
  onNodesChange: OnNodesChange<BrickNodeT>
  onEdgesChange: OnEdgesChange<Edge>
  onConnect: (c: Connection) => void
  selectedId: string | null
  onSelect: (id: string | null) => void
  addBrick: (defId: string, position?: { x: number; y: number }) => string | null
  addCustomBrick: (domain: DomainId, position?: { x: number; y: number }) => void
  updateBrick: (id: string, patch: Partial<BrickData>) => void
  deleteBrick: (id: string) => void
  addTool: (nodeId: string, toolId: string) => void
  state: SystemState
  showPrompt: (text: string) => void
}

const nodeTypes = { brick: BrickNode }
const defaultEdgeOptions = {
  markerEnd: { type: MarkerType.ArrowClosed, width: 18, height: 18 },
  style: { strokeWidth: 1.6 },
}

export default function CanvasView(p: Props) {
  const { screenToFlowPosition } = useReactFlow()
  const placed = useMemo(
    () => new Set(p.nodes.map((n) => n.data.defId).filter((x): x is string => !!x)),
    [p.nodes],
  )
  const selected = p.nodes.find((n) => n.id === p.selectedId) ?? null

  const onDragOver = useCallback((e: DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }, [])

  const onDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault()
      const pos = screenToFlowPosition({ x: e.clientX, y: e.clientY })
      const at = { x: pos.x - 110, y: pos.y - 36 }
      const defId = e.dataTransfer.getData('application/x-smi-brick')
      const custom = e.dataTransfer.getData('application/x-smi-custom')
      if (defId) p.addBrick(defId, at)
      else if (custom) p.addCustomBrick(custom as DomainId, at)
    },
    [screenToFlowPosition, p],
  )

  return (
    <div className="canvas-view">
      <Palette placed={placed} addBrick={(id) => p.addBrick(id)} addCustomBrick={(d) => p.addCustomBrick(d)} />
      <div className="flow-wrap" onDragOver={onDragOver} onDrop={onDrop}>
        <ReactFlow
          nodes={p.nodes}
          edges={p.edges}
          nodeTypes={nodeTypes}
          onNodesChange={p.onNodesChange}
          onEdgesChange={p.onEdgesChange}
          onConnect={p.onConnect}
          onNodeClick={(_, n) => p.onSelect(n.id)}
          onPaneClick={() => p.onSelect(null)}
          defaultEdgeOptions={defaultEdgeOptions}
          fitView
          fitViewOptions={{ padding: 0.15, maxZoom: 1 }}
          minZoom={0.2}
          maxZoom={1.6}
          snapToGrid
          snapGrid={[10, 10]}
          deleteKeyCode={['Backspace', 'Delete']}
          proOptions={{ hideAttribution: true }}
        >
          <Background gap={20} color="#d5dae3" />
          <Controls showInteractive={false} />
          <MiniMap
            pannable
            zoomable
            nodeColor={(n) => domainById((n.data as BrickData).domain).color}
            nodeStrokeWidth={0}
          />
        </ReactFlow>
        {p.nodes.length === 0 && (
          <div className="empty-canvas">
            <strong>Canvas vide</strong>
            <span>Glissez une brique depuis la bibliothèque, ou choisissez un modèle dans le menu Fichier.</span>
          </div>
        )}
        <div className="legend" aria-label="Légende">
          <span><i className="dot status-a-concevoir" /> À concevoir</span>
          <span><i className="dot status-en-cours" /> En cours</span>
          <span><i className="dot status-en-place" /> En place</span>
          <span className="legend-tip">Reliez deux briques en tirant un trait de bord à bord. Suppr efface la sélection.</span>
        </div>
      </div>
      {selected && (
        <Fiche
          key={selected.id}
          id={selected.id}
          data={selected.data}
          state={p.state}
          update={(patch) => p.updateBrick(selected.id, patch)}
          remove={() => p.deleteBrick(selected.id)}
          close={() => p.onSelect(null)}
          addTool={(toolId) => p.addTool(selected.id, toolId)}
          showPrompt={p.showPrompt}
        />
      )}
    </div>
  )
}
