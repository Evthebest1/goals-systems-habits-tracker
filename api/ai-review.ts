import type { IncomingMessage, ServerResponse } from 'node:http'
import { generateProposals } from '../src/server/generateProposals.js'
import type { ReviewContext } from '../src/ai/types'
import { readJsonBody } from './_lib/readJsonBody.js'

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'POST') {
    res.writeHead(405, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Method not allowed' }))
    return
  }

  try {
    const context = (await readJsonBody(req)) as ReviewContext
    const proposals = await generateProposals(context)
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ proposals }))
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'AI review failed', detail: String(err) }))
  }
}
