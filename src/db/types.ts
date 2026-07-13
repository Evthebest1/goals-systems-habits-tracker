export type GoalStatus = 'active' | 'achieved' | 'archived'

export interface Goal {
  id: string
  title: string
  targetDate: string | null
  why: string
  status: GoalStatus
  linkedSystemIds: string[]
  linkedHabitIds: string[]
  createdAt: string
  updatedAt: string
}

export type SystemType = 'routine' | 'collection'

export interface System {
  id: string
  name: string
  icon: string
  colorTag: string
  habitIds: string[]
  type: SystemType
  linkedGoalIds: string[]
}

export interface HabitFrequency {
  type: 'daily' | 'days' | 'count'
  /** 0=Sun..6=Sat, only for type 'days' */
  days?: number[]
  /** times per week, only for type 'count' */
  count?: number
}

export interface Habit {
  id: string
  name: string
  icon: string
  colorTag: string
  systemId: string | null
  linkedGoalIds: string[]
  frequency: HabitFrequency
  why: string
  difficultyDefault: number
  createdAt: string
  archivedAt: string | null
}

export interface CheckIn {
  id: string
  habitId: string
  /** ISO date, yyyy-mm-dd */
  date: string
  completed: boolean
  mood: number
  difficulty: number
  note: string
  timestamp: string
}

export type ProposalType = 'new_habit' | 'new_system' | 'retire' | 'restructure_goal' | 'adjust'
export type ProposalStatus = 'pending' | 'accepted' | 'rejected'

export interface AIProposal {
  id: string
  type: ProposalType
  payload: Record<string, unknown>
  reasoning: string
  status: ProposalStatus
  createdAt: string
}

export interface AuthRecord {
  id: 'singleton'
  salt: string
  hash: string
  createdAt: string
}
