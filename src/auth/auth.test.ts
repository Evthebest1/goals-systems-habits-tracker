import { afterEach, describe, expect, it } from 'vitest'
import { hasPassword, setPassword, verifyPassword, wipeAllData } from './auth'
import { getDB } from '../db/schema'

afterEach(async () => {
  await wipeAllData()
})

describe('auth', () => {
  it('has no password until one is set', async () => {
    expect(await hasPassword()).toBe(false)
    await setPassword('correct horse')
    expect(await hasPassword()).toBe(true)
  })

  it('verifies the right password and rejects the wrong one', async () => {
    await setPassword('correct horse')
    expect(await verifyPassword('correct horse')).toBe(true)
    expect(await verifyPassword('wrong')).toBe(false)
  })

  it('wipeAllData removes the password and all stores', async () => {
    await setPassword('correct horse')
    const db = await getDB()
    await db.put('goals', {
      id: 'g1',
      title: 'test',
      targetDate: null,
      why: '',
      status: 'active',
      linkedSystemIds: [],
      linkedHabitIds: [],
      createdAt: '',
      updatedAt: '',
    })

    await wipeAllData()

    expect(await hasPassword()).toBe(false)
    const dbAfter = await getDB()
    expect(await dbAfter.get('goals', 'g1')).toBeUndefined()
  })
})
