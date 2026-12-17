import { useState } from 'react'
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

/** Fenêtre de connexion, posée au-dessus du Studio flouté. Le mot de passe n'est jamais conservé par l'outil. */
export default function Login() {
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
    <div className="modal-backdrop login-backdrop">
      <form className="modal login" role="dialog" aria-modal="true" aria-labelledby="login-h" onSubmit={submit}>
        <h1 id="login-h">Connexion à EI Studio</h1>
        <p className="hint">Accès réservé aux identifiants autorisés. À la première connexion, le mot de passe saisi devient le vôtre.</p>
        <label className="field">
          <span>Identifiant</span>
          <input className="input" type="text" name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required minLength={3} maxLength={30} value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="field">
          <span>Mot de passe</span>
          <input className="input" type="password" name="password" autoComplete="current-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <label className="check">
          <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} />
          <span>Rester connecté sur cet appareil</span>
        </label>
        <p className="hint">L’identifiant est retenu. Le mot de passe n’est jamais conservé par l’outil : votre navigateur peut proposer de l’enregistrer.</p>
        {msg && <p className={msg.kind === 'err' ? 'form-err' : 'form-ok'} role={msg.kind === 'err' ? 'alert' : 'status'}>{msg.text}</p>}
        <button type="submit" className="btn primary" disabled={busy}>{busy ? 'Veuillez patienter…' : 'Se connecter'}</button>
      </form>
    </div>
  )
}
