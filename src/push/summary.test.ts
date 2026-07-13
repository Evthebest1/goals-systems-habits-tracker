import { afterEach, describe, expect, it } from 'vitest'
import { computePushSummary } from './summary'
import { checkIn, createHabit } from '../db'
import { todayISO } from '../lib/date'

afterEach(() => {
  localStorage.clear()
})

describe('computePushSummary', () => {
  it('never flags a habit already checked in today, and excludes archived habits', async () => {
    const safe = await createHabit({ name: 'Read', frequency: { type: 'daily' } })
    await checkIn({ habitId: safe.id, date: todayISO(), completed: true, mood: 3, difficulty: 2 })

    const archived = await createHabit({ name: 'Old habit', frequency: { type: 'daily' } })

    const summary = await computePushSummary([safe, { ...archived, archivedAt: new Date().toISOString() }])

    expect(summary.atRiskHabitNames).not.toContain('Read')
    expect(summary.atRiskHabitNames).not.toContain('Old habit')
    expect(typeof summary.reviewReady).toBe('boolean')
  })

  it('reviewReady is true when no review has ever run', async () => {
    const summary = await computePushSummary([])
    expect(summary.reviewReady).toBe(true)
  })
})
