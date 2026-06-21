import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Box, Typography } from '@mui/material';

interface BarChartProps {
  data: Array<{ name: string; income: number; expense: number }>;
  title: string;
}

export const BarChartComponent: React.FC<BarChartProps> = ({ data, title }) => {
  return (
    <Box>
      <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>{title}</Typography>
      {data.length === 0 ? (
        <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Typography color="#8E8E9A">No data yet</Typography>
        </Box>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="name" stroke="#8E8E9A" />
            <YAxis stroke="#8E8E9A" />
            <Tooltip
              contentStyle={{ background: '#1A1D4A', border: 'none', borderRadius: 12, color: '#fff' }}
              formatter={(value: number) => `$${value.toFixed(2)}`}
            />
            <Bar dataKey="income" fill="#2CCE8D" radius={[8, 8, 0, 0]} />
            <Bar dataKey="expense" fill="#FF6B6B" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </Box>
  );
};
