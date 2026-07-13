import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { Goal, System, Habit, CheckIn, AIProposal, AuthRecord } from './types'

export interface TrackerDBSchema extends DBSchema {
  goals: { key: string; value: Goal }
  systems: { key: string; value: System }
  habits: { key: string; value: Habit; indexes: { systemId: string } }
  checkins: { key: string; value: CheckIn; indexes: { habitId: string; date: string } }
  proposals: { key: string; value: AIProposal; indexes: { status: string } }
  auth: { key: string; value: AuthRecord }
}

export const DB_NAME = 'tracker-db'
const DB_VERSION = 2

let dbPromise: Promise<IDBPDatabase<TrackerDBSchema>> | null = null

export function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<TrackerDBSchema>(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion) {
        if (oldVersion < 1) {
          db.createObjectStore('goals', { keyPath: 'id' })
          db.createObjectStore('systems', { keyPath: 'id' })

          const habits = db.createObjectStore('habits', { keyPath: 'id' })
          habits.createIndex('systemId', 'systemId')

          const checkins = db.createObjectStore('checkins', { keyPath: 'id' })
          checkins.createIndex('habitId', 'habitId')
          checkins.createIndex('date', 'date')

          const proposals = db.createObjectStore('proposals', { keyPath: 'id' })
          proposals.createIndex('status', 'status')
        }
        if (oldVersion < 2) {
          db.createObjectStore('auth', { keyPath: 'id' })
        }
      },
    })
  }
  return dbPromise
}

export async function closeDB() {
  if (dbPromise) {
    const db = await dbPromise
    db.close()
    dbPromise = null
  }
}
