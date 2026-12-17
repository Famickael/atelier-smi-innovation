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
  const [mode, setMode] = useState<'in' | 'up'>('in')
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
    if (mode === 'in') {
      const { error } = await supabase.auth.signInWithPassword({ email: mail, password })
      if (error) setMsg({ kind: 'err', text: authMessage(error.code, 'Identifiant ou mot de passe incorrect.') })
    } else {
      const { data, error } = await supabase.auth.signUp({ email: mail, password })
      // Un identifiant absent de la liste des membres est refusé par la base (erreur 500 sans code).
      if (error) setMsg({ kind: 'err', text: error.status === 500 || error.code === 'unexpected_failure' ? `L’identifiant « ${id} » n’est pas autorisé. Vérifiez l’orthographe, ou demandez à un membre de l’autoriser.` : authMessage(error.code, 'Création impossible. Vérifiez auprès d’un membre que cet identifiant est autorisé.') })
      else if (!data.session) { setMsg({ kind: 'ok', text: 'Compte créé, mais non activé : la confirmation par courriel doit être désactivée dans les réglages de la base.' }); setMode('in') }
    }
    setBusy(false)
  }

  return (
    <div className="modal-backdrop login-backdrop">
      <form className="modal login" role="dialog" aria-modal="true" aria-labelledby="login-h" onSubmit={submit}>
        <h1 id="login-h">{mode === 'in' ? 'Connexion à EI Studio' : 'Création du compte'}</h1>
        <p className="hint">{mode === 'in' ? 'Accès réservé aux membres autorisés.' : 'Seuls les identifiants autorisés peuvent créer un compte. Aucune adresse de messagerie n’est demandée.'}</p>
        <label className="field">
          <span>Identifiant</span>
          <input className="input" type="text" name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required minLength={3} maxLength={30} value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="field">
          <span>Mot de passe</span>
          <input className="input" type="password" name="password" autoComplete={mode === 'in' ? 'current-password' : 'new-password'} required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <label className="check">
          <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} />
          <span>Rester connecté sur cet appareil</span>
        </label>
        <p className="hint">L’identifiant est retenu. Le mot de passe n’est jamais conservé par l’outil : votre navigateur peut proposer de l’enregistrer.</p>
        {msg && <p className={msg.kind === 'err' ? 'form-err' : 'form-ok'} role={msg.kind === 'err' ? 'alert' : 'status'}>{msg.text}</p>}
        <button type="submit" className="btn primary" disabled={busy}>{busy ? 'Veuillez patienter…' : mode === 'in' ? 'Se connecter' : 'Créer le compte'}</button>
        <button type="button" className="link-btn" onClick={() => { setMode(mode === 'in' ? 'up' : 'in'); setMsg(null) }}>
          {mode === 'in' ? 'Première connexion : créer le compte et choisir le mot de passe' : 'Compte existant : se connecter'}
        </button>
      </form>
    </div>
  )
}
