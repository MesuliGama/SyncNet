import React from 'react';
import type { AnalysisResult } from '../types';
import { SentimentBadge } from './SentimentBadge';
import { DataSourceBadge } from './DataSourceBadge';

interface ResultsTableProps {
  results: (AnalysisResult & { sourceName?: string })[];
  isComparing?: boolean;
}

export const ResultsTable: React.FC<ResultsTableProps> = ({ results, isComparing = false }) => {
  if (results.length === 0) {
    return null;
  }
  
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-brand-primary">
        <thead className="bg-gray-50 dark:bg-brand-primary">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-sm font-medium text-gray-500 dark:text-brand-subtle uppercase tracking-wider">
              Input Text
            </th>
            {isComparing && (
              <th scope="col" className="px-6 py-3 text-left text-sm font-medium text-gray-500 dark:text-brand-subtle uppercase tracking-wider">
                Source File
              </th>
            )}
            <th scope="col" className="px-6 py-3 text-left text-sm font-medium text-gray-500 dark:text-brand-subtle uppercase tracking-wider">
              Data Source
            </th>
            <th scope="col" className="px-6 py-3 text-left text-sm font-medium text-gray-500 dark:text-brand-subtle uppercase tracking-wider">
              Sentiment
            </th>
            <th scope="col" className="px-6 py-3 text-left text-sm font-medium text-gray-500 dark:text-brand-subtle uppercase tracking-wider">
              Confidence
            </th>
            <th scope="col" className="px-6 py-3 text-left text-sm font-medium text-gray-500 dark:text-brand-subtle uppercase tracking-wider">
              Explanation
            </th>
            <th scope="col" className="px-6 py-3 text-left text-sm font-medium text-gray-500 dark:text-brand-subtle uppercase tracking-wider">
              Keywords
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-brand-primary">
          {results.map((result) => (
            <tr key={result.id} className="hover:bg-gray-50 dark:hover:bg-brand-primary transition-colors duration-200">
              <td className="px-6 py-4 whitespace-normal text-sm text-gray-800 dark:text-brand-text max-w-sm break-words">
                "{result.text}"
              </td>
               {isComparing && (
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-brand-subtle truncate max-w-[200px]" title={result.sourceName}>
                  {result.sourceName}
                </td>
              )}
              <td className="px-6 py-4 whitespace-nowrap">
                <DataSourceBadge dataSource={result.dataSource} />
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div title={result.explanation} className="inline-block cursor-help">
                  <SentimentBadge sentiment={result.sentiment} />
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-brand-text">
                <div className="flex items-center" title={`Confidence Score: ${result.confidence.toFixed(0)}%`}>
                  <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2.5 mr-2">
                    <div className="bg-red-600 dark:bg-brand-secondary h-2.5 rounded-full" style={{ width: `${result.confidence}%` }}></div>
                  </div>
                  <span className="font-bold">{result.confidence.toFixed(0)}%</span>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-normal text-sm text-gray-500 dark:text-brand-subtle max-w-xs break-words italic">
                "{result.explanation}"
              </td>
              <td className="px-6 py-4 whitespace-normal text-sm text-gray-800 dark:text-brand-text">
                <div className="flex flex-wrap gap-2">
                  {result.keywords.map((keyword, index) => (
                    <span key={index} className="px-2 py-1 bg-gray-200 dark:bg-brand-primary text-xs rounded-full" title={`Keyword: ${keyword}`}>
                      {keyword}
                    </span>
                  ))}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
