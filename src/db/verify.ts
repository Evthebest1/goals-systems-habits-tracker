import 'fake-indexeddb/auto'
import assert from 'node:assert'
import { createGoal, getGoal } from './goals'
import { createSystem } from './systems'
import { createHabit } from './habits'
import { checkIn, listCheckInsForHabit } from './checkins'
import { createProposal, listPendingProposals, listProposals, purgeOldProposals, resolveProposal } from './proposals'
import { linkHabitToGoal, linkSystemToGoal } from './links'
import { getForgivingStreak } from './streaks'
import { computeGoalProgress } from './progress'
import type { CheckIn } from './types'

function isoDaysAgo(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() - days)
  return d.toISOString().slice(0, 10)
}

async function main() {
  // --- CRUD + linking ---
  const goal = await createGoal({ title: 'Learn AI', why: 'Build startups' })
  const system = await createSystem({ name: 'Morning routine', type: 'routine' })
  const habit = await createHabit({
    name: 'Read AI news',
    frequency: { type: 'daily' },
    systemId: system.id,
  })

  await linkSystemToGoal(system.id, goal.id)
  const linkedGoal = await getGoal(goal.id)
  assert.deepStrictEqual(linkedGoal?.linkedSystemIds, [system.id], 'goal should link back to system')

  const standaloneHabit = await createHabit({ name: 'Gym', frequency: { type: 'count', count: 3 } })
  await linkHabitToGoal(standaloneHabit.id, goal.id)
  const goalWithHabit = await getGoal(goal.id)
  assert.deepStrictEqual(goalWithHabit?.linkedHabitIds, [standaloneHabit.id], 'goal should link back to habit')

  // --- check-ins, forgiving streak ---
  for (let i = 0; i < 20; i++) {
    // miss exactly one day per week (day index 6), complete the rest
    await checkIn({
      habitId: habit.id,
      date: isoDaysAgo(i),
      completed: i % 7 !== 6,
      mood: 4,
      difficulty: 2,
    })
  }
  const habitCheckIns = await listCheckInsForHabit(habit.id)
  assert.strictEqual(habitCheckIns.length, 20, 'should have 20 check-ins recorded')

  const streak = getForgivingStreak({ type: 'daily' }, habitCheckIns)
  assert.ok(streak >= 2, `expected a forgiving streak of at least 2 weeks, got ${streak}`)

  const noCheckIns: CheckIn[] = []
  assert.strictEqual(getForgivingStreak({ type: 'daily' }, noCheckIns), 0, 'no check-ins means no streak')

  // also keep the standalone habit (count: 3/week) mostly on-pace, every 2 days
  for (let i = 0; i < 20; i += 2) {
    await checkIn({ habitId: standaloneHabit.id, date: isoDaysAgo(i), completed: true, mood: 4, difficulty: 2 })
  }
  const standaloneCheckIns = await listCheckInsForHabit(standaloneHabit.id)

  // --- goal progress ---
  const checkInsByHabitId = new Map([
    [habit.id, habitCheckIns],
    [standaloneHabit.id, standaloneCheckIns],
  ])
  const progress = computeGoalProgress(goalWithHabit!, [system], [habit, standaloneHabit], checkInsByHabitId)
  assert.ok(
    progress.status === 'on_track' || progress.status === 'at_risk',
    `expected decent progress status for a mostly-completed habit, got ${progress.status}`,
  )
  assert.ok(progress.consistency !== null && progress.consistency > 0.5, 'consistency should reflect the check-ins')

  const emptyGoal = await createGoal({ title: 'Untouched goal' })
  const emptyProgress = computeGoalProgress(emptyGoal, [], [], new Map())
  assert.strictEqual(emptyProgress.status, 'no_data', 'goal with no linked habits should report no_data')

  // --- AI proposals + retention ---
  const proposal = await createProposal({
    type: 'new_habit',
    payload: { name: 'Cold shower' },
    reasoning: 'Test reasoning',
  })
  assert.strictEqual((await listPendingProposals()).length, 1, 'should have one pending proposal')
  await resolveProposal(proposal.id, 'accepted')
  assert.strictEqual((await listPendingProposals()).length, 0, 'resolved proposal should no longer be pending')

  const farFuture = new Date()
  farFuture.setDate(farFuture.getDate() + 40)
  await purgeOldProposals(farFuture)
  const remaining = await listProposals()
  assert.strictEqual(remaining.length, 0, 'resolved proposal older than retention window should be purged')

  console.log('All Phase 1 data-layer checks passed.')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
