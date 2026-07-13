import type { ProposalType } from '../db'

export interface ReviewHabitSummary {
  id: string
  name: string
  why: string
  systemId: string | null
  frequency: string
  streakWeeks: number
  completionRate4wk: number | null
  avgMood: number | null
  linkedGoalIds: string[]
  recentNotes: { date: string; note: string }[]
}

export interface ReviewSystemSummary {
  id: string
  name: string
  type: string
  habitIds: string[]
  linkedGoalIds: string[]
}

export interface ReviewGoalSummary {
  id: string
  title: string
  why: string
  targetDate: string | null
  status: string
  progressStatus: string
  consistency: number | null
  linkedSystemIds: string[]
  linkedHabitIds: string[]
}

export interface ReviewContext {
  goals: ReviewGoalSummary[]
  systems: ReviewSystemSummary[]
  habits: ReviewHabitSummary[]
}

export interface RawProposal {
  type: ProposalType
  reasoning: string
  payload: Record<string, unknown>
}
