import type { GoalProgressStatus } from '../db'

export const GOAL_STATUS_LABEL: Record<GoalProgressStatus, string> = {
  on_track: 'On track',
  at_risk: 'At risk',
  stalled: 'Needs a reset',
  no_data: 'Just getting started',
}

export const GOAL_STATUS_DOT: Record<GoalProgressStatus, string> = {
  on_track: 'bg-sage',
  at_risk: 'bg-terracotta/60',
  stalled: 'bg-terracotta',
  no_data: 'bg-muted/40',
}
