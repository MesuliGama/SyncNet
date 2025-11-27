import React, { useMemo } from 'react';
import type { AnalysisResult } from '../types';
import { Sentiment } from '../types';

interface KeywordCloudProps {
  results: AnalysisResult[];
}

const COLORS = {
  [Sentiment.Positive]: 'text-green-500',
  [Sentiment.Negative]: 'text-red-500',
  [Sentiment.Neutral]: 'text-yellow-500 dark:text-yellow-400',
};

// Simple shuffle function to make cloud appear more random
const shuffleArray = (array: any[]) => {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

export const KeywordCloud: React.FC<KeywordCloudProps> = ({ results }) => {
  const keywordData = useMemo(() => {
    const keywordMap = new Map<string, { count: number; sentiments: Record<Sentiment, number> }>();
    
    results.forEach(result => {
      result.keywords.forEach(keyword => {
        const lowerKeyword = keyword.toLowerCase().trim();
        if (!lowerKeyword) return;
        
        if (!keywordMap.has(lowerKeyword)) {
          keywordMap.set(lowerKeyword, { count: 0, sentiments: { [Sentiment.Positive]: 0, [Sentiment.Negative]: 0, [Sentiment.Neutral]: 0 } });
        }
        const current = keywordMap.get(lowerKeyword)!;
        current.count++;
        current.sentiments[result.sentiment]++;
        keywordMap.set(lowerKeyword, current);
      });
    });

    if (keywordMap.size === 0) {
        return [];
    }

    const processedKeywords = Array.from(keywordMap.entries()).map(([keyword, data]) => {
      let dominantSentiment: Sentiment = Sentiment.Neutral;
      if (data.sentiments.POSITIVE > data.sentiments.NEGATIVE && data.sentiments.POSITIVE > data.sentiments.NEUTRAL) {
        dominantSentiment = Sentiment.Positive;
      } else if (data.sentiments.NEGATIVE > data.sentiments.POSITIVE && data.sentiments.NEGATIVE > data.sentiments.NEUTRAL) {
        dominantSentiment = Sentiment.Negative;
      }
      return {
        text: keyword,
        count: data.count,
        color: COLORS[dominantSentiment],
      };
    });

    const counts = processedKeywords.map(k => k.count);
    const minCount = Math.min(...counts);
    const maxCount = Math.max(...counts);

    // Scale font size based on frequency
    const finalKeywords = processedKeywords.map(keyword => ({
      ...keyword,
      fontSize: 14 + 24 * ((keyword.count - minCount) / (maxCount - minCount || 1)),
    }));
    
    return shuffleArray(finalKeywords);
  }, [results]);

  if (keywordData.length === 0) {
    return <p className="text-center text-gray-500 dark:text-brand-subtle py-10">No keywords to display in the cloud.</p>;
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 p-4 min-h-[300px]">
      {keywordData.map(({ text, fontSize, color, count }) => (
        <span
          key={text}
          className={`font-bold transition-all duration-300 ${color}`}
          style={{ fontSize: `${fontSize}px`, lineHeight: '1' }}
          title={`Appears ${count} time(s)`}
        >
          {text}
        </span>
      ))}
    </div>
  );
};