import type { HabitFrequency } from '../db'

export const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function describeFrequency(frequency: HabitFrequency): string {
  if (frequency.type === 'daily') return 'daily'
  if (frequency.type === 'days') return (frequency.days ?? []).map((d) => WEEKDAY_LABELS[d]).join('/')
  return `${frequency.count ?? 0}x/week`
}
