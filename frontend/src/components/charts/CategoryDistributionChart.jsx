import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';

export function CategoryDistributionChart({ data = [], height = 250 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E1E9E4" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#687871' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 12, fill: '#687871' }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E1E9E4', borderRadius: '12px', fontSize: '12px' }}
        />
        <Bar dataKey="count" name="Incidents" radius={[8, 8, 0, 0]}>
          {data.map((entry) => (
            <Cell key={entry.name} fill={entry.color || '#2F7667'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export default CategoryDistributionChart;