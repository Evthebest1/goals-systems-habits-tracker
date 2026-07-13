import {
  archiveHabit,
  createHabit,
  createSystem,
  deleteSystem,
  linkHabitToGoal,
  listHabits,
  updateGoal,
  updateHabit,
  updateSystem,
  type AIProposal,
  type Goal,
  type Habit,
  type HabitFrequency,
  type System,
} from '../db'

/** Applies an accepted AI proposal's payload as the actual data mutation it describes. */
export async function applyProposal(proposal: AIProposal): Promise<void> {
  const payload = proposal.payload as Record<string, unknown>

  switch (proposal.type) {
    case 'new_habit': {
      const habit = await createHabit({
        name: String(payload.name ?? 'Untitled habit'),
        frequency: (payload.frequency as HabitFrequency) ?? { type: 'daily' },
        systemId: (payload.systemId as string) ?? null,
        why: (payload.why as string) ?? '',
      })
      for (const goalId of (payload.goalIds as string[]) ?? []) {
        await linkHabitToGoal(habit.id, goalId)
      }
      break
    }
    case 'new_system': {
      await createSystem({
        name: String(payload.name ?? 'Untitled system'),
        type: payload.type === 'routine' ? 'routine' : 'collection',
      })
      break
    }
    case 'retire': {
      if (typeof payload.habitId === 'string') {
        await archiveHabit(payload.habitId)
      }
      if (typeof payload.systemId === 'string') {
        const orphaned = (await listHabits()).filter((h) => h.systemId === payload.systemId)
        for (const habit of orphaned) await updateHabit(habit.id, { systemId: null })
        await deleteSystem(payload.systemId)
      }
      break
    }
    case 'restructure_goal': {
      if (typeof payload.goalId === 'string' && typeof payload.patch === 'object' && payload.patch) {
        await updateGoal(payload.goalId, payload.patch as Partial<Goal>)
      }
      break
    }
    case 'adjust': {
      const { targetType, id, patch } = payload as { targetType?: string; id?: string; patch?: object }
      if (typeof id !== 'string' || typeof patch !== 'object' || !patch) break
      if (targetType === 'habit') await updateHabit(id, patch as Partial<Habit>)
      if (targetType === 'system') await updateSystem(id, patch as Partial<System>)
      if (targetType === 'goal') await updateGoal(id, patch as Partial<Goal>)
      break
    }
  }
}
