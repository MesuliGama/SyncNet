import React, { useRef, useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Sentiment } from '../types';
import html2canvas from 'html2canvas';

interface SentimentChartProps {
  data: { name: string; value: number }[];
  theme: 'light' | 'dark';
  fileName: string;
}

const COLORS = {
  [Sentiment.Positive]: '#22c55e', // green-500
  [Sentiment.Negative]: '#ef4444', // red-500
  [Sentiment.Neutral]: '#eab308',  // yellow-500
};

// Custom tooltip component for richer data display on hover
const CustomTooltip = ({ active, payload, total }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const percentage = total > 0 ? ((data.value / total) * 100).toFixed(2) : 0;
    return (
      <div className="p-3 bg-white dark:bg-brand-surface border border-gray-300 dark:border-brand-primary rounded-lg shadow-lg text-sm text-gray-800 dark:text-brand-text">
        <p className="font-bold mb-1">{data.name}</p>
        <p>Count: <span className="font-semibold">{data.value}</span></p>
        <p>Percentage: <span className="font-semibold">{percentage}%</span></p>
      </div>
    );
  }
  return null;
};

export const SentimentChart: React.FC<SentimentChartProps> = ({ data, theme, fileName }) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const totalValue = useMemo(() => data.reduce((sum, entry) => sum + entry.value, 0), [data]);

  const handleExportPNG = () => {
    if (chartRef.current) {
        html2canvas(chartRef.current, {
            useCORS: true,
            backgroundColor: theme === 'dark' ? '#16213e' : '#ffffff',
            scale: 2, // Increase scale for better resolution
        }).then(canvas => {
            const link = document.createElement('a');
            const sanitizedFileName = fileName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
            link.download = `${sanitizedFileName}_sentiment_chart.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
        }).catch(err => {
            console.error("Failed to export chart:", err);
            alert("Could not export chart as PNG.");
        });
    }
  };

  return (
    <div className="relative group">
      <button
        onClick={handleExportPNG}
        className="absolute top-2 right-2 z-10 p-1.5 bg-gray-200 dark:bg-brand-primary rounded-full text-gray-600 dark:text-brand-subtle opacity-0 group-hover:opacity-100 transition-opacity duration-300 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-red-500"
        title="Export chart as PNG"
        aria-label="Export chart as PNG"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
      </button>
      <div ref={chartRef} style={{ width: '100%', height: 300, backgroundColor: theme === 'dark' ? '#16213e' : '#ffffff', padding: '1rem' }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
              nameKey="name"
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            >
              {data.map((entry) => (
                <Cell key={`cell-${entry.name}`} fill={COLORS[entry.name.toUpperCase() as Sentiment]} />
              ))}
            </Pie>
            <Tooltip 
              content={<CustomTooltip total={totalValue} />}
              cursor={{ fill: 'transparent' }}
              wrapperStyle={{ outline: 'none' }}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};