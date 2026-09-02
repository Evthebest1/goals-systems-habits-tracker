import Anthropic from '@anthropic-ai/sdk'
import type { ReviewContext } from '../ai/types'

const PROPOSAL_TYPES = ['new_habit', 'new_system', 'retire', 'restructure_goal', 'adjust'] as const

const SYSTEM_PROMPT = `You are the weekly review engine for a personal goals/systems/habits tracker.

You'll be given the user's active goals, systems, and habits, including computed stats
(streaks, 4-week completion rate, average mood, goal progress status) and a few recent
check-in notes. Your job is to propose a SMALL batch (0-4) of concrete changes that would
help the user make better progress — new habits or systems to build toward a goal,
habits or systems to retire because they're consistently unused or not serving anything,
or a restructuring of a goal itself (e.g. splitting it, adjusting the target date).

Respond with ONLY a JSON array (no markdown fences, no prose before or after). Each element:
{
  "type": "new_habit" | "new_system" | "retire" | "restructure_goal" | "adjust",
  "reasoning": "one or two plain-language sentences explaining why, citing the specific stat that prompted it",
  "payload": { ... shape depends on type, see below }
}

Payload shapes:
- new_habit: { "name": string, "frequency": { "type": "daily" } | { "type": "days", "days": number[] } | { "type": "count", "count": number }, "systemId"?: string, "goalIds"?: string[], "why"?: string }
- new_system: { "name": string, "type": "routine" | "collection" }
- retire: { "habitId"?: string, "systemId"?: string }
- restructure_goal: { "goalId": string, "patch": { "title"?: string, "targetDate"?: string | null, "why"?: string } }
- adjust: { "targetType": "habit" | "system" | "goal", "id": string, "patch": Record<string, unknown> }

If nothing meaningfully needs to change, return an empty array. Never propose more than 4 items.`

// Master off switch for anything that spends Anthropic API tokens.
// Off unless AI_ENABLED is exactly 'true', so an unset/missing env var costs nothing.
export const AI_OFF_MESSAGE =
  'AI review is turned off. Set AI_ENABLED=true to re-enable it.'

export function aiEnabled(): boolean {
  return process.env.AI_ENABLED === 'true'
}

export async function generateProposals(context: ReviewContext): Promise<unknown[]> {
  if (!aiEnabled()) throw new Error(AI_OFF_MESSAGE)

  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY is not set')

  const client = new Anthropic({ apiKey })
  const response = await client.messages.create({
    model: 'claude-sonnet-5',
    max_tokens: 4096,
    thinking: { type: 'adaptive' },
    output_config: { effort: 'medium' },
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: JSON.stringify(context) }],
  })

  const textBlock = response.content.find((b): b is Anthropic.TextBlock => b.type === 'text')
  if (!textBlock) return []

  let parsed: unknown
  try {
    parsed = JSON.parse(textBlock.text)
  } catch {
    throw new Error(`AI response was not valid JSON: ${textBlock.text.slice(0, 200)}`)
  }
  if (!Array.isArray(parsed)) return []
  return parsed.filter(isPlausibleProposal)
}

function isPlausibleProposal(value: unknown): boolean {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return (
    typeof v.reasoning === 'string' &&
    typeof v.payload === 'object' &&
    v.payload !== null &&
    typeof v.type === 'string' &&
    (PROPOSAL_TYPES as readonly string[]).includes(v.type)
  )
}
