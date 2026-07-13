import {
  addDays,
  averageMoodByHabit,
  bestWorstDay,
  dayOfWeekStats,
  heatmapAggregate,
  WEEKDAY_NAMES,
  weeklyDigest,
  type Habit,
} from '../db'
import { useCheckInsByHabitId } from '../hooks/useCheckInsByHabitId'
import { toISODate } from '../lib/date'

const HEATMAP_DAYS = 84 // 12 weeks

export function InsightsScreen({ habits }: { habits: Habit[] }) {
  const activeHabits = habits.filter((h) => !h.archivedAt)
  const checkInsByHabitId = useCheckInsByHabitId(activeHabits.map((h) => h.id))
  const allCheckIns = activeHabits.flatMap((h) => checkInsByHabitId.get(h.id) ?? [])

  if (activeHabits.length === 0) {
    return <p className="text-center text-muted">Add some habits to start seeing insights.</p>
  }

  const digest = weeklyDigest(activeHabits, checkInsByHabitId)
  const dayStats = dayOfWeekStats(allCheckIns)
  const { best, worst } = bestWorstDay(dayStats)
  const moodByHabit = averageMoodByHabit(activeHabits, checkInsByHabitId)
  const heatmap = heatmapAggregate(activeHabits, checkInsByHabitId)

  const today = new Date()
  const heatmapDates = Array.from({ length: HEATMAP_DAYS }, (_, i) => toISODate(addDays(today, i - HEATMAP_DAYS + 1)))

  return (
    <section className="flex flex-col gap-6">
      <div className="rounded-2xl bg-surface p-4 shadow-sm">
        <h3 className="mb-2 font-heading text-lg text-charcoal">This week</h3>
        <p className="text-sm text-muted">
          {digest.completionRate !== null
            ? `${Math.round(digest.completionRate * 100)}% of check-ins completed (${digest.completedCount}/${digest.totalCount})`
            : 'No check-ins yet this week.'}
        </p>
        {digest.avgMood !== null && <p className="text-sm text-muted">Average mood: {digest.avgMood.toFixed(1)} / 5</p>}
        {best !== null && <p className="text-sm text-muted">Best day: {WEEKDAY_NAMES[best]}</p>}
        {worst !== null && worst !== best && <p className="text-sm text-muted">Toughest day: {WEEKDAY_NAMES[worst]}</p>}
      </div>

      <div className="rounded-2xl bg-surface p-4 shadow-sm">
        <h3 className="mb-3 font-heading text-lg text-charcoal">By day of week</h3>
        <div className="flex flex-col gap-1.5">
          {dayStats.map((stat) => (
            <div key={stat.day} className="flex items-center gap-2 text-sm">
              <span className="w-8 text-muted">{WEEKDAY_NAMES[stat.day]}</span>
              <div className="h-2 flex-1 rounded-full bg-sand">
                <div
                  className="h-2 rounded-full bg-terracotta"
                  style={{ width: `${(stat.rate ?? 0) * 100}%` }}
                />
              </div>
              <span className="w-10 text-right text-muted">{stat.rate !== null ? `${Math.round(stat.rate * 100)}%` : '—'}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-surface p-4 shadow-sm">
        <h3 className="mb-3 font-heading text-lg text-charcoal">Mood by habit</h3>
        <div className="flex flex-col gap-1.5 text-sm">
          {activeHabits.map((habit) => {
            const mood = moodByHabit.get(habit.id) ?? null
            return (
              <div key={habit.id} className="flex justify-between">
                <span className="text-charcoal">{habit.name}</span>
                <span className="text-muted">{mood !== null ? `${mood.toFixed(1)} / 5` : 'no data'}</span>
              </div>
            )
          })}
        </div>
      </div>

      <div className="rounded-2xl bg-surface p-4 shadow-sm">
        <h3 className="mb-3 font-heading text-lg text-charcoal">Last 12 weeks</h3>
        <div className="grid grid-cols-12 gap-1">
          {heatmapDates.map((date) => {
            const ratio = heatmap.get(date)
            return (
              <div
                key={date}
                title={date}
                className="aspect-square rounded-sm"
                style={{
                  background: ratio === undefined ? 'var(--color-sand)' : 'var(--color-terracotta)',
                  opacity: ratio === undefined ? 0.4 : 0.25 + ratio * 0.75,
                }}
              />
            )
          })}
        </div>
      </div>
    </section>
  )
}
