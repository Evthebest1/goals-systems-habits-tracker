import { describe, expect, it } from 'vitest'
import { isAtRiskToday } from './streaks'
import type { CheckIn } from './types'

function makeCheckIn(overrides: Partial<CheckIn>): CheckIn {
  return {
    id: crypto.randomUUID(),
    habitId: 'habit-1',
    date: '2026-07-13',
    completed: true,
    mood: 3,
    difficulty: 2,
    note: '',
    timestamp: new Date().toISOString(),
    ...overrides,
  }
}

// 2026-07-13 is a Monday.
const MONDAY = new Date('2026-07-13T12:00:00')
const THURSDAY = new Date('2026-07-16T12:00:00')

describe('isAtRiskToday', () => {
  it('is not at risk if already completed today', () => {
    const checkIns = [makeCheckIn({ date: '2026-07-16', completed: true })]
    expect(isAtRiskToday({ type: 'daily' }, checkIns, THURSDAY)).toBe(false)
  })

  it('a daily habit is not at risk early in the week even with no check-ins yet', () => {
    expect(isAtRiskToday({ type: 'daily' }, [], MONDAY)).toBe(false)
  })

  it('a daily habit becomes at risk once one miss already used and today is the last day it could still recover', () => {
    // Sunday, 5 completed so far this week (Mon-Fri), Sat missed — expected 7, need 6 to keep streak.
    // Today (Sun) is the only day left; missing it means max reachable = 5 < 6.
    const sunday = new Date('2026-07-19T12:00:00')
    const checkIns = [
      makeCheckIn({ date: '2026-07-13', completed: true }),
      makeCheckIn({ date: '2026-07-14', completed: true }),
      makeCheckIn({ date: '2026-07-15', completed: true }),
      makeCheckIn({ date: '2026-07-16', completed: true }),
      makeCheckIn({ date: '2026-07-17', completed: true }),
      makeCheckIn({ date: '2026-07-18', completed: false }),
    ]
    expect(isAtRiskToday({ type: 'daily' }, checkIns, sunday)).toBe(true)
  })

  it('a count-based habit is not at risk if enough days remain to still hit the count', () => {
    expect(isAtRiskToday({ type: 'count', count: 3 }, [], MONDAY)).toBe(false)
  })
})
