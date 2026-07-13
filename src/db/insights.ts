import { addDays, completedInWeek, expectedPerWeek, startOfWeek, toISODate } from './streaks'
import type { CheckIn, Habit } from './types'

export interface DayOfWeekStat {
  day: number
  completed: number
  total: number
  rate: number | null
}

/** Completion rate per weekday (0=Sun..6=Sat) across the given check-ins. */
export function dayOfWeekStats(checkIns: CheckIn[]): DayOfWeekStat[] {
  const buckets = Array.from({ length: 7 }, (_, day) => ({ day, completed: 0, total: 0 }))
  for (const c of checkIns) {
    const day = new Date(`${c.date}T00:00:00`).getDay()
    buckets[day].total++
    if (c.completed) buckets[day].completed++
  }
  return buckets.map((b) => ({ ...b, rate: b.total > 0 ? b.completed / b.total : null }))
}

export function bestWorstDay(stats: DayOfWeekStat[]): { best: number | null; worst: number | null } {
  const withData = stats.filter((s) => s.rate !== null)
  if (withData.length === 0) return { best: null, worst: null }
  const best = withData.reduce((a, b) => (b.rate! > a.rate! ? b : a))
  const worst = withData.reduce((a, b) => (b.rate! < a.rate! ? b : a))
  return { best: best.day, worst: worst.day }
}

/** Average logged mood per habit (across all its check-ins, regardless of completion). */
export function averageMoodByHabit(habits: Habit[], checkInsByHabitId: Map<string, CheckIn[]>): Map<string, number | null> {
  const result = new Map<string, number | null>()
  for (const habit of habits) {
    const checkIns = checkInsByHabitId.get(habit.id) ?? []
    result.set(habit.id, checkIns.length > 0 ? checkIns.reduce((sum, c) => sum + c.mood, 0) / checkIns.length : null)
  }
  return result
}

/** date (yyyy-mm-dd) -> completed, for a single habit's calendar heatmap. */
export function heatmapForHabit(checkIns: CheckIn[]): Map<string, boolean> {
  const map = new Map<string, boolean>()
  for (const c of checkIns) map.set(c.date, c.completed)
  return map
}

/** date (yyyy-mm-dd) -> completion ratio across the given habits, for an aggregate heatmap. */
export function heatmapAggregate(habits: Habit[], checkInsByHabitId: Map<string, CheckIn[]>): Map<string, number> {
  const totals = new Map<string, { completed: number; total: number }>()
  for (const habit of habits) {
    for (const c of checkInsByHabitId.get(habit.id) ?? []) {
      const entry = totals.get(c.date) ?? { completed: 0, total: 0 }
      entry.total++
      if (c.completed) entry.completed++
      totals.set(c.date, entry)
    }
  }
  const ratios = new Map<string, number>()
  for (const [date, { completed, total }] of totals) ratios.set(date, completed / total)
  return ratios
}

export interface WeeklyDigest {
  weekStart: string
  weekEnd: string
  completedCount: number
  totalCount: number
  completionRate: number | null
  bestDay: number | null
  worstDay: number | null
  avgMood: number | null
}

/** Summary of the last 7 days across the given active habits. */
export function weeklyDigest(
  habits: Habit[],
  checkInsByHabitId: Map<string, CheckIn[]>,
  today: Date = new Date(),
): WeeklyDigest {
  const weekEndDate = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const weekStartDate = addDays(weekEndDate, -6)
  const weekStart = toISODate(weekStartDate)
  const weekEnd = toISODate(weekEndDate)

  const weekCheckIns: CheckIn[] = []
  for (const habit of habits) {
    for (const c of checkInsByHabitId.get(habit.id) ?? []) {
      if (c.date >= weekStart && c.date <= weekEnd) weekCheckIns.push(c)
    }
  }

  const completedCount = weekCheckIns.filter((c) => c.completed).length
  const totalCount = weekCheckIns.length
  const { best, worst } = bestWorstDay(dayOfWeekStats(weekCheckIns))

  return {
    weekStart,
    weekEnd,
    completedCount,
    totalCount,
    completionRate: totalCount > 0 ? completedCount / totalCount : null,
    bestDay: best,
    worstDay: worst,
    avgMood: weekCheckIns.length > 0 ? weekCheckIns.reduce((sum, c) => sum + c.mood, 0) / weekCheckIns.length : null,
  }
}

export const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export interface WeeklyTrendPoint {
  weekStart: string
  rate: number | null
}

/** Average completion rate across the given habits, one point per week, oldest first. */
export function weeklyTrend(
  habits: Habit[],
  checkInsByHabitId: Map<string, CheckIn[]>,
  weeksBack = 8,
  today: Date = new Date(),
): WeeklyTrendPoint[] {
  const currentWeekStart = startOfWeek(today)
  const points: WeeklyTrendPoint[] = []
  for (let i = weeksBack - 1; i >= 0; i--) {
    const weekStart = addDays(currentWeekStart, -7 * i)
    const rates = habits
      .map((h) => {
        const expected = expectedPerWeek(h.frequency)
        if (expected <= 0) return null
        return Math.min(1, completedInWeek(checkInsByHabitId.get(h.id) ?? [], weekStart) / expected)
      })
      .filter((r): r is number => r !== null)
    points.push({
      weekStart: toISODate(weekStart),
      rate: rates.length > 0 ? rates.reduce((sum, r) => sum + r, 0) / rates.length : null,
    })
  }
  return points
}
