import { getDB, closeDB, DB_NAME } from '../db/schema'
import { generateSalt, hashPassword } from './crypto'

const AUTH_ID = 'singleton'

export async function hasPassword(): Promise<boolean> {
  const db = await getDB()
  return (await db.get('auth', AUTH_ID)) !== undefined
}

export async function setPassword(password: string): Promise<void> {
  const salt = generateSalt()
  const hash = await hashPassword(password, salt)
  const db = await getDB()
  await db.put('auth', { id: AUTH_ID, salt, hash, createdAt: new Date().toISOString() })
}

export async function verifyPassword(password: string): Promise<boolean> {
  const db = await getDB()
  const record = await db.get('auth', AUTH_ID)
  if (!record) return false
  return (await hashPassword(password, record.salt)) === record.hash
}

/** Destructive: wipes all local app data and returns the app to first-run setup. */
export async function wipeAllData(): Promise<void> {
  await closeDB()
  await new Promise<void>((resolve, reject) => {
    const req = indexedDB.deleteDatabase(DB_NAME)
    req.onsuccess = () => resolve()
    req.onerror = () => reject(req.error)
    req.onblocked = () => resolve()
  })
}
