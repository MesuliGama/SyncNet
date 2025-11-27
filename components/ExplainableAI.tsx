import React, { useMemo } from 'react';
import type { AnalysisResult } from '../types';
import { Sentiment } from '../types';

interface ExplainableAIProps {
  results: AnalysisResult[];
}

const getTopKeywords = (results: AnalysisResult[], sentiment: Sentiment, count: number): string[] => {
    const keywordCounts = new Map<string, number>();
    results
        .filter(r => r.sentiment === sentiment)
        .forEach(r => {
            r.keywords.forEach(kw => {
                const lowerKw = kw.toLowerCase().trim();
                if (lowerKw) {
                    keywordCounts.set(lowerKw, (keywordCounts.get(lowerKw) || 0) + 1);
                }
            });
        });
    
    return Array.from(keywordCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, count)
        .map(entry => entry[0]);
};

export const ExplainableAI: React.FC<ExplainableAIProps> = ({ results }) => {
    const topPositiveKeywords = useMemo(() => getTopKeywords(results, Sentiment.Positive, 5), [results]);
    const topNegativeKeywords = useMemo(() => getTopKeywords(results, Sentiment.Negative, 5), [results]);

    if (results.length === 0 || (topPositiveKeywords.length === 0 && topNegativeKeywords.length === 0)) {
        return null;
    }

    return (
        <div className="bg-gray-50 dark:bg-brand-primary p-4 rounded-lg my-6 border border-gray-200 dark:border-brand-primary">
            <h3 className="text-md font-semibold mb-3 font-heading text-red-600 dark:text-brand-secondary">AI Rationale</h3>
            <div className="space-y-2 text-sm text-gray-700 dark:text-brand-text">
                {topPositiveKeywords.length > 0 && (
                    <p className="text-gray-600 dark:text-brand-subtle italic">
                        Detected strong positive sentiment driven by words like: {topPositiveKeywords.map((kw, i) => <strong key={i} className="font-semibold text-green-600 dark:text-green-400">{`"${kw}"`}{i < topPositiveKeywords.length - 1 ? ', ' : ''}</strong>)}.
                    </p>
                )}
                {topNegativeKeywords.length > 0 && (
                     <p className="text-gray-600 dark:text-brand-subtle italic">
                        Detected a negative tone influenced by terms such as: {topNegativeKeywords.map((kw, i) => <strong key={i} className="font-semibold text-red-600 dark:text-red-400">{`"${kw}"`}{i < topNegativeKeywords.length - 1 ? ', ' : ''}</strong>)}.
                    </p>
                )}
            </div>
        </div>
    );
};
