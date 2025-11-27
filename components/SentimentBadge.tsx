import React from 'react';
import { Sentiment } from '../types';

interface SentimentBadgeProps {
  sentiment: Sentiment;
}

const sentimentStyles: Record<Sentiment, string> = {
  [Sentiment.Positive]: 'bg-green-600 text-green-100',
  [Sentiment.Negative]: 'bg-red-600 text-red-100',
  [Sentiment.Neutral]: 'bg-yellow-500 text-yellow-100',
};

export const SentimentBadge: React.FC<SentimentBadgeProps> = ({ sentiment }) => {
  return (
    <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${sentimentStyles[sentiment]}`}>
      {sentiment}
    </span>
  );
};