import { useEffect, useRef, useState } from 'react'
import Icon from './Icon'
import { supabase } from '../sync'
import { ID_PATTERN, idToMail } from '../config'

const LAST = 'ei-studio:identifiant'
/** Session limitée à l'onglet quand la case « Rester connecté » est décochée. */
export const TEMP = 'ei-studio:session-temporaire'
export const ONGLET = 'ei-studio:onglet'

function authMessage(code: string | undefined, fallback: string) {
  if (code === 'email_not_confirmed' || code === 'email_address_not_authorized') return 'Compte non activé : la confirmation par courriel doit être désactivée dans les réglages de la base.'
  if (code === 'weak_password') return 'Mot de passe trop faible : 8 caractères au minimum.'
  if (code === 'over_request_rate_limit' || code === 'over_email_send_rate_limit') return 'Trop de tentatives. Réessayez dans quelques minutes.'
  if (!navigator.onLine || !code) return code ? fallback : 'Service injoignable. Vérifiez la connexion et réessayez.'
  return fallback
}

/**
 * Fenêtre de connexion, posée au-dessus du Studio flouté. Elle s'ouvre quand un visiteur demande un espace
 * réservé (Système, Management) et se referme sans connexion : le portefeuille reste alors affiché.
 * Le mot de passe n'est jamais conservé par l'outil.
 */
export default function Login({ espace, close }: { espace?: string; close: () => void }) {
  const idRef = useRef<HTMLInputElement>(null)
  const pwRef = useRef<HTMLInputElement>(null)
  const boxRef = useRef<HTMLFormElement>(null)
  useEffect(() => { (idRef.current?.value ? pwRef.current : idRef.current)?.focus() }, [])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); close() }
      else if (e.key === 'Tab' && boxRef.current) {
        // Le focus reste dans la fenêtre tant qu'elle est ouverte.
        const f = Array.from(boxRef.current.querySelectorAll<HTMLElement>('button, input'))
        const i = f.indexOf(document.activeElement as HTMLElement)
        e.preventDefault()
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length]?.focus()
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [close])
  const [email, setEmail] = useState(() => localStorage.getItem(LAST) ?? '')
  const [password, setPassword] = useState('')
  const [keep, setKeep] = useState(() => localStorage.getItem(TEMP) !== '1')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ kind: 'err' | 'ok'; text: string } | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!supabase) return
    setBusy(true)
    setMsg(null)
    const id = email.trim().toLowerCase()
    if (!ID_PATTERN.test(id)) { setBusy(false); return setMsg({ kind: 'err', text: 'Identifiant : 3 à 30 caractères, lettres sans accent, chiffres, point ou tiret.' }) }
    const mail = idToMail(id)
    localStorage.setItem(LAST, id)
    if (keep) localStorage.removeItem(TEMP)
    else { localStorage.setItem(TEMP, '1'); sessionStorage.setItem(ONGLET, '1') }
    // Un seul geste : connexion ; à la première connexion d'un identifiant autorisé, le compte est créé
    // avec le mot de passe saisi, puis la connexion est relancée (la base confirme le compte d'office).
    const first = await supabase.auth.signInWithPassword({ email: mail, password })
    if (first.error && first.error.code === 'invalid_credentials') {
      const up = await supabase.auth.signUp({ email: mail, password })
      if (up.error) {
        const refused = up.error.status === 500 || up.error.code === 'unexpected_failure'
        const exists = up.error.code === 'user_already_exists'
        setMsg({ kind: 'err', text: exists ? 'Mot de passe incorrect.' : refused ? `L’identifiant « ${id} » n’est pas autorisé. Vérifiez l’orthographe, ou demandez à un membre de l’autoriser.` : authMessage(up.error.code, 'Connexion impossible.') })
      } else if (!up.data.session) {
        const again = await supabase.auth.signInWithPassword({ email: mail, password })
        if (again.error) setMsg({ kind: 'err', text: authMessage(again.error.code, 'Mot de passe incorrect.') })
      }
    } else if (first.error) setMsg({ kind: 'err', text: authMessage(first.error.code, 'Identifiant ou mot de passe incorrect.') })
    setBusy(false)
  }

  return (
    <div className="modal-backdrop login-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) close() }}>
      <form ref={boxRef} className="modal login" role="dialog" aria-modal="true" aria-labelledby="login-h" onSubmit={submit}>
        <button type="button" className="icon-btn login-fermer" aria-label="Fermer et revenir au portefeuille" data-tip="Fermer (Échap)" onClick={close}><Icon name="close" size={20} /></button>
        <h2 id="login-h"><Icon name="cadenas" size={18} /> Connexion à Studio</h2>
        <p className="hint">{espace ? `L’espace ${espace} est réservé aux identifiants autorisés.` : 'Accès réservé aux identifiants autorisés.'} À la première connexion, le mot de passe saisi devient le vôtre.</p>
        <label className="field">
          <span>Identifiant</span>
          <input ref={idRef} className="input" type="text" name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required minLength={3} maxLength={30} value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="field">
          <span>Mot de passe</span>
          <input ref={pwRef} className="input" type="password" name="password" autoComplete="current-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <label className="check">
          <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} />
          <span>Rester connecté sur cet appareil</span>
        </label>
        <p className="hint">L’identifiant est retenu. Le mot de passe n’est jamais conservé par l’outil : votre navigateur peut proposer de l’enregistrer.</p>
        {msg && <p className={msg.kind === 'err' ? 'form-err' : 'form-ok'} role={msg.kind === 'err' ? 'alert' : 'status'}>{msg.text}</p>}
        <button type="submit" className="btn primary" disabled={busy}>{busy ? 'Veuillez patienter…' : 'Se connecter'}</button>
        <button type="button" className="link-btn login-retour" onClick={close}>Revenir au portefeuille</button>
      </form>
    </div>
  )
}
