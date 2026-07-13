import { createStore } from './crud'
import { addHabitToSystem, removeHabitFromSystem } from './systems'
import type { Habit, HabitFrequency } from './types'

const store = createStore('habits')

export const listHabits = store.list
export const getHabit = store.get
export const deleteHabit = store.remove

export async function listActiveHabits(): Promise<Habit[]> {
  return (await store.list()).filter((h) => !h.archivedAt)
}

export async function createHabit(input: {
  name: string
  icon?: string
  colorTag?: string
  systemId?: string | null
  frequency: HabitFrequency
  why?: string
  difficultyDefault?: number
}): Promise<Habit> {
  const habit = await store.put({
    id: crypto.randomUUID(),
    name: input.name,
    icon: input.icon ?? '',
    colorTag: input.colorTag ?? '',
    systemId: input.systemId ?? null,
    linkedGoalIds: [],
    frequency: input.frequency,
    why: input.why ?? '',
    difficultyDefault: input.difficultyDefault ?? 3,
    createdAt: new Date().toISOString(),
    archivedAt: null,
  })
  if (habit.systemId) await addHabitToSystem(habit.systemId, habit.id)
  return habit
}

export async function updateHabit(id: string, patch: Partial<Omit<Habit, 'id' | 'createdAt'>>): Promise<Habit> {
  const existing = await store.get(id)
  if (!existing) throw new Error(`Habit not found: ${id}`)
  if ('systemId' in patch && patch.systemId !== existing.systemId) {
    if (existing.systemId) await removeHabitFromSystem(existing.systemId, id)
    if (patch.systemId) await addHabitToSystem(patch.systemId, id)
  }
  return store.put({ ...existing, ...patch })
}

export async function archiveHabit(id: string): Promise<Habit> {
  return updateHabit(id, { archivedAt: new Date().toISOString() })
}

export async function unarchiveHabit(id: string): Promise<Habit> {
  return updateHabit(id, { archivedAt: null })
}
