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
      <h2>Goals</h2>
      <form onSubmit={handleCreate} className="flex flex-wrap gap-2 mb-4">
        <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <input placeholder="Why" value={why} onChange={(e) => setWhy(e.target.value)} />
        <input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
        <button type="submit">Add goal</button>
      </form>

      <ul className="flex flex-col gap-4">
        {goals.map((goal) => (
          <li key={goal.id} className="border p-3">
            <div>
              <strong>{goal.title}</strong> — {goal.status}
              {goal.targetDate && <span> — target {goal.targetDate}</span>}
            </div>
            {goal.why && <p>{goal.why}</p>}

            <div>
              <em>Linked systems:</em>{' '}
              {goal.linkedSystemIds.length === 0 && 'none'}
              {goal.linkedSystemIds.map((id) => {
                const system = systems.find((s) => s.id === id)
                return (
                  <span key={id}>
                    {system?.name ?? id}{' '}
                    <button
                      type="button"
                      onClick={async () => {
                        await unlinkSystemFromGoal(id, goal.id)
                        await onChange()
                      }}
                    >
                      unlink
                    </button>{' '}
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

            <div>
              <em>Linked habits:</em>{' '}
              {goal.linkedHabitIds.length === 0 && 'none'}
              {goal.linkedHabitIds.map((id) => {
                const habit = habits.find((h) => h.id === id)
                return (
                  <span key={id}>
                    {habit?.name ?? id}{' '}
                    <button
                      type="button"
                      onClick={async () => {
                        await unlinkHabitFromGoal(id, goal.id)
                        await onChange()
                      }}
                    >
                      unlink
                    </button>{' '}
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

            <div className="mt-2 flex gap-2">
              {goal.status !== 'archived' && (
                <button
                  type="button"
                  onClick={async () => {
                    await archiveGoal(goal.id)
                    await onChange()
                  }}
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
    <div>
      <select value={selected} onChange={(e) => setSelected(e.target.value)}>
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
      >
        Link
      </button>
    </div>
  )
}
