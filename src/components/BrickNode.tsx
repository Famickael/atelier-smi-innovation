import { memo } from 'react'
import { Handle, Position, type NodeProps } from '@xyflow/react'
import type { BrickNodeT } from '../App'
import { LEVEL_LABEL, STATUS_LABEL } from '../data/blocks'
import { domainById } from '../data/clauses'

function BrickNode({ data, selected }: NodeProps<BrickNodeT>) {
  const d = domainById(data.domain)
  const done = data.elements.filter((e) => e.done).length
  return (
    <div
      className={`brick level-${data.level}${selected ? ' selected' : ''}`}
      style={{ ['--dc' as string]: d.color }}
    >
      <Handle type="target" position={Position.Left} />
      <div className="brick-top">
        <span className="brick-domain">{d.title}</span>
        <span className={`dot status-${data.status}`} title={STATUS_LABEL[data.status]} />
      </div>
      <div className="brick-title">{data.title.trim() || 'Brique sans titre'}</div>
      <div className="brick-foot">
        <span className={`badge badge-${data.level}`}>{LEVEL_LABEL[data.level]}</span>
        {data.elements.length > 0 && (
          <span className="brick-count" title="Éléments faits / éléments">
            {done}/{data.elements.length}
          </span>
        )}
        {data.note.trim() && <span className="brick-note" title="Une note est rédigée">✎</span>}
      </div>
      <Handle type="source" position={Position.Right} />
    </div>
  )
}

export default memo(BrickNode)
