import { getDB } from './schema'
import { createStore } from './crud'
import type { CheckIn } from './types'

const store = createStore('checkins')

export const deleteCheckIn = store.remove

export async function listCheckInsForHabit(habitId: string): Promise<CheckIn[]> {
  return (await getDB()).getAllFromIndex('checkins', 'habitId', habitId)
}

export async function listCheckInsForDate(date: string): Promise<CheckIn[]> {
  return (await getDB()).getAllFromIndex('checkins', 'date', date)
}

export async function listCheckInsForHabitInRange(
  habitId: string,
  startDate: string,
  endDate: string,
): Promise<CheckIn[]> {
  const all = await listCheckInsForHabit(habitId)
  return all.filter((c) => c.date >= startDate && c.date < endDate)
}

/** Creates or updates the check-in for a given habit+date (one check-in per habit per day). */
export async function checkIn(input: {
  habitId: string
  date: string
  completed: boolean
  mood: number
  difficulty: number
  note?: string
}): Promise<CheckIn> {
  const existing = (await listCheckInsForHabit(input.habitId)).find((c) => c.date === input.date)
  return store.put({
    id: existing?.id ?? crypto.randomUUID(),
    habitId: input.habitId,
    date: input.date,
    completed: input.completed,
    mood: input.mood,
    difficulty: input.difficulty,
    note: input.note ?? '',
    timestamp: new Date().toISOString(),
  })
}
