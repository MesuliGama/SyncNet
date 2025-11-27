import React from 'react';

interface SummaryCardProps {
  title: string;
  value: number;
  textColor: string;
  bgColor: string;
  // FIX: Replaced JSX.Element with React.ReactElement to resolve namespace error.
  icon: React.ReactElement;
}

interface SummaryCardsProps {
  summary: {
    total: number;
    positive: number;
    negative: number;
    neutral: number;
  };
}

const SummaryCard: React.FC<SummaryCardProps> = ({ title, value, textColor, bgColor, icon }) => (
    <div className="bg-gray-50 dark:bg-brand-primary p-4 rounded-lg shadow-lg flex items-center space-x-4">
        <div className={`p-3 rounded-full ${bgColor}`}>
            {React.cloneElement(icon, { className: `h-6 w-6 ${textColor}` })}
        </div>
        <div>
            <p className="text-base text-gray-500 dark:text-brand-subtle font-medium">{title}</p>
            <p className={`text-2xl font-bold ${textColor}`}>{value}</p>
        </div>
    </div>
);

export const SummaryCards: React.FC<SummaryCardsProps> = ({ summary }) => {
  const { total, positive, negative, neutral } = summary;

  const cardData = [
    { 
      title: 'Total Analyzed', 
      value: total, 
      textColor: 'text-blue-400',
      bgColor: 'bg-blue-400/20',
      icon: <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-1.105 0-2.006.901-2.006 2.006v7.502c0 1.105.9 2.006 2.006 2.006H10.5a2.006 2.006 0 002.006-2.006v-7.502c0-1.105-.9-2.006-2.006-2.006H8.25z" /></svg>
    },
    { 
      title: 'Positive', 
      value: positive, 
      textColor: 'text-green-500',
      bgColor: 'bg-green-500/20',
      icon: <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M14.828 14.828a4.5 4.5 0 01-6.364 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
    },
    { 
      title: 'Negative', 
      value: negative, 
      textColor: 'text-red-500',
      bgColor: 'bg-red-500/20',
      icon: <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M14.828 15a4.5 4.5 0 00-6.364 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
    },
    { 
      title: 'Neutral', 
      value: neutral, 
      textColor: 'text-yellow-500',
      bgColor: 'bg-yellow-500/20',
      icon: <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 9h16.5m-16.5 6.75h16.5" /></svg>
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {cardData.map(card => (
        <SummaryCard key={card.title} {...card} />
      ))}
    </div>
  );
};