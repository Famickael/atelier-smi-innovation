import type { SupabaseClient } from '@supabase/supabase-js'
import { PUSH_PUBLIC_KEY } from './config'

/** Notifications système (Web Push) : reçues même quand l'outil est fermé, une fois activées sur l'appareil. */
export const pushSupported = () =>
  typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && location.protocol === 'https:' && Boolean(PUSH_PUBLIC_KEY)

const keyBytes = (b64: string) => {
  const s = atob((b64 + '='.repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(s, (c) => c.charCodeAt(0))
}
const registration = () => navigator.serviceWorker.register('./sw.js', { scope: './' })

export async function pushEnabled(): Promise<boolean> {
  if (!pushSupported() || Notification.permission !== 'granted') return false
  const reg = await navigator.serviceWorker.getRegistration('./')
  return Boolean(reg && (await reg.pushManager.getSubscription()))
}

/** Active les notifications sur cet appareil. Renvoie un message d'erreur, ou null si tout s'est bien passé. */
export async function enablePush(sb: SupabaseClient): Promise<string | null> {
  if (!pushSupported()) return 'Ce navigateur ne permet pas les notifications. Sur iPhone et iPad, ajoutez d’abord EI Studio à l’écran d’accueil.'
  const perm = await Notification.requestPermission()
  if (perm !== 'granted') return 'Les notifications sont bloquées pour ce site dans les réglages du navigateur.'
  try {
    const reg = await registration()
    await navigator.serviceWorker.ready
    const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(PUSH_PUBLIC_KEY) }))
    const j = sub.toJSON()
    const { error } = await sb.from('push_subs').upsert({ endpoint: sub.endpoint, p256dh: j.keys?.p256dh ?? '', auth: j.keys?.auth ?? '' })
    if (error) { await sub.unsubscribe(); return 'L’abonnement n’a pas pu être enregistré.' }
    return null
  } catch {
    return 'L’activation a échoué. Réessayez dans un instant.'
  }
}

export async function disablePush(sb: SupabaseClient): Promise<void> {
  const reg = await navigator.serviceWorker.getRegistration('./')
  const sub = await reg?.pushManager.getSubscription()
  if (!sub) return
  await sb.from('push_subs').delete().eq('endpoint', sub.endpoint)
  await sub.unsubscribe()
}

/** Prévient les autres membres. Sans effet si personne n'a activé les notifications. */
export function notifyOthers(sb: SupabaseClient, body: string) {
  void sb.functions.invoke('notify', { body: { title: 'EI Studio', body } }).catch(() => undefined)
}
