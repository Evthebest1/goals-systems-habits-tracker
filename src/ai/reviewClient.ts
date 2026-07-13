import { createProposal, type ProposalType } from '../db'
import { markReviewRun } from './reviewTrigger'
import type { ReviewContext } from './types'

const PROPOSAL_TYPES: ProposalType[] = ['new_habit', 'new_system', 'retire', 'restructure_goal', 'adjust']

interface RawProposalResponse {
  type?: unknown
  reasoning?: unknown
  payload?: unknown
}

function isProposalType(value: unknown): value is ProposalType {
  return typeof value === 'string' && (PROPOSAL_TYPES as string[]).includes(value)
}

/** Calls the AI review endpoint and persists any valid proposals it returns as pending. */
export async function runReview(context: ReviewContext): Promise<number> {
  const res = await fetch('/api/ai-review', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(context),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error ? `${body.error}: ${body.detail ?? ''}` : `Review request failed (${res.status})`)
  }

  const { proposals } = (await res.json()) as { proposals: RawProposalResponse[] }
  let saved = 0
  for (const p of proposals) {
    if (isProposalType(p.type) && typeof p.reasoning === 'string' && typeof p.payload === 'object' && p.payload) {
      await createProposal({ type: p.type, reasoning: p.reasoning, payload: p.payload as Record<string, unknown> })
      saved++
    }
  }
  markReviewRun()
  return saved
}
