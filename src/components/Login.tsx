import { useState } from 'react'
import { supabase } from '../sync'

const LAST = 'ei-studio:email'

function authMessage(code: string | undefined, fallback: string) {
  if (code === 'email_not_confirmed') return 'Adresse non confirmée : ouvrez le lien reçu par courriel.'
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
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ kind: 'err' | 'ok'; text: string } | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!supabase) return
    setBusy(true)
    setMsg(null)
    const mail = email.trim().toLowerCase()
    localStorage.setItem(LAST, mail)
    if (mode === 'in') {
      const { error } = await supabase.auth.signInWithPassword({ email: mail, password })
      if (error) setMsg({ kind: 'err', text: authMessage(error.code, 'Adresse ou mot de passe incorrect.') })
    } else {
      const { data, error } = await supabase.auth.signUp({ email: mail, password, options: { emailRedirectTo: window.location.origin + window.location.pathname } })
      if (error) setMsg({ kind: 'err', text: authMessage(error.code, 'Création impossible. Vérifiez votre invitation auprès d’un membre.') })
      else if (!data.session) { setMsg({ kind: 'ok', text: 'Demande enregistrée. Confirmez votre adresse via le lien reçu par courriel, puis connectez-vous.' }); setMode('in') }
    }
    setBusy(false)
  }

  return (
    <div className="modal-backdrop login-backdrop">
      <form className="modal login" role="dialog" aria-modal="true" aria-labelledby="login-h" onSubmit={submit}>
        <span className="logo" aria-hidden>EI</span>
        <h1 id="login-h">{mode === 'in' ? 'Connexion à EI Studio' : 'Création du compte'}</h1>
        <p className="hint">{mode === 'in' ? 'Accès réservé aux membres autorisés.' : 'Seules les adresses invitées peuvent créer un compte.'}</p>
        <label className="field">
          <span>Adresse professionnelle</span>
          <input className="input" type="email" name="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="field">
          <span>Mot de passe</span>
          <input className="input" type="password" name="password" autoComplete={mode === 'in' ? 'current-password' : 'new-password'} required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {msg && <p className={msg.kind === 'err' ? 'form-err' : 'form-ok'} role={msg.kind === 'err' ? 'alert' : 'status'}>{msg.text}</p>}
        <button type="submit" className="btn primary" disabled={busy}>{busy ? 'Veuillez patienter…' : mode === 'in' ? 'Se connecter' : 'Créer le compte'}</button>
        <button type="button" className="link-btn" onClick={() => { setMode(mode === 'in' ? 'up' : 'in'); setMsg(null) }}>
          {mode === 'in' ? 'Première connexion : créer le compte' : 'Compte existant : se connecter'}
        </button>
      </form>
    </div>
  )
}
