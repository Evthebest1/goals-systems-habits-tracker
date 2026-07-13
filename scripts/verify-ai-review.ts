import assert from 'node:assert'
import { generateProposals } from '../src/server/generateProposals'
import type { ReviewContext } from '../src/ai/types'

const sampleContext: ReviewContext = {
  goals: [
    {
      id: 'goal-1',
      title: 'Learn AI and build apps',
      why: 'Core to becoming a successful entrepreneur',
      targetDate: null,
      status: 'active',
      progressStatus: 'at_risk',
      consistency: 0.4,
      linkedSystemIds: [],
      linkedHabitIds: ['habit-1'],
    },
  ],
  systems: [],
  habits: [
    {
      id: 'habit-1',
      name: 'Read AI news',
      why: 'Stay current on the ecosystem',
      systemId: null,
      frequency: 'daily',
      streakWeeks: 0,
      completionRate4wk: 0.3,
      avgMood: 2.5,
      linkedGoalIds: ['goal-1'],
      recentNotes: [
        { date: '2026-07-10', note: 'Kept getting distracted, barely skimmed headlines' },
        { date: '2026-07-08', note: 'Too tired after work to focus' },
      ],
    },
  ],
}

async function main() {
  const proposals = await generateProposals(sampleContext)
  console.log(JSON.stringify(proposals, null, 2))

  assert.ok(Array.isArray(proposals), 'generateProposals should return an array')
  assert.ok(proposals.length <= 4, 'should never propose more than 4 items')
  for (const p of proposals) {
    const proposal = p as Record<string, unknown>
    assert.ok(typeof proposal.type === 'string', 'each proposal needs a type')
    assert.ok(typeof proposal.reasoning === 'string' && proposal.reasoning.length > 0, 'each proposal needs reasoning')
    assert.ok(typeof proposal.payload === 'object' && proposal.payload !== null, 'each proposal needs a payload')
  }

  console.log(`\nOK — real Anthropic API call returned ${proposals.length} well-shaped proposal(s).`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
