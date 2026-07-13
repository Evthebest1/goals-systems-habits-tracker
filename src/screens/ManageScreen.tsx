import { useState } from 'react'
import type { Goal, Habit, System } from '../db'
import { GoalsPanel } from './GoalsPanel'
import { SystemsPanel } from './SystemsPanel'
import { HabitsPanel } from './HabitsPanel'
import { NotificationsPanel } from './NotificationsPanel'

const SECTIONS = ['goals', 'systems', 'habits', 'notifications'] as const
type Section = (typeof SECTIONS)[number]

export function ManageScreen({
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
  const [section, setSection] = useState<Section>('goals')

  return (
    <section>
      <div className="mb-4 flex gap-2">
        {SECTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSection(s)}
            className={`rounded-full px-3 py-1 text-sm capitalize ${
              section === s ? 'bg-terracotta text-surface' : 'bg-sand text-charcoal'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {section === 'goals' && (
        <GoalsPanel goals={goals} systems={systems} habits={habits} onChange={onChange} />
      )}
      {section === 'systems' && <SystemsPanel systems={systems} habits={habits} onChange={onChange} />}
      {section === 'habits' && <HabitsPanel habits={habits} systems={systems} onChange={onChange} />}
      {section === 'notifications' && <NotificationsPanel />}
    </section>
  )
}
