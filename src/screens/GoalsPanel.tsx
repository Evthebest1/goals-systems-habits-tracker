import { useState } from 'react'
import {
  archiveGoal,
  createGoal,
  deleteGoal,
  linkHabitToGoal,
  linkSystemToGoal,
  unlinkHabitFromGoal,
  unlinkSystemFromGoal,
  type Goal,
  type Habit,
  type System,
} from '../db'
import { fieldClass, primaryButtonClass, secondaryButtonClass, linkButtonClass, cardClass } from '../lib/formStyles'

export function GoalsPanel({
  goals,
  systems,
  habits,
  onChange,
}: {
  goals: Goal[]
  systems: System[]
  habits: Habit[]
  onChange: () => Promise<void>
}) {
  const [title, setTitle] = useState('')
  const [why, setWhy] = useState('')
  const [targetDate, setTargetDate] = useState('')

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    await createGoal({ title, why, targetDate: targetDate || null })
    setTitle('')
    setWhy('')
    setTargetDate('')
    await onChange()
  }

  return (
    <section>
      <h2 className="mb-2">Goals</h2>
      <form onSubmit={handleCreate} className="mb-4 flex flex-wrap gap-2">
        <input
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className={fieldClass}
        />
        <input placeholder="Why" value={why} onChange={(e) => setWhy(e.target.value)} className={fieldClass} />
        <input
          type="date"
          value={targetDate}
          onChange={(e) => setTargetDate(e.target.value)}
          className={fieldClass}
        />
        <button type="submit" className={primaryButtonClass}>
          Add goal
        </button>
      </form>

      {goals.length === 0 && (
        <p className="text-center text-sm text-muted">
          No goals yet — add the first one above and link it to a system or habit below.
        </p>
      )}

      <ul className="flex flex-col gap-4">
        {goals.map((goal) => (
          <li key={goal.id} className={cardClass}>
            <div>
              <strong className="text-charcoal">{goal.title}</strong>{' '}
              <span className="text-sm text-muted">— {goal.status}</span>
              {goal.targetDate && <span className="text-sm text-muted"> — target {goal.targetDate}</span>}
            </div>
            {goal.why && <p className="mt-1 text-sm text-muted">{goal.why}</p>}

            <div className="mt-2 text-sm">
              <span className="text-muted">Linked systems: </span>
              {goal.linkedSystemIds.length === 0 && <span className="text-muted">none</span>}
              {goal.linkedSystemIds.map((id) => {
                const system = systems.find((s) => s.id === id)
                return (
                  <span key={id} className="mr-2">
                    {system?.name ?? id}{' '}
                    <button
                      type="button"
                      onClick={async () => {
                        await unlinkSystemFromGoal(id, goal.id)
                        await onChange()
                      }}
                      className={linkButtonClass}
                    >
                      unlink
                    </button>
                  </span>
                )
              })}
            </div>
            <LinkPicker
              label="Link a system"
              options={systems.filter((s) => !goal.linkedSystemIds.includes(s.id))}
              onPick={async (systemId) => {
                await linkSystemToGoal(systemId, goal.id)
                await onChange()
              }}
            />

            <div className="mt-2 text-sm">
              <span className="text-muted">Linked habits: </span>
              {goal.linkedHabitIds.length === 0 && <span className="text-muted">none</span>}
              {goal.linkedHabitIds.map((id) => {
                const habit = habits.find((h) => h.id === id)
                return (
                  <span key={id} className="mr-2">
                    {habit?.name ?? id}{' '}
                    <button
                      type="button"
                      onClick={async () => {
                        await unlinkHabitFromGoal(id, goal.id)
                        await onChange()
                      }}
                      className={linkButtonClass}
                    >
                      unlink
                    </button>
                  </span>
                )
              })}
            </div>
            <LinkPicker
              label="Link a habit"
              options={habits.filter((h) => !goal.linkedHabitIds.includes(h.id))}
              onPick={async (habitId) => {
                await linkHabitToGoal(habitId, goal.id)
                await onChange()
              }}
            />

            <div className="mt-3 flex gap-2">
              {goal.status !== 'archived' && (
                <button
                  type="button"
                  onClick={async () => {
                    await archiveGoal(goal.id)
                    await onChange()
                  }}
                  className={secondaryButtonClass}
                >
                  Archive
                </button>
              )}
              <button
                type="button"
                onClick={async () => {
                  await deleteGoal(goal.id)
                  await onChange()
                }}
                className={secondaryButtonClass}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function LinkPicker({
  label,
  options,
  onPick,
}: {
  label: string
  options: { id: string; name?: string; title?: string }[]
  onPick: (id: string) => Promise<void>
}) {
  const [selected, setSelected] = useState('')
  if (options.length === 0) return null
  return (
    <div className="mt-1 flex items-center gap-2">
      <select value={selected} onChange={(e) => setSelected(e.target.value)} className={fieldClass}>
        <option value="">{label}</option>
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.name ?? o.title}
          </option>
        ))}
      </select>
      <button
        type="button"
        disabled={!selected}
        onClick={async () => {
          await onPick(selected)
          setSelected('')
        }}
        className={secondaryButtonClass}
      >
        Link
      </button>
    </div>
  )
}
