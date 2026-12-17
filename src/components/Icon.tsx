/** Une seule famille d'icônes : trait de 1,75 sur une grille de 24, sans remplissage. */
const PATHS: Record<string, string[]> = {
  idees: ['M9 18h6', 'M10 21h4', 'M12 3a6 6 0 0 0-4 10.5c.6.6 1 1.4 1 2.5h6c0-1.1.4-1.9 1-2.5A6 6 0 0 0 12 3z'],
  vitesse: ['M4 6l7 6-7 6V6z', 'M13 6l7 6-7 6V6z'],
  valeur: ['M6 4h12l3 5-9 11L3 9l3-5z', 'M3 9h18', 'M9 4l3 5 3-5'],
  resilience: ['M12 3l8 3v6c0 4.5-3.2 7.7-8 9-4.8-1.3-8-4.5-8-9V6l8-3z'],
  couverture: ['M4 5h16v14H4z', 'M8 10l2.5 2.5L16 8', 'M8 15h8'],
  principes: ['M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z', 'M15.5 8.5l-2 5-5 2 2-5 5-2z'],
  projets: ['M4 5h4v14H4z', 'M10 5h4v9h-4z', 'M16 5h4v6h-4z'],
  suspendu: ['M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z', 'M10 9v6', 'M14 9v6'],
  cloture: ['M6 21V4', 'M6 4h12l-2.5 4 2.5 4H6'],
  srl: ['M3 20h4v-4h4v-4h4V8h4V4'],
  cadenas: ['M6 11h12v9H6z', 'M8.5 11V8a3.5 3.5 0 0 1 7 0v3'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  down: ['M6 9l6 6 6-6'],
  left: ['M15 5l-7 7 7 7'],
  right: ['M9 5l7 7-7 7'],
  arrow: ['M4 12h16', 'M14 6l6 6-6 6'],
  check: ['M5 12.5l4.5 4.5L19 7'],
  all: ['M4 6h16', 'M4 12h16', 'M4 18h16'],
}

export type IconName = keyof typeof PATHS

export default function Icon({ name, size = 16 }: { name: string; size?: number }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {(PATHS[name] ?? []).map((d) => <path key={d} d={d} />)}
    </svg>
  )
}
