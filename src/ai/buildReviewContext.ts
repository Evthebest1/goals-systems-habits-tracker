import {
  averageMoodByHabit,
  computeGoalProgress,
  expectedPerWeek,
  getForgivingStreak,
  type CheckIn,
  type Goal,
  type Habit,
  type System,
} from '../db'
import { describeFrequency } from '../lib/habit'
import type { ReviewContext } from './types'

const NOTE_WINDOW_DAYS = 21
const MAX_NOTES_PER_HABIT = 8

function recentNotes(checkIns: CheckIn[]): { date: string; note: string }[] {
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - NOTE_WINDOW_DAYS)
  const cutoffStr = cutoff.toISOString().slice(0, 10)
  return checkIns
    .filter((c) => c.note.trim() && c.date >= cutoffStr)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, MAX_NOTES_PER_HABIT)
    .map((c) => ({ date: c.date, note: c.note }))
}

function completionRate4wk(habit: Habit, checkIns: CheckIn[]): number | null {
  const expected = expectedPerWeek(habit.frequency)
  if (expected <= 0) return null
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - 28)
  const cutoffStr = cutoff.toISOString().slice(0, 10)
  const recent = checkIns.filter((c) => c.date >= cutoffStr)
  const completed = recent.filter((c) => c.completed).length
  return Math.min(1, completed / (expected * 4))
}

export function buildReviewContext(
  goals: Goal[],
  systems: System[],
  habits: Habit[],
  checkInsByHabitId: Map<string, CheckIn[]>,
): ReviewContext {
  const activeHabits = habits.filter((h) => !h.archivedAt)
  const activeGoals = goals.filter((g) => g.status === 'active')
  const moodByHabit = averageMoodByHabit(activeHabits, checkInsByHabitId)

  return {
    goals: activeGoals.map((goal) => {
      const progress = computeGoalProgress(goal, systems, habits, checkInsByHabitId)
      return {
        id: goal.id,
        title: goal.title,
        why: goal.why,
        targetDate: goal.targetDate,
        status: goal.status,
        progressStatus: progress.status,
        consistency: progress.consistency,
        linkedSystemIds: goal.linkedSystemIds,
        linkedHabitIds: goal.linkedHabitIds,
      }
    }),
    systems: systems.map((system) => ({
      id: system.id,
      name: system.name,
      type: system.type,
      habitIds: system.habitIds,
      linkedGoalIds: system.linkedGoalIds,
    })),
    habits: activeHabits.map((habit) => {
      const checkIns = checkInsByHabitId.get(habit.id) ?? []
      return {
        id: habit.id,
        name: habit.name,
        why: habit.why,
        systemId: habit.systemId,
        frequency: describeFrequency(habit.frequency),
        streakWeeks: getForgivingStreak(habit.frequency, checkIns),
        completionRate4wk: completionRate4wk(habit, checkIns),
        avgMood: moodByHabit.get(habit.id) ?? null,
        linkedGoalIds: habit.linkedGoalIds,
        recentNotes: recentNotes(checkIns),
      }
    }),
  }
}
