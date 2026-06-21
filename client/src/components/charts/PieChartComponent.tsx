import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Box, Typography } from '@mui/material';

interface PieChartProps {
  data: Array<{ name: string; value: number; color: string }>;
  title: string;
}

export const PieChartComponent: React.FC<PieChartProps> = ({ data, title }) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <Box>
      <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>{title}</Typography>
      {data.length === 0 ? (
        <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Typography color="#8E8E9A">No data yet</Typography>
        </Box>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={5}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{ background: '#1A1D4A', border: 'none', borderRadius: 12, color: '#fff' }}
              formatter={(value: number) => `$${value.toFixed(2)} (${((value / total) * 100).toFixed(1)}%)`}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      )}
    </Box>
  );
};
