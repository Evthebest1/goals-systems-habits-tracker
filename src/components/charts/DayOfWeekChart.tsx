import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { WEEKDAY_NAMES, type DayOfWeekStat } from '../../db'

export function DayOfWeekChart({ stats }: { stats: DayOfWeekStat[] }) {
  const data = stats.map((s) => ({
    day: WEEKDAY_NAMES[s.day],
    rate: s.rate !== null ? Math.round(s.rate * 100) : 0,
  }))

  return (
    <div style={{ width: '100%', height: 180 }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--color-sand)" />
          <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: 'var(--color-muted)', fontSize: 12 }} />
          <YAxis
            domain={[0, 100]}
            tickLine={false}
            axisLine={false}
            width={40}
            tick={{ fill: 'var(--color-muted)', fontSize: 12 }}
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip
            cursor={{ fill: 'var(--color-sand)', opacity: 0.4 }}
            contentStyle={{ borderRadius: 12, border: '1px solid var(--color-sand)', fontSize: 12 }}
            formatter={(value) => [`${value}%`, 'Completed']}
          />
          <Bar dataKey="rate" fill="var(--color-terracotta)" radius={[4, 4, 0, 0]} maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
