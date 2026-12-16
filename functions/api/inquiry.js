const json = (data, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })

export async function onRequest({ request, env }) {
  if (request.method !== 'POST') return json({ error: 'method' }, 405)
  const url = new URL(request.url)
  const origin = request.headers.get('origin')
  if (origin && origin !== url.origin) return json({ error: 'origin' }, 403)
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return json({ error: 'type' }, 415)
  }

  const body = await request.json().catch(() => null)
  if (!body || typeof body !== 'object') return json({ error: 'invalid' }, 400)

  // Honeypot anti-spam trap
  if (typeof body.company === 'string' && body.company.trim() !== '') {
    return json({ ok: true, id: 'OK' })
  }

  const template = String(body.template || 'Custom website').trim().slice(0, 60)
  const contact = String(body.contact || '').trim().slice(0, 120)
  const brief = String(body.brief || '').trim().slice(0, 1500)
  const lang = body.lang === 'en' ? 'en' : 'zh'

  if (contact.length < 3 || brief.length < 5) {
    return json({ error: 'validation' }, 400)
  }

  const db = env.ORDERS
  if (!db) return json({ error: 'offline' }, 503)

  const id = 'INQ-' + crypto.randomUUID().slice(0, 8).toUpperCase()
  try {
    await db
      .prepare('INSERT INTO inquiries (id, template, contact, brief, lang) VALUES (?, ?, ?, ?, ?)')
      .bind(id, template, contact, brief, lang)
      .run()
    return json({ ok: true, id })
  } catch (err) {
    console.error('Inquiry insert failed', err?.name)
    return json({ error: 'storage' }, 500)
  }
}
