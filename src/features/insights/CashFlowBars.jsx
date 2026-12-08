// The drawn bars only — loaded lazily so the chart library never delays the first screen.
import { Bar, BarChart, Legend, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { formatRupees } from '../../lib/format.js';

export default function CashFlowBars({ data, cashIn, udhaarOut }) {
  return (
    <ResponsiveContainer width="100%" height={220} initialDimension={{ width: 320, height: 220 }}>
      <BarChart
        data={data}
        margin={{ top: 8, right: 0, bottom: 0, left: 0 }}
        accessibilityLayer={false}
      >
        <XAxis
          dataKey="label"
          axisLine={{ stroke: 'var(--border)' }}
          tickLine={false}
          tick={{ fontSize: 12, fill: 'var(--muted)' }}
          interval="preserveStartEnd"
        />
        <Tooltip
          cursor={{ fill: 'var(--primary-soft)', opacity: 0.6 }}
          formatter={(value, name) => [formatRupees(value), name]}
          labelStyle={{ color: 'var(--ink)', fontWeight: 600 }}
          contentStyle={{
            background: 'var(--surface)',
            borderRadius: 12,
            border: '1px solid var(--border)',
            boxShadow: 'var(--shadow-raised)',
            fontSize: 14,
          }}
        />
        <Legend wrapperStyle={{ fontSize: 13, color: 'var(--muted)' }} iconType="circle" />
        <Bar
          dataKey="cashIn"
          name={cashIn}
          fill="var(--success)"
          radius={[4, 4, 0, 0]}
          maxBarSize={28}
          isAnimationActive={false}
        />
        <Bar
          dataKey="udhaar"
          name={udhaarOut}
          fill="var(--primary)"
          radius={[4, 4, 0, 0]}
          maxBarSize={28}
          isAnimationActive={false}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
