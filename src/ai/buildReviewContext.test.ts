import { describe, expect, it } from 'vitest'
import { buildReviewContext } from './buildReviewContext'
import type { CheckIn, Goal, Habit } from '../db'

function makeGoal(overrides: Partial<Goal>): Goal {
  return {
    id: 'goal-1',
    title: 'Test goal',
    targetDate: null,
    why: 'because',
    status: 'active',
    linkedSystemIds: [],
    linkedHabitIds: ['habit-1'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  }
}

function makeHabit(overrides: Partial<Habit>): Habit {
  return {
    id: 'habit-1',
    name: 'Meditate',
    icon: '',
    colorTag: '',
    systemId: null,
    linkedGoalIds: ['goal-1'],
    frequency: { type: 'daily' },
    why: 'calm',
    difficultyDefault: 3,
    createdAt: new Date().toISOString(),
    archivedAt: null,
    ...overrides,
  }
}

function makeCheckIn(overrides: Partial<CheckIn>): CheckIn {
  return {
    id: crypto.randomUUID(),
    habitId: 'habit-1',
    date: new Date().toISOString().slice(0, 10),
    completed: true,
    mood: 4,
    difficulty: 2,
    note: '',
    timestamp: new Date().toISOString(),
    ...overrides,
  }
}

describe('buildReviewContext', () => {
  it('summarizes active goals/systems/habits with computed stats and recent notes', () => {
    const goal = makeGoal({})
    const habit = makeHabit({})
    const archivedHabit = makeHabit({ id: 'habit-2', archivedAt: new Date().toISOString() })
    const checkIns = [
      makeCheckIn({ date: '2026-07-10', note: 'felt distracted' }),
      makeCheckIn({ date: '2026-05-01', note: 'old note outside the window' }),
    ]

    const context = buildReviewContext(
      [goal],
      [],
      [habit, archivedHabit],
      new Map([['habit-1', checkIns]]),
    )

    expect(context.goals).toHaveLength(1)
    expect(context.goals[0].title).toBe('Test goal')
    expect(context.goals[0].progressStatus).toBeDefined()

    // archived habits are excluded
    expect(context.habits).toHaveLength(1)
    expect(context.habits[0].name).toBe('Meditate')
    expect(context.habits[0].avgMood).toBe(4)

    // only the note inside the recency window is included
    expect(context.habits[0].recentNotes).toHaveLength(1)
    expect(context.habits[0].recentNotes[0].note).toBe('felt distracted')
  })
})
