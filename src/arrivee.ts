/* Arrivée depuis le portail innovation. Le portail fait glisser son bloc marine vers la droite en
   laissant son logo ; Studio reprend ce mouvement là où il s'est arrêté et ramène son propre bloc à
   sa place, pendant que le contenu apparaît en fondu. Sans effet si l'on n'arrive pas du portail. */
export function arrivee(): void {
  /* Au départ, on note l'heure : l'accueil du portail ne rejoue pas son animation de lancement. */
  window.addEventListener('pagehide', () => { try { sessionStorage.setItem('ei-portail-depart', String(Date.now())) } catch { /* stockage indisponible */ } })
  const h = document.documentElement
  let depart = 0
  try { depart = Number(sessionStorage.getItem('ei-portail-ouverture') || 0); sessionStorage.removeItem('ei-portail-ouverture') } catch { return }
  if (Date.now() - depart > 6000) return
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  h.classList.add('arrivee')
  const debut = Date.now()
  /* On attend que l'en-tête soit affiché (au plus 2 s), puis on laisse voir l'état de départ un instant. */
  const suite = () => {
    if (!document.querySelector('.topbar') && Date.now() - debut < 2000) { requestAnimationFrame(suite); return }
    setTimeout(() => {
      h.classList.add('arrivee-fin')
      setTimeout(() => h.classList.remove('arrivee', 'arrivee-fin'), 900)
    }, 160)
  }
  suite()
}
