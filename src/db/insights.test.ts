import { describe, expect, it } from 'vitest'
import {
  averageMoodByHabit,
  bestWorstDay,
  dayOfWeekStats,
  heatmapAggregate,
  heatmapForHabit,
  weeklyDigest,
  weeklyTrend,
} from './insights'
import type { CheckIn, Habit } from './types'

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

function makeHabit(overrides: Partial<Habit>): Habit {
  return {
    id: 'habit-1',
    name: 'Test habit',
    icon: '',
    colorTag: '',
    systemId: null,
    linkedGoalIds: [],
    frequency: { type: 'daily' },
    why: '',
    difficultyDefault: 3,
    createdAt: new Date().toISOString(),
    archivedAt: null,
    ...overrides,
  }
}

describe('dayOfWeekStats + bestWorstDay', () => {
  it('finds the best and worst weekday from mixed completions', () => {
    // 2026-07-13 is a Monday. Mondays: all completed. Tuesdays: all missed.
    const checkIns = [
      makeCheckIn({ date: '2026-07-13', completed: true }), // Mon
      makeCheckIn({ date: '2026-07-20', completed: true }), // Mon
      makeCheckIn({ date: '2026-07-14', completed: false }), // Tue
      makeCheckIn({ date: '2026-07-21', completed: false }), // Tue
    ]
    const stats = dayOfWeekStats(checkIns)
    const monday = stats.find((s) => s.day === 1)!
    const tuesday = stats.find((s) => s.day === 2)!
    expect(monday.rate).toBe(1)
    expect(tuesday.rate).toBe(0)

    const { best, worst } = bestWorstDay(stats)
    expect(best).toBe(1)
    expect(worst).toBe(2)
  })

  it('returns nulls when there is no data', () => {
    expect(bestWorstDay(dayOfWeekStats([]))).toEqual({ best: null, worst: null })
  })
})

describe('averageMoodByHabit', () => {
  it('averages mood per habit and reports null for habits with no check-ins', () => {
    const habitA = makeHabit({ id: 'a' })
    const habitB = makeHabit({ id: 'b' })
    const checkInsByHabitId = new Map([
      ['a', [makeCheckIn({ habitId: 'a', mood: 2 }), makeCheckIn({ habitId: 'a', mood: 4 })]],
      ['b', []],
    ])
    const result = averageMoodByHabit([habitA, habitB], checkInsByHabitId)
    expect(result.get('a')).toBe(3)
    expect(result.get('b')).toBeNull()
  })
})

describe('heatmapForHabit / heatmapAggregate', () => {
  it('maps dates to completion status for one habit', () => {
    const map = heatmapForHabit([
      makeCheckIn({ date: '2026-07-13', completed: true }),
      makeCheckIn({ date: '2026-07-14', completed: false }),
    ])
    expect(map.get('2026-07-13')).toBe(true)
    expect(map.get('2026-07-14')).toBe(false)
  })

  it('aggregates completion ratio across habits sharing a date', () => {
    const habitA = makeHabit({ id: 'a' })
    const habitB = makeHabit({ id: 'b' })
    const checkInsByHabitId = new Map([
      ['a', [makeCheckIn({ habitId: 'a', date: '2026-07-13', completed: true })]],
      ['b', [makeCheckIn({ habitId: 'b', date: '2026-07-13', completed: false })]],
    ])
    const ratios = heatmapAggregate([habitA, habitB], checkInsByHabitId)
    expect(ratios.get('2026-07-13')).toBe(0.5)
  })
})

describe('weeklyDigest', () => {
  it('summarizes the last 7 days across active habits', () => {
    const habit = makeHabit({ id: 'a' })
    const today = new Date('2026-07-13T12:00:00')
    const checkInsByHabitId = new Map([
      [
        'a',
        [
          makeCheckIn({ habitId: 'a', date: '2026-07-13', completed: true, mood: 4 }),
          makeCheckIn({ habitId: 'a', date: '2026-07-12', completed: false, mood: 2 }),
          makeCheckIn({ habitId: 'a', date: '2026-06-01', completed: true, mood: 5 }), // outside the window
        ],
      ],
    ])
    const digest = weeklyDigest([habit], checkInsByHabitId, today)
    expect(digest.totalCount).toBe(2)
    expect(digest.completedCount).toBe(1)
    expect(digest.completionRate).toBe(0.5)
    expect(digest.avgMood).toBe(3)
  })
})

describe('weeklyTrend', () => {
  it('reports one point per week, oldest first, averaged across habits', () => {
    const daily = makeHabit({ id: 'daily', frequency: { type: 'daily' } })
    const today = new Date('2026-07-13T12:00:00') // Monday, start of the current week
    // this week (Mon 13 - Sun 19): fully completed (7/7); no data for prior weeks
    const checkIns = Array.from({ length: 7 }, (_, i) =>
      makeCheckIn({ habitId: 'daily', date: `2026-07-${String(13 + i).padStart(2, '0')}`, completed: true }),
    )
    const checkInsByHabitId = new Map([['daily', checkIns]])
    const points = weeklyTrend([daily], checkInsByHabitId, 3, today)
    expect(points).toHaveLength(3)
    expect(points[2].rate).toBe(1)
    expect(points[0].rate).toBe(0)
    expect(points[0].weekStart < points[2].weekStart).toBe(true)
  })

  it('skips habits with no expected occurrences and reports null when nobody has data', () => {
    const habit = makeHabit({ frequency: { type: 'count', count: 0 } })
    const points = weeklyTrend([habit], new Map(), 1)
    expect(points[0].rate).toBeNull()
  })
})
