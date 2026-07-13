import type { IncomingMessage, ServerResponse } from 'node:http'
import { readJsonBody } from './_lib/readJsonBody.js'
import { kvSet } from '../src/server/kv.js'

const SUBSCRIPTION_KEY = 'push:subscription'

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'POST') {
    res.writeHead(405, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Method not allowed' }))
    return
  }

  try {
    const subscription = await readJsonBody(req)
    await kvSet(SUBSCRIPTION_KEY, subscription)
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ ok: true }))
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Failed to store subscription', detail: String(err) }))
  }
}
