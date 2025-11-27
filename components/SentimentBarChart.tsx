import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { Sentiment } from '../types';

interface SentimentChartProps {
  data: { name: string; value: number }[];
  theme: 'light' | 'dark';
}

const COLORS = {
  [Sentiment.Positive]: '#22c55e', // green-500
  [Sentiment.Negative]: '#ef4444', // red-500
  [Sentiment.Neutral]: '#eab308',  // yellow-500
};

export const SentimentBarChart: React.FC<SentimentChartProps> = ({ data, theme }) => {
  const tickColor = theme === 'dark' ? '#a9a9a9' : '#6b7280';

  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} />
          <XAxis dataKey="name" stroke={tickColor} />
          <YAxis stroke={tickColor} allowDecimals={false} />
          <Tooltip 
            cursor={{ fill: theme === 'dark' ? 'rgba(113, 113, 122, 0.2)' : 'rgba(209, 213, 219, 0.4)' }}
            contentStyle={{ 
                backgroundColor: theme === 'dark' ? '#16213e' : '#ffffff',
                borderColor: theme === 'dark' ? '#0f3460' : '#e0e6f0',
                color: theme === 'dark' ? '#dcdcdc' : '#1c1e21',
            }}
          />
          <Legend />
          <Bar dataKey="value" name="Count" barSize={50}>
             {data.map((entry) => (
              <Cell key={`cell-${entry.name}`} fill={COLORS[entry.name.toUpperCase() as Sentiment]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};