import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

export function DepartmentPerformanceChart({ data = [], height = 260 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E1E9E4" vertical={false} />
        <XAxis dataKey="dept" tick={{ fontSize: 12, fill: '#687871' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 12, fill: '#687871' }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E1E9E4', borderRadius: '12px', fontSize: '12px' }}
        />
        <Line
          type="monotone"
          dataKey="avgHours"
          name="Avg. Hours"
          stroke="#153B35"
          strokeWidth={2.5}
          dot={{ r: 5, fill: '#2F7667' }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

export default DepartmentPerformanceChart;