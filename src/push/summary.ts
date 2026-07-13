import { isAtRiskToday, listCheckInsForHabit, type Habit } from '../db'
import { shouldAutoRunReview } from '../ai/reviewTrigger'

export interface PushSummary {
  atRiskHabitNames: string[]
  reviewReady: boolean
  updatedAt: string
}

/** Derived, non-identifying nudge state — the only thing that ever leaves the device for push scheduling. */
export async function computePushSummary(habits: Habit[]): Promise<PushSummary> {
  const activeHabits = habits.filter((h) => !h.archivedAt)
  const atRiskHabitNames: string[] = []

  for (const habit of activeHabits) {
    const checkIns = await listCheckInsForHabit(habit.id)
    if (isAtRiskToday(habit.frequency, checkIns)) atRiskHabitNames.push(habit.name)
  }

  return {
    atRiskHabitNames,
    reviewReady: shouldAutoRunReview(),
    updatedAt: new Date().toISOString(),
  }
}
