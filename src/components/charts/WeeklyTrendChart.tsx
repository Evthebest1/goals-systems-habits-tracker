import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { WeeklyTrendPoint } from '../../db'

export function WeeklyTrendChart({ points }: { points: WeeklyTrendPoint[] }) {
  const data = points.map((p) => ({
    week: p.weekStart.slice(5),
    rate: p.rate !== null ? Math.round(p.rate * 100) : null,
  }))

  return (
    <div style={{ width: '100%', height: 180 }}>
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--color-sand)" />
          <XAxis dataKey="week" tickLine={false} axisLine={false} tick={{ fill: 'var(--color-muted)', fontSize: 11 }} />
          <YAxis
            domain={[0, 100]}
            tickLine={false}
            axisLine={false}
            width={40}
            tick={{ fill: 'var(--color-muted)', fontSize: 12 }}
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip
            contentStyle={{ borderRadius: 12, border: '1px solid var(--color-sand)', fontSize: 12 }}
            formatter={(value) => [value !== null && value !== undefined ? `${value}%` : '—', 'Completion']}
          />
          <Line
            type="monotone"
            dataKey="rate"
            stroke="var(--color-terracotta)"
            strokeWidth={2}
            dot={{ r: 3, fill: 'var(--color-terracotta)' }}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
