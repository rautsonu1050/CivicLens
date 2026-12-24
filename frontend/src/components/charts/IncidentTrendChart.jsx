import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

export function IncidentTrendChart({ data = [], height = 260 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="clRep" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#153B35" stopOpacity={0.18} />
            <stop offset="95%" stopColor="#153B35" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="clRes" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#2F966B" stopOpacity={0.22} />
            <stop offset="95%" stopColor="#2F966B" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#E1E9E4" vertical={false} />
        <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#687871' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 12, fill: '#687871' }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E1E9E4', borderRadius: '12px', fontSize: '12px' }}
        />
        <Area type="monotone" dataKey="reported" name="Reported" stroke="#153B35" strokeWidth={2} fill="url(#clRep)" />
        <Area type="monotone" dataKey="resolved" name="Resolved" stroke="#2F966B" strokeWidth={2} fill="url(#clRes)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export default IncidentTrendChart;