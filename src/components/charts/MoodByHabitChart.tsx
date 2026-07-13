import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { Habit } from '../../db'

export function MoodByHabitChart({
  habits,
  moodByHabit,
}: {
  habits: Habit[]
  moodByHabit: Map<string, number | null>
}) {
  const data = habits.map((h) => ({ name: h.name, mood: moodByHabit.get(h.id) ?? 0 }))
  const height = Math.max(120, data.length * 36)

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
          <CartesianGrid horizontal={false} stroke="var(--color-sand)" />
          <XAxis type="number" domain={[0, 5]} tickLine={false} axisLine={false} tick={{ fill: 'var(--color-muted)', fontSize: 12 }} />
          <YAxis
            type="category"
            dataKey="name"
            tickLine={false}
            axisLine={false}
            width={90}
            tick={{ fill: 'var(--color-charcoal)', fontSize: 12 }}
          />
          <Tooltip
            cursor={{ fill: 'var(--color-sand)', opacity: 0.4 }}
            contentStyle={{ borderRadius: 12, border: '1px solid var(--color-sand)', fontSize: 12 }}
            formatter={(value) => [Number(value).toFixed(1), 'Avg mood']}
          />
          <Bar dataKey="mood" fill="var(--color-sage)" radius={[0, 4, 4, 0]} maxBarSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
