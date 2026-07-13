import { useCallback, useEffect, useRef, useState } from 'react'
import { checkIn, getForgivingStreak, listCheckInsForHabit, type CheckIn, type Habit } from '../db'
import { describeFrequency } from '../lib/habit'
import { todayISO } from '../lib/date'

export function CheckInPill({ habit, onSaved }: { habit: Habit; onSaved?: () => void }) {
  const today = todayISO()
  const [checkIns, setCheckIns] = useState<CheckIn[]>([])
  const [expanded, setExpanded] = useState(false)
  const [popAnimation, setPopAnimation] = useState(false)
  const [milestoneAnimation, setMilestoneAnimation] = useState(false)
  const [mood, setMood] = useState(3)
  const [difficulty, setDifficulty] = useState(habit.difficultyDefault)
  const [note, setNote] = useState('')
  const prevStreak = useRef<number | null>(null)

  const refresh = useCallback(async () => {
    const all = await listCheckInsForHabit(habit.id)
    setCheckIns(all)
    const todayEntry = all.find((c) => c.date === today)
    setMood(todayEntry?.mood ?? 3)
    setDifficulty(todayEntry?.difficulty ?? habit.difficultyDefault)
    setNote(todayEntry?.note ?? '')
  }, [habit.id, today, habit.difficultyDefault])

  useEffect(() => {
    refresh()
  }, [refresh])

  const todayEntry = checkIns.find((c) => c.date === today)
  const completed = todayEntry?.completed ?? false
  const streak = getForgivingStreak(habit.frequency, checkIns)

  useEffect(() => {
    if (prevStreak.current !== null && streak > prevStreak.current) {
      setMilestoneAnimation(true)
      const t = setTimeout(() => setMilestoneAnimation(false), 900)
      return () => clearTimeout(t)
    }
    prevStreak.current = streak
  }, [streak])

  async function toggle() {
    const next = !completed
    await checkIn({ habitId: habit.id, date: today, completed: next, mood, difficulty, note })
    await refresh()
    onSaved?.()
    if (next) {
      setPopAnimation(true)
      setTimeout(() => setPopAnimation(false), 250)
    }
  }

  async function saveDetails(e: React.FormEvent) {
    e.preventDefault()
    await checkIn({ habitId: habit.id, date: today, completed: true, mood, difficulty, note })
    await refresh()
    onSaved?.()
    setExpanded(false)
  }

  return (
    <li className={`rounded-2xl bg-surface p-4 shadow-sm ${milestoneAnimation ? 'animate-streak-milestone' : ''}`}>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggle}
          aria-pressed={completed}
          aria-label={completed ? `Mark ${habit.name} not done` : `Mark ${habit.name} done`}
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 text-lg transition-colors ${
            completed ? 'border-terracotta bg-terracotta' : 'border-sand bg-surface'
          } ${popAnimation ? 'animate-checkin' : ''}`}
        >
          {habit.icon || ''}
        </button>
        <div className="flex-1">
          <p className="font-medium text-charcoal">{habit.name}</p>
          <p className="text-sm text-muted">
            {streak > 0 ? `${streak} week streak` : describeFrequency(habit.frequency)}
          </p>
          {habit.why && streak === 0 && !completed && <p className="text-xs text-muted italic">{habit.why}</p>}
        </div>
        <button type="button" className="text-sm text-muted underline" onClick={() => setExpanded((v) => !v)}>
          {expanded ? 'close' : 'details'}
        </button>
      </div>

      {expanded && (
        <form onSubmit={saveDetails} className="mt-3 flex flex-wrap items-center gap-3 text-sm">
          <label className="flex items-center gap-1">
            Mood
            <select
              value={mood}
              onChange={(e) => setMood(Number(e.target.value))}
              className="rounded-lg border border-sand bg-surface px-1"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-1">
            Difficulty
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(Number(e.target.value))}
              className="rounded-lg border border-sand bg-surface px-1"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <input
            placeholder="Note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="min-w-0 flex-1 rounded-lg border border-sand bg-surface px-2 py-1"
          />
          <button type="submit" className="rounded-lg bg-terracotta px-3 py-1 text-surface">
            Save
          </button>
        </form>
      )}
    </li>
  )
}
