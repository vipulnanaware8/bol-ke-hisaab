// The drawn bars only — loaded lazily so the chart library never delays the first screen.
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { formatRupees } from '../../lib/format.js';

export default function SalesBars({ days, title }) {
  return (
    <ResponsiveContainer width="100%" height={200} initialDimension={{ width: 320, height: 200 }}>
      <BarChart
        data={days}
        margin={{ top: 8, right: 0, bottom: 0, left: 0 }}
        accessibilityLayer={false}
      >
        <XAxis
          dataKey="label"
          axisLine={{ stroke: 'var(--border)' }}
          tickLine={false}
          tick={{ fontSize: 12, fill: 'var(--muted)' }}
          interval={0}
        />
        <Tooltip
          cursor={{ fill: 'var(--primary-soft)', opacity: 0.6 }}
          formatter={(value) => [formatRupees(value), title]}
          labelStyle={{ color: 'var(--ink)', fontWeight: 600 }}
          contentStyle={{
            background: 'var(--surface)',
            borderRadius: 12,
            border: '1px solid var(--border)',
            boxShadow: 'var(--shadow-raised)',
            fontSize: 14,
          }}
        />
        <Bar dataKey="total" radius={[6, 6, 0, 0]} maxBarSize={48} isAnimationActive={false}>
          {days.map((day) => (
            <Cell key={day.key} fill="var(--primary)" fillOpacity={day.isToday ? 1 : 0.85} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
