import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { Box, Typography } from '@mui/material';

interface LineChartProps {
  data: Array<{ name: string; balance: number }>;
  title: string;
}

export const LineChartComponent: React.FC<LineChartProps> = ({ data, title }) => {
  return (
    <Box>
      <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>{title}</Typography>
      {data.length === 0 ? (
        <Box sx={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Typography color="#8E8E9A">No data yet</Typography>
        </Box>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6C5DD3" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#6C5DD3" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="name" stroke="#8E8E9A" />
            <YAxis stroke="#8E8E9A" />
            <Tooltip
              contentStyle={{ background: '#1A1D4A', border: 'none', borderRadius: 12, color: '#fff' }}
              formatter={(value: number) => `$${value.toFixed(2)}`}
            />
            <Area type="monotone" dataKey="balance" stroke="#6C5DD3" fillOpacity={1} fill="url(#colorBalance)" strokeWidth={3} />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </Box>
  );
};
