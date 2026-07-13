import { createStore } from './crud'
import type { System, SystemType } from './types'

const store = createStore('systems')

export const listSystems = store.list
export const getSystem = store.get
export const deleteSystem = store.remove

export async function createSystem(input: {
  name: string
  icon?: string
  colorTag?: string
  type?: SystemType
}): Promise<System> {
  return store.put({
    id: crypto.randomUUID(),
    name: input.name,
    icon: input.icon ?? '',
    colorTag: input.colorTag ?? '',
    habitIds: [],
    type: input.type ?? 'collection',
    linkedGoalIds: [],
  })
}

export async function updateSystem(id: string, patch: Partial<Omit<System, 'id'>>): Promise<System> {
  const existing = await store.get(id)
  if (!existing) throw new Error(`System not found: ${id}`)
  return store.put({ ...existing, ...patch })
}

export async function addHabitToSystem(systemId: string, habitId: string): Promise<System> {
  const system = await store.get(systemId)
  if (!system) throw new Error(`System not found: ${systemId}`)
  if (system.habitIds.includes(habitId)) return system
  return updateSystem(systemId, { habitIds: [...system.habitIds, habitId] })
}

export async function removeHabitFromSystem(systemId: string, habitId: string): Promise<System> {
  const system = await store.get(systemId)
  if (!system) throw new Error(`System not found: ${systemId}`)
  return updateSystem(systemId, { habitIds: system.habitIds.filter((id) => id !== habitId) })
}
