import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { Goal, System, Habit, CheckIn, AIProposal } from './types'

export interface TrackerDBSchema extends DBSchema {
  goals: { key: string; value: Goal }
  systems: { key: string; value: System }
  habits: { key: string; value: Habit; indexes: { systemId: string } }
  checkins: { key: string; value: CheckIn; indexes: { habitId: string; date: string } }
  proposals: { key: string; value: AIProposal; indexes: { status: string } }
}

const DB_NAME = 'tracker-db'
const DB_VERSION = 1

let dbPromise: Promise<IDBPDatabase<TrackerDBSchema>> | null = null

export function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<TrackerDBSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        db.createObjectStore('goals', { keyPath: 'id' })
        db.createObjectStore('systems', { keyPath: 'id' })

        const habits = db.createObjectStore('habits', { keyPath: 'id' })
        habits.createIndex('systemId', 'systemId')

        const checkins = db.createObjectStore('checkins', { keyPath: 'id' })
        checkins.createIndex('habitId', 'habitId')
        checkins.createIndex('date', 'date')

        const proposals = db.createObjectStore('proposals', { keyPath: 'id' })
        proposals.createIndex('status', 'status')
      },
    })
  }
  return dbPromise
}
