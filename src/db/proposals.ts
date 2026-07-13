import { getDB } from './schema'
import { createStore } from './crud'
import type { AIProposal, ProposalStatus, ProposalType } from './types'

const store = createStore('proposals')
const RETENTION_DAYS = 30

export const listProposals = store.list
export const getProposal = store.get

export async function listPendingProposals(): Promise<AIProposal[]> {
  return (await getDB()).getAllFromIndex('proposals', 'status', 'pending')
}

export async function createProposal(input: {
  type: ProposalType
  payload: Record<string, unknown>
  reasoning: string
}): Promise<AIProposal> {
  return store.put({
    id: crypto.randomUUID(),
    type: input.type,
    payload: input.payload,
    reasoning: input.reasoning,
    status: 'pending',
    createdAt: new Date().toISOString(),
  })
}

export async function resolveProposal(id: string, status: Exclude<ProposalStatus, 'pending'>): Promise<AIProposal> {
  const existing = await store.get(id)
  if (!existing) throw new Error(`Proposal not found: ${id}`)
  return store.put({ ...existing, status })
}

/** Deletes resolved proposals older than the retention window. Call on app load. */
export async function purgeOldProposals(now = new Date()): Promise<void> {
  const cutoff = new Date(now.getTime() - RETENTION_DAYS * 24 * 60 * 60 * 1000).toISOString()
  const all = await store.list()
  const stale = all.filter((p) => p.status !== 'pending' && p.createdAt < cutoff)
  await Promise.all(stale.map((p) => store.remove(p.id)))
}
