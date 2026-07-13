import {
  addDays,
  averageMoodByHabit,
  bestWorstDay,
  dayOfWeekStats,
  heatmapAggregate,
  WEEKDAY_NAMES,
  weeklyDigest,
  weeklyTrend,
  type Habit,
} from '../db'
import { DayOfWeekChart } from '../components/charts/DayOfWeekChart'
import { MoodByHabitChart } from '../components/charts/MoodByHabitChart'
import { WeeklyTrendChart } from '../components/charts/WeeklyTrendChart'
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
  const trend = weeklyTrend(activeHabits, checkInsByHabitId)

  const today = new Date()
  const heatmapDates = Array.from({ length: HEATMAP_DAYS }, (_, i) => toISODate(addDays(today, i - HEATMAP_DAYS + 1)))

  return (
    <section className="flex flex-col gap-6">
      <div className="rounded-2xl bg-surface p-4 shadow-sm">
        <h3 className="mb-2 font-heading text-lg text-charcoal">This week</h3>
        <p className="text-sm text-muted">
          {digest.completionRate !== null
            ? `${Math.round(digest.completionRate * 100)}% of check-ins completed (${digest.completedCount}/${digest.totalCount})`
            : 'Nothing logged yet this week — check in on a habit to see it show up here.'}
        </p>
        {digest.avgMood !== null && <p className="text-sm text-muted">Average mood: {digest.avgMood.toFixed(1)} / 5</p>}
        {best !== null && <p className="text-sm text-muted">Best day: {WEEKDAY_NAMES[best]}</p>}
        {worst !== null && worst !== best && <p className="text-sm text-muted">Toughest day: {WEEKDAY_NAMES[worst]}</p>}
      </div>

      <div className="rounded-2xl bg-surface p-4 shadow-sm">
        <h3 className="mb-1 font-heading text-lg text-charcoal">Weekly trend</h3>
        <WeeklyTrendChart points={trend} />
      </div>

      <div className="rounded-2xl bg-surface p-4 shadow-sm">
        <h3 className="mb-1 font-heading text-lg text-charcoal">By day of week</h3>
        <DayOfWeekChart stats={dayStats} />
      </div>

      <div className="rounded-2xl bg-surface p-4 shadow-sm">
        <h3 className="mb-1 font-heading text-lg text-charcoal">Mood by habit</h3>
        <MoodByHabitChart habits={activeHabits} moodByHabit={moodByHabit} />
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
