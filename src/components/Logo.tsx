/**
 * Marque Studio (ex EI Studio), parente de celle de Sismo : un symbole jaune suivi du mot en minuscules.
 * Le symbole est un double losange (ouvrir, resserrer, deux fois) : le premier au trait, la projection ;
 * le second plein, le réel.
 */
export function Symbole({ className = 'marque-symbole' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 42 22" aria-hidden="true" focusable="false">
      <path d="M2.5 11l9-8.5 9 8.5-9 8.5z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      <path d="M21.5 11l9-8.5 9 8.5-9 8.5z" fill="currentColor" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  )
}

export default function Logo() {
  return (
    <div className="marque">
      <Symbole />
      <h1><span className="lecteur">Studio, Démarche Innovation</span><span aria-hidden="true">studio</span></h1>
    </div>
  )
}
