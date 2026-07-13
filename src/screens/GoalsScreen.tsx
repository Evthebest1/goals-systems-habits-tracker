import { useState } from 'react'
import { computeGoalProgress, habitsForGoal, type Goal, type Habit, type System } from '../db'
import { useCheckInsByHabitId } from '../hooks/useCheckInsByHabitId'
import { GOAL_STATUS_DOT, GOAL_STATUS_LABEL } from '../lib/goalStatus'

export function GoalsScreen({ goals, systems, habits }: { goals: Goal[]; systems: System[]; habits: Habit[] }) {
  const activeGoals = goals.filter((g) => g.status === 'active')
  const checkInsByHabitId = useCheckInsByHabitId(habits.map((h) => h.id))
  const [selectedId, setSelectedId] = useState<string | null>(null)

  if (activeGoals.length === 0) {
    return (
      <p className="text-center text-muted">
        No active goals yet — head to Manage to set your first one and link it to a system or habit.
      </p>
    )
  }

  return (
    <section className="flex flex-col gap-3">
      {activeGoals.map((goal) => {
        const progress = computeGoalProgress(goal, systems, habits, checkInsByHabitId)
        const linkedHabits = habitsForGoal(goal, systems, habits)
        const linkedSystems = systems.filter((s) => goal.linkedSystemIds.includes(s.id))
        const isOpen = selectedId === goal.id

        return (
          <div key={goal.id} className="rounded-2xl bg-surface p-4 shadow-sm">
            <button
              type="button"
              className="flex w-full items-center justify-between text-left"
              onClick={() => setSelectedId(isOpen ? null : goal.id)}
            >
              <div>
                <p className="font-heading text-lg text-charcoal">{goal.title}</p>
                <p className="flex items-center gap-2 text-sm text-muted">
                  <span className={`h-2 w-2 rounded-full ${GOAL_STATUS_DOT[progress.status]}`} />
                  {GOAL_STATUS_LABEL[progress.status]}
                  {progress.consistency !== null && ` · ${Math.round(progress.consistency * 100)}%`}
                </p>
              </div>
              <span className="text-muted">{isOpen ? '−' : '+'}</span>
            </button>

            {isOpen && (
              <div className="mt-3 border-t border-sand pt-3 text-sm">
                {goal.why && <p className="mb-2 italic text-muted">{goal.why}</p>}
                {goal.targetDate && <p className="mb-2 text-muted">Target: {goal.targetDate}</p>}
                <p className="mb-1 font-medium text-charcoal">Systems</p>
                <p className="mb-2 text-muted">
                  {linkedSystems.length ? linkedSystems.map((s) => s.name).join(', ') : 'none'}
                </p>
                <p className="mb-1 font-medium text-charcoal">Habits</p>
                <p className="text-muted">{linkedHabits.length ? linkedHabits.map((h) => h.name).join(', ') : 'none'}</p>
              </div>
            )}
          </div>
        )
      })}
    </section>
  )
}
