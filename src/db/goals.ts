import { createStore } from './crud'
import type { Goal } from './types'

const store = createStore('goals')

export const listGoals = store.list
export const getGoal = store.get
export const deleteGoal = store.remove

export async function createGoal(input: {
  title: string
  targetDate?: string | null
  why?: string
}): Promise<Goal> {
  const now = new Date().toISOString()
  return store.put({
    id: crypto.randomUUID(),
    title: input.title,
    targetDate: input.targetDate ?? null,
    why: input.why ?? '',
    status: 'active',
    linkedSystemIds: [],
    linkedHabitIds: [],
    createdAt: now,
    updatedAt: now,
  })
}

export async function updateGoal(id: string, patch: Partial<Omit<Goal, 'id' | 'createdAt'>>): Promise<Goal> {
  const existing = await store.get(id)
  if (!existing) throw new Error(`Goal not found: ${id}`)
  return store.put({ ...existing, ...patch, updatedAt: new Date().toISOString() })
}

export async function archiveGoal(id: string): Promise<Goal> {
  return updateGoal(id, { status: 'archived' })
}
