/* EI Studio : réception des notifications système, y compris quand l'outil est fermé. */
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('push', (e) => {
  let d = {}
  try { d = e.data ? e.data.json() : {} } catch (_) { d = {} }
  const title = typeof d.title === 'string' && d.title ? d.title : 'EI Studio'
  const body = typeof d.body === 'string' ? d.body : ''
  e.waitUntil(self.registration.showNotification(title, { body, icon: 'icon-192.png', badge: 'icon-192.png', tag: 'ei-studio' }))
})
self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) if (c.url.startsWith(self.registration.scope) && 'focus' in c) return c.focus()
      return self.clients.openWindow(self.registration.scope)
    }),
  )
})
