import { getGoal, updateGoal } from './goals'
import { getHabit, updateHabit } from './habits'
import { getSystem, updateSystem } from './systems'

export async function linkHabitToGoal(habitId: string, goalId: string): Promise<void> {
  const [habit, goal] = await Promise.all([getHabit(habitId), getGoal(goalId)])
  if (!habit) throw new Error(`Habit not found: ${habitId}`)
  if (!goal) throw new Error(`Goal not found: ${goalId}`)
  await Promise.all([
    habit.linkedGoalIds.includes(goalId)
      ? undefined
      : updateHabit(habitId, { linkedGoalIds: [...habit.linkedGoalIds, goalId] }),
    goal.linkedHabitIds.includes(habitId)
      ? undefined
      : updateGoal(goalId, { linkedHabitIds: [...goal.linkedHabitIds, habitId] }),
  ])
}

export async function unlinkHabitFromGoal(habitId: string, goalId: string): Promise<void> {
  const [habit, goal] = await Promise.all([getHabit(habitId), getGoal(goalId)])
  if (!habit) throw new Error(`Habit not found: ${habitId}`)
  if (!goal) throw new Error(`Goal not found: ${goalId}`)
  await Promise.all([
    updateHabit(habitId, { linkedGoalIds: habit.linkedGoalIds.filter((id) => id !== goalId) }),
    updateGoal(goalId, { linkedHabitIds: goal.linkedHabitIds.filter((id) => id !== habitId) }),
  ])
}

export async function linkSystemToGoal(systemId: string, goalId: string): Promise<void> {
  const [system, goal] = await Promise.all([getSystem(systemId), getGoal(goalId)])
  if (!system) throw new Error(`System not found: ${systemId}`)
  if (!goal) throw new Error(`Goal not found: ${goalId}`)
  await Promise.all([
    system.linkedGoalIds.includes(goalId)
      ? undefined
      : updateSystem(systemId, { linkedGoalIds: [...system.linkedGoalIds, goalId] }),
    goal.linkedSystemIds.includes(systemId)
      ? undefined
      : updateGoal(goalId, { linkedSystemIds: [...goal.linkedSystemIds, systemId] }),
  ])
}

export async function unlinkSystemFromGoal(systemId: string, goalId: string): Promise<void> {
  const [system, goal] = await Promise.all([getSystem(systemId), getGoal(goalId)])
  if (!system) throw new Error(`System not found: ${systemId}`)
  if (!goal) throw new Error(`Goal not found: ${goalId}`)
  await Promise.all([
    updateSystem(systemId, { linkedGoalIds: system.linkedGoalIds.filter((id) => id !== goalId) }),
    updateGoal(goalId, { linkedSystemIds: goal.linkedSystemIds.filter((id) => id !== systemId) }),
  ])
}
