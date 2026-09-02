import { describe, it, expect, afterEach } from 'vitest'
import { aiEnabled, AI_OFF_MESSAGE, generateProposals } from './generateProposals.js'
import type { ReviewContext } from '../ai/types'

// The switch guards a path that spends real money, so it gets a real test.
describe('AI off switch', () => {
  afterEach(() => {
    delete process.env.AI_ENABLED
  })

  it('is off when AI_ENABLED is unset', () => {
    delete process.env.AI_ENABLED
    expect(aiEnabled()).toBe(false)
  })

  it('is off for every value that is not exactly "true"', () => {
    for (const v of ['false', 'TRUE', '1', 'yes', '']) {
      process.env.AI_ENABLED = v
      expect(aiEnabled()).toBe(false)
    }
  })

  it('is on only for exactly "true"', () => {
    process.env.AI_ENABLED = 'true'
    expect(aiEnabled()).toBe(true)
  })

  it('generateProposals refuses to call the API while off', async () => {
    delete process.env.AI_ENABLED
    process.env.ANTHROPIC_API_KEY = 'sk-should-never-be-used'
    await expect(generateProposals({} as ReviewContext)).rejects.toThrow(AI_OFF_MESSAGE)
  })
})
