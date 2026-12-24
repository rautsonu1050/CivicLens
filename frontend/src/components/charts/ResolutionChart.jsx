import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

export function ResolutionChart({ data = [], height = 280 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E1E9E4" vertical={false} />
        <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#687871' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 12, fill: '#687871' }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E1E9E4', borderRadius: '12px', fontSize: '12px' }}
        />
        <Legend wrapperStyle={{ fontSize: '12px' }} />
        <Bar dataKey="resolved" name="Resolved" fill="#2F966B" radius={[6, 6, 0, 0]} />
        <Bar dataKey="unresolved" name="Unresolved" fill="#E69A35" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export default ResolutionChart;