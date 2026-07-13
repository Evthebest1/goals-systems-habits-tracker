import type { CheckIn, HabitFrequency } from './types'

const DAY_MS = 24 * 60 * 60 * 1000

function toDateOnly(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export function startOfWeek(date: Date): Date {
  const d = toDateOnly(date)
  const dayIndex = (d.getDay() + 6) % 7 // Monday = 0
  return new Date(d.getTime() - dayIndex * DAY_MS)
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MS)
}

function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10)
}

export function expectedPerWeek(frequency: HabitFrequency): number {
  switch (frequency.type) {
    case 'daily':
      return 7
    case 'days':
      return frequency.days?.length ?? 0
    case 'count':
      return frequency.count ?? 0
  }
}

export function completedInWeek(checkIns: CheckIn[], weekStart: Date): number {
  const start = toISODate(weekStart)
  const end = toISODate(addDays(weekStart, 7))
  return checkIns.filter((c) => c.completed && c.date >= start && c.date < end).length
}

/**
 * Forgiving streak, counted in weeks: a week keeps the streak alive as long as
 * the habit is missed at most once against its expected weekly count. The
 * current (in-progress) week only extends the streak if already met — it
 * never breaks it, since the week isn't over yet.
 */
export function getForgivingStreak(
  frequency: HabitFrequency,
  checkIns: CheckIn[],
  today: Date = new Date(),
): number {
  const expected = expectedPerWeek(frequency)
  if (expected <= 0) return 0

  const currentWeekStart = startOfWeek(today)
  let streak = completedInWeek(checkIns, currentWeekStart) >= expected ? 1 : 0

  let cursor = addDays(currentWeekStart, -7)
  while (completedInWeek(checkIns, cursor) >= expected - 1) {
    streak++
    cursor = addDays(cursor, -7)
  }
  return streak
}
