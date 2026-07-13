import { getDB, type TrackerDBSchema } from './schema'

export function createStore<K extends 'goals' | 'systems' | 'habits' | 'checkins' | 'proposals'>(
  storeName: K,
) {
  type Value = TrackerDBSchema[K]['value']
  return {
    async list(): Promise<Value[]> {
      return (await getDB()).getAll(storeName)
    },
    async get(id: string): Promise<Value | undefined> {
      return (await getDB()).get(storeName, id)
    },
    async put(value: Value): Promise<Value> {
      await (await getDB()).put(storeName, value)
      return value
    },
    async remove(id: string): Promise<void> {
      await (await getDB()).delete(storeName, id)
    },
  }
}
