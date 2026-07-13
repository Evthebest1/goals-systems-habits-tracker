import { addDays, completedInWeek, expectedPerWeek, startOfWeek } from './streaks'
import type { CheckIn, Goal, Habit, System } from './types'

export type GoalProgressStatus = 'on_track' | 'at_risk' | 'stalled' | 'no_data'

export interface GoalProgress {
  status: GoalProgressStatus
  /** 0-1 average consistency over the recent window, or null if there's nothing to measure yet. */
  consistency: number | null
}

const WEEKS_WINDOW = 4

/** All habits a goal draws on: directly linked, plus habits under its linked systems. */
export function habitsForGoal(goal: Goal, allSystems: System[], allHabits: Habit[]): Habit[] {
  const systemHabitIds = allSystems
    .filter((s) => goal.linkedSystemIds.includes(s.id))
    .flatMap((s) => s.habitIds)
  const habitIds = new Set([...goal.linkedHabitIds, ...systemHabitIds])
  return allHabits.filter((h) => habitIds.has(h.id))
}

/**
 * Per-habit weekly completion ratios (oldest -> newest) over the last
 * WEEKS_WINDOW full weeks, capped at 1. Habits with no expected occurrences
 * (e.g. misconfigured frequency) are skipped entirely.
 */
function weeklyRatios(habit: Habit, checkIns: CheckIn[], today: Date): number[] | null {
  const expected = expectedPerWeek(habit.frequency)
  if (expected <= 0) return null

  const currentWeekStart = startOfWeek(today)
  const ratios: number[] = []
  for (let i = WEEKS_WINDOW; i >= 1; i--) {
    const weekStart = addDays(currentWeekStart, -7 * i)
    ratios.push(Math.min(1, completedInWeek(checkIns, weekStart) / expected))
  }
  return ratios
}

function average(nums: number[]): number {
  return nums.reduce((sum, n) => sum + n, 0) / nums.length
}

export function computeGoalProgress(
  goal: Goal,
  allSystems: System[],
  allHabits: Habit[],
  checkInsByHabitId: Map<string, CheckIn[]>,
  today: Date = new Date(),
): GoalProgress {
  const habits = habitsForGoal(goal, allSystems, allHabits).filter((h) => !h.archivedAt)
  const perHabitWeeks = habits
    .map((h) => weeklyRatios(h, checkInsByHabitId.get(h.id) ?? [], today))
    .filter((ratios): ratios is number[] => ratios !== null)

  if (perHabitWeeks.length === 0) return { status: 'no_data', consistency: null }

  const weeklyAverages: number[] = []
  for (let week = 0; week < WEEKS_WINDOW; week++) {
    weeklyAverages.push(average(perHabitWeeks.map((weeks) => weeks[week])))
  }

  const overall = average(weeklyAverages)
  const recent = average(weeklyAverages.slice(WEEKS_WINDOW / 2))
  const prior = average(weeklyAverages.slice(0, WEEKS_WINDOW / 2))
  const trend = recent - prior

  let status: GoalProgressStatus
  if (overall >= 0.7 && trend >= -0.15) status = 'on_track'
  else if (overall < 0.3 || trend <= -0.3) status = 'stalled'
  else status = 'at_risk'

  return { status, consistency: overall }
}
