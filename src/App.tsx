import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import Icon from './components/Icon'
import InfoModal from './components/InfoModal'
import Login, { ONGLET, TEMP } from './components/Login'
import StudioView from './components/StudioView'
import ProcessView from './components/ProcessView'
import ProjectsView from './components/ProjectsView'
import Tip, { openInfo, TipLayer } from './components/Tip'
import Logo from './components/Logo'
import { mailToId } from './config'
import { disablePush, enablePush, pushEnabled } from './push'
import { DEF } from './data/glossary'
import { coverage, emptySystem, indicators, principlesRate, type SystemV3 } from './data/model'
import Visite, { noterVisite, OffreVisite, visiteVue } from './components/Visite'
import { loadLocal, saveLocal } from './storage'
import { applyRow, invite, loadPublicProjects, remoteEnabled, supabase, Sync, type SaveState } from './sync'

type SpaceId = 'systeme' | 'processus' | 'projets'
const SPACES: { id: SpaceId; label: string; title: string; tip: string }[] = [
  { id: 'systeme', label: 'Système', title: 'Système de management de l’innovation', tip: 'Ensemble des éléments par lesquels l’organisme oriente, soutient et améliore son innovation. Il se situe au niveau de l’organisme et vaut pour tous les projets.' },
  { id: 'processus', label: 'Management', title: 'Management de l’innovation', tip: 'Conduite d’une initiative, de l’opportunité à la solution déployée. Il s’applique à un projet : c’est le processus projet d’innovation.' },
  { id: 'projets', label: 'Innovation', title: 'Innovation', tip: 'Entité nouvelle ou modifiée qui crée de la valeur. C’est le résultat : le produit ou le service issu d’un projet.' },
]
/** Espaces réservés aux membres connectés. Le portefeuille (Innovation) est ouvert à tous, en lecture. */
const RESERVES: SpaceId[] = ['systeme', 'processus']
const TOPIC: Record<SpaceId, string> = { systeme: 'systeme', processus: 'processus', projets: 'innovation' }

const hhmm = (d: Date) => d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })

export default function App() {
  const [sys, setSys] = useState<SystemV3>(() => loadLocal() ?? emptySystem())
  const [save, setSave] = useState<{ state: SaveState; at?: Date }>({ state: remoteEnabled ? 'loading' : 'local', at: undefined })
  const [session, setSession] = useState<Session | null>(null)
  const [authReady, setAuthReady] = useState(!remoteEnabled)
  const [others, setOthers] = useState<string[]>([])
  const [toast, setToast] = useState<string | null>(null)
  const [account, setAccount] = useState(false)
  const [info, setInfo] = useState<string | null>(null)
  useEffect(() => {
    const on = (e: Event) => setInfo((e as CustomEvent<string>).detail)
    window.addEventListener('ei-info', on)
    return () => window.removeEventListener('ei-info', on)
  }, [])
  const [space, setSpace] = useState<SpaceId>(() => (SPACES.some((x) => x.id === location.hash.slice(1)) ? (location.hash.slice(1) as SpaceId) : 'projets'))
  /** Portefeuille lu sans connexion (fiches innovation seules). */
  const [vitrine, setVitrine] = useState<SystemV3>(() => emptySystem())
  /** Espace réservé demandé par un visiteur : ouvre la fenêtre de connexion. */
  const [demande, setDemande] = useState<SpaceId | null>(null)
  const sync = useRef<Sync | null>(null)
  const [tour, setTour] = useState(false)
  const [offre, setOffre] = useState(() => !visiteVue())
  useEffect(() => {
    const on = () => { setInfo(null); setDemande(null); setOffre(false); setTour(true) }
    window.addEventListener('ei-visite', on)
    return () => window.removeEventListener('ei-visite', on)
  }, [])
  const finTour = useCallback(() => { noterVisite(); setTour(false) }, [])
  const first = useRef(true)

  const notify = useCallback((text: string) => setToast(text), [])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3200)
    return () => clearTimeout(t)
  }, [toast])

  // Connexion
  useEffect(() => {
    if (!supabase) return
    // Case « Rester connecté » décochée : la session ne survit pas à la fermeture de l'onglet.
    const temp = localStorage.getItem(TEMP) === '1' && sessionStorage.getItem(ONGLET) !== '1'
    void (temp ? supabase.auth.signOut({ scope: 'local' }) : Promise.resolve()).then(() => supabase!.auth.getSession()).then(({ data }) => setSession(data.session)).catch(() => undefined).finally(() => setAuthReady(true))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  // Synchronisation en temps réel, une fois connecté
  const userId = session?.user.id
  useEffect(() => {
    if (!supabase || !session) return
    let cancelled = false
    const s = new Sync(supabase, session, {
      onRemoteRow: (id, raw) => setSys((cur) => applyRow(cur, id, raw)),
      onState: (state, at) => { if (!cancelled) setSave((p) => ({ state, at: at ?? p.at })) },
      onPresence: setOthers,
    })
    void s.start(loadLocal() ?? emptySystem()).then((merged) => {
      if (cancelled || !merged) return
      sync.current = s
      setSys(merged)
    })
    return () => { cancelled = true; s.stop(); sync.current = null; setOthers([]) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId])

  // Enregistrement automatique à chaque modification. Sync ne transmet que ce que ce poste a modifié.
  useEffect(() => {
    if (first.current) { first.current = false; return }
    const okLocal = saveLocal(sys)
    if (sync.current) sync.current.push(sys)
    else if (!remoteEnabled) {
      setSave({ state: 'saving' })
      const t = setTimeout(() => setSave({ state: okLocal ? 'local' : 'error', at: new Date() }), 350)
      return () => clearTimeout(t)
    }
  }, [sys])

  useEffect(() => { history.replaceState(null, '', '#' + space) }, [space])

  // Sans connexion : seul le portefeuille est accessible, en lecture.
  const connu = authReady
  const visiteur = remoteEnabled && connu && !session
  useEffect(() => {
    if (!visiteur || !connu) return
    let annule = false
    const lire = () => { void loadPublicProjects().then((p) => { if (!annule) { if (p) setVitrine(p); setSave({ state: p ? 'saved' : navigator.onLine ? 'error' : 'offline' }) } }) }
    const auRetour = () => { if (document.visibilityState === 'visible') lire() }
    lire()
    document.addEventListener('visibilitychange', auRetour)
    window.addEventListener('online', lire)
    return () => { annule = true; document.removeEventListener('visibilitychange', auRetour); window.removeEventListener('online', lire) }
  }, [visiteur, connu])
  // Un visiteur arrivé sur l'adresse d'un espace réservé voit le portefeuille et la fenêtre de connexion.
  useEffect(() => {
    if (!connu) return
    if (visiteur && RESERVES.includes(space)) { setDemande(space); setSpace('projets') }
    else if (!visiteur && demande) { setSpace(demande); setDemande(null) }
  }, [connu, visiteur, space, demande])
  const ouvrir = (id: SpaceId) => { if (visiteur && RESERVES.includes(id)) setDemande(id); else setSpace(id) }
  const fermerConnexion = useCallback(() => setDemande(null), [])

  const vu = visiteur ? vitrine : sys
  const affiche: SpaceId = visiteur ? 'projets' : space
  const update = useCallback((fn: (s: SystemV3) => SystemV3) => { if (!visiteur) setSys(fn) }, [visiteur])
  const cov = useMemo(() => coverage(sys), [sys])
  const inds = useMemo(() => indicators(sys), [sys])
  const login = visiteur && connu && demande !== null
  const counts: Partial<Record<SpaceId, [number, string]>> = {
    systeme: visiteur ? undefined : [sys.elements.length, `${sys.elements.length} éléments du système`],
    projets: [vu.projects.length, `${vu.projects.length} innovations`],
  }

  const saveLabel: Record<SaveState, string> = {
    local: save.at ? `Enregistré à ${hhmm(save.at)}` : 'Enregistrement auto',
    loading: 'Chargement…',
    saving: 'Enregistrement…',
    saved: save.at ? `Enregistré à ${hhmm(save.at)}` : 'Enregistré',
    offline: 'Hors connexion',
    error: "Échec de l'enregistrement",
  }
  const saveTip: Record<SaveState, string> = {
    local: 'Chaque modification est enregistrée automatiquement sur cet appareil. Le partage en temps réel sera actif dès le raccordement de la base partagée.',
    loading: 'Récupération de la dernière version partagée.',
    saving: 'Modification en cours d’enregistrement.',
    saved: 'Chaque modification est enregistrée automatiquement et visible immédiatement par les autres membres connectés.',
    offline: 'Connexion interrompue. Les modifications sont conservées sur cet appareil et seront transmises au retour de la connexion.',
    error: 'La dernière modification n’a pas pu être enregistrée. Une nouvelle tentative est effectuée automatiquement.',
  }

  const gaugeTip = (i: (typeof inds)[number]) => `${i.plain}\n\nRéel ${i.real} %, projection ${i.projection} %.\n${DEF.reel}\n${DEF.projection}\n${DEF.indicateur}`
  const pr = principlesRate(sys)
  const enCours = vu.projects.filter((p) => p.status === 'actif').length

  return (
    <div className="app">
      <div className={`shell${login ? ' blurred' : ''}`} aria-hidden={login || undefined} {...(login ? ({ inert: '' } as object) : {})}>
        <header className="topbar">
          <Logo />
          <div className="titre-page"><p className="titre-veille">Démarche Innovation</p></div>
          <nav className="spaces" aria-label="Espaces">
            {SPACES.map((x) => (
              <button key={x.id} className={`space-tab${affiche === x.id ? ' on' : ''}${visiteur && RESERVES.includes(x.id) ? ' reserve' : ''}`} aria-current={affiche === x.id ? 'page' : undefined} aria-haspopup={visiteur && RESERVES.includes(x.id) ? 'dialog' : undefined} data-tip={visiteur && RESERVES.includes(x.id) ? `${x.tip}\n\nEspace réservé : une connexion est demandée.` : x.tip} data-tip-title={x.title} data-more={TOPIC[x.id]} onClick={() => ouvrir(x.id)}>
                {visiteur && RESERVES.includes(x.id) && <><Icon name="cadenas" size={13} /><span className="lecteur">Espace réservé, connexion demandée : </span></>}
                <span className="o-lib">{x.label}</span>{counts[x.id] !== undefined && <span className="o-nb" aria-label={counts[x.id]![1]}>{counts[x.id]![0]}</span>}
              </button>
            ))}
            <button className="o-aide" aria-label="Plus d'information sur cet espace" data-tip="Définition détaillée de l'espace affiché." onClick={() => openInfo(TOPIC[affiche])}>?</button>
          </nav>
          <ul className="legende" aria-label="Indicateurs">
            {!visiteur && <>
            <li className="leg conf" tabIndex={0} data-tip-title="Couverture ISO 56001" data-tip={`${DEF.couverture}\n\nRéel ${cov.pctDeployed} %, projection ${cov.pctCovered} %.\n${DEF.reel}\n${DEF.projection}`}>
              <Icon name="couverture" size={16} /><span className="leg-val">{cov.pctDeployed} %</span><span className="lecteur">Couverture ISO 56001</span>
            </li>
            <li className="leg ind-principes" tabIndex={0} data-tip-title="Principes" data-tip={`${DEF.principes}\n\n${pr.done} principes confirmés sur ${pr.total}.`}>
              <Icon name="principes" size={16} /><span className="leg-val">{pr.pct} %</span><span className="lecteur">Principes confirmés</span>
            </li>
            {inds.map((i) => (
              <li key={i.id} className={`leg ind-${i.id}`} tabIndex={0} data-tip-title={i.title} data-tip={gaugeTip(i)}>
                <Icon name={i.id} size={16} /><span className="leg-val">{i.real} %</span><span className="lecteur">{i.title}</span>
              </li>
            ))}
            </>}
            <li className="leg pj" tabIndex={0} data-tip-title="Projets en cours" data-tip="Nombre de fiches de l'espace Innovation au statut En cours.">
              <Icon name="projets" size={16} /><span className="leg-val">{enCours}</span><span className="lecteur">Projets en cours</span>
            </li>
          </ul>
          <div className="session">
            {visiteur && connu && <button className="btn small connexion" data-tip="Les espaces Système et Management sont réservés aux identifiants autorisés." onClick={() => setDemande('systeme')}><Icon name="cadenas" size={14} /> Connexion</button>}
            {!visiteur && <>
            <Tip className="presence" text={others.length > 0 ? `Également connecté en ce moment : ${others.join(', ')}. Les modifications apparaissent en temps réel.` : 'Nombre de personnes connectées au Studio en ce moment. Vous êtes seul pour l’instant.'}>
              <i className="live-dot" /> {others.length + 1} <span className="pres-mot">{others.length ? 'utilisateurs' : 'utilisateur'}</span>
            </Tip>
            <Tip className={`save save-${save.state}`} text={saveTip[save.state]}>
              <span role="status" aria-live="polite">
                {save.state === 'saved' || save.state === 'local' ? <Icon name="check" size={14} /> : <i className="save-dot" />} <span className="save-txt">{(save.state === 'saved' || save.state === 'local') && save.at ? <><span className="save-long">Enregistré à </span>{hhmm(save.at)}</> : saveLabel[save.state]}</span>
              </span>
            </Tip>
            </>}
            {session && (
              <div className="menu-wrap">
                <button className="btn small" aria-expanded={account} onClick={() => setAccount((a) => !a)}>Compte</button>
                {account && <Account email={mailToId(session.user.email ?? '')} close={() => setAccount(false)} notify={notify} quitter={() => setSpace('projets')} />}
              </div>
            )}
          </div>
        </header>

        <main className="main">
          {connu && <>
          {affiche === 'systeme' && <StudioView sys={sys} update={update} notify={notify} />}
          {affiche === 'processus' && <ProcessView sys={sys} update={update} openProjects={() => setSpace('projets')} notify={notify} />}
          {affiche === 'projets' && <ProjectsView sys={vu} update={update} notify={notify} readOnly={visiteur} loading={visiteur && save.state === 'loading'} />}
          </>}
        </main>
      </div>
      {login && <Login espace={SPACES.find((x) => x.id === demande)?.label} close={fermerConnexion} />}
      {!login && connu && offre && !tour && <OffreVisite commencer={() => { setOffre(false); setTour(true) }} fermer={() => { noterVisite(); setOffre(false) }} />}
      {tour && <Visite aller={setSpace} fermer={finTour} visiteur={visiteur} />}
      {toast && <div className="toast" role="status">{toast}</div>}
      {info && <InfoModal topic={info} close={() => setInfo(null)} />}
      <TipLayer />
    </div>
  )
}

function Account({ email, close, notify, quitter }: { email: string; close: () => void; notify: (t: string) => void; quitter: () => void }) {
  const [mail, setMail] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [push, setPush] = useState<boolean | null>(null)
  const [pushErr, setPushErr] = useState<string | null>(null)
  useEffect(() => { void pushEnabled().then(setPush).catch(() => setPush(false)) }, [])
  return (
    <>
      <div className="menu-backdrop" onClick={close} />
      <div className="menu" role="dialog" aria-label="Compte">
        <p className="menu-title">Connecté</p>
        <p className="menu-mail">{email}</p>
        <div className="menu-sep" />
        <form
          className="invite"
          onSubmit={async (e) => {
            e.preventDefault()
            const r = await invite(mail)
            setErr(r)
            if (!r) { notify(`« ${mail.trim().toLowerCase()} » peut désormais créer son compte.`); setMail('') }
          }}
        >
          <label className="field">
            <span>Autoriser un identifiant à rejoindre le Studio</span>
            <input className="input" type="text" required minLength={3} maxLength={30} autoCapitalize="none" spellCheck={false} placeholder="identifiant" value={mail} onChange={(e) => setMail(e.target.value)} />
          </label>
          {err && <p className="form-err" role="alert">{err}</p>}
          <button className="btn small" type="submit">Autoriser</button>
        </form>
        <div className="menu-sep" />
        <div className="invite">
          <p className="hint">Notifications sur cet appareil, même quand Studio est fermé : nouvel élément, élément déployé, nouvelle innovation.</p>
          {pushErr && <p className="form-err" role="alert">{pushErr}</p>}
          <button className="btn small" disabled={push === null} onClick={async () => {
            if (!supabase) return
            setPushErr(null)
            if (push) { await disablePush(supabase); setPush(false); notify('Notifications désactivées sur cet appareil.') }
            else { const r = await enablePush(supabase); setPushErr(r); if (!r) { setPush(true); notify('Notifications activées sur cet appareil.') } }
          }}>{push ? 'Désactiver les notifications' : 'Activer les notifications'}</button>
        </div>
        <div className="menu-sep" />
        <button className="btn small" onClick={() => { quitter(); void supabase?.auth.signOut(); close() }}>Se déconnecter</button>
      </div>
    </>
  )
}
