import type { ReactNode } from 'react'

/** Barre flottante fixe au bas de l'écran : indicateurs de l'espace à gauche, action d'ajout à droite. */
export default function Dock({ label, add, children }: { label: string; add: ReactNode; children: ReactNode }) {
  return (
    <div className="dock">
      <div className="dock-inds" role="group" aria-label={label}>{children}</div>
      {add}
    </div>
  )
}
