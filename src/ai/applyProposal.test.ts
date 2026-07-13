import { describe, expect, it } from 'vitest'
import { applyProposal } from './applyProposal'
import { createGoal, createHabit, createSystem, getGoal, getHabit, getSystem, listHabits } from '../db'
import type { AIProposal } from '../db'

function makeProposal(overrides: Partial<AIProposal>): AIProposal {
  return {
    id: crypto.randomUUID(),
    type: 'adjust',
    payload: {},
    reasoning: 'test',
    status: 'pending',
    createdAt: new Date().toISOString(),
    ...overrides,
  }
}

describe('applyProposal', () => {
  it('new_habit creates a habit and links it to the given goals', async () => {
    const goal = await createGoal({ title: 'Get fit' })
    const proposal = makeProposal({
      type: 'new_habit',
      payload: { name: 'Stretch', frequency: { type: 'daily' }, goalIds: [goal.id] },
    })

    await applyProposal(proposal)

    const habits = await listHabits()
    const created = habits.find((h) => h.name === 'Stretch')
    expect(created).toBeDefined()
    expect(created!.linkedGoalIds).toContain(goal.id)
    const updatedGoal = await getGoal(goal.id)
    expect(updatedGoal!.linkedHabitIds).toContain(created!.id)
  })

  it('retire with a systemId detaches its habits and deletes the system', async () => {
    const system = await createSystem({ name: 'Morning Routine' })
    const habit = await createHabit({ name: 'Journal', frequency: { type: 'daily' }, systemId: system.id })
    const proposal = makeProposal({ type: 'retire', payload: { systemId: system.id } })

    await applyProposal(proposal)

    expect(await getSystem(system.id)).toBeUndefined()
    const updatedHabit = await getHabit(habit.id)
    expect(updatedHabit!.systemId).toBeNull()
  })

  it('restructure_goal patches the goal', async () => {
    const goal = await createGoal({ title: 'Old title' })
    const proposal = makeProposal({
      type: 'restructure_goal',
      payload: { goalId: goal.id, patch: { title: 'New title', targetDate: '2026-12-01' } },
    })

    await applyProposal(proposal)

    const updated = await getGoal(goal.id)
    expect(updated!.title).toBe('New title')
    expect(updated!.targetDate).toBe('2026-12-01')
  })

  it('adjust patches the named target type', async () => {
    const habit = await createHabit({ name: 'Read', frequency: { type: 'daily' } })
    const proposal = makeProposal({
      type: 'adjust',
      payload: { targetType: 'habit', id: habit.id, patch: { difficultyDefault: 5 } },
    })

    await applyProposal(proposal)

    const updated = await getHabit(habit.id)
    expect(updated!.difficultyDefault).toBe(5)
  })
})
