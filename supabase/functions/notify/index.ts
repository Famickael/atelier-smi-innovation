// Envoi des notifications système (Web Push) aux autres membres d'EI Studio.
// Appelée par un membre connecté ; n'envoie jamais à l'auteur de l'action.
import { createClient } from 'npm:@supabase/supabase-js@2'
import webpush from 'npm:web-push@3.6.7'

const ORIGINS = ['https://famickael.github.io']
const cors = (origin: string | null) => ({
  'Access-Control-Allow-Origin': origin && ORIGINS.includes(origin) ? origin : ORIGINS[0],
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  Vary: 'Origin',
})
const json = (body: unknown, status: number, origin: string | null) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(origin), 'Content-Type': 'application/json' } })

Deno.serve(async (req: Request) => {
  const origin = req.headers.get('origin')
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors(origin) })
  if (req.method !== 'POST') return json({ error: 'method' }, 405, origin)
  const url = Deno.env.get('SUPABASE_URL')!
  const auth = req.headers.get('Authorization') ?? ''

  // L'appelant doit être un membre autorisé.
  const caller = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } })
  const { data: user } = await caller.auth.getUser()
  const email = user?.user?.email?.toLowerCase()
  const { data: member } = await caller.rpc('is_member')
  if (!email || member !== true) return json({ error: 'forbidden' }, 403, origin)

  let payload: { title?: unknown; body?: unknown; tool?: unknown }
  try { payload = await req.json() } catch { return json({ error: 'body' }, 400, origin) }
  const text = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '')
  const title = text(payload.title, 80) || 'EI Studio'
  const body = text(payload.body, 200)
  if (!body) return json({ error: 'empty' }, 400, origin)

  const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const { data: keys } = await admin.rpc('push_keys')
  const key = Array.isArray(keys) ? keys[0] : null
  if (!key) return json({ error: 'keys' }, 500, origin)
  webpush.setVapidDetails('https://famickael.github.io/atelier-smi-innovation/', key.public_key, key.private_key)

  const { data: subs } = await admin.from('push_subs').select('endpoint,p256dh,auth').neq('email', email)
  const who = email.split('@')[0].replace(/[._-]+/g, ' ')
  const message = JSON.stringify({ title, body: `${body} (${who})` })
  let sent = 0
  const gone: string[] = []
  await Promise.all((subs ?? []).map(async (s) => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, message, { TTL: 3600 })
      sent++
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode
      if (code === 404 || code === 410) gone.push(s.endpoint)
    }
  }))
  if (gone.length) await admin.from('push_subs').delete().in('endpoint', gone)
  return json({ sent }, 200, origin)
})
