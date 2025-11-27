import React from 'react';

interface LoaderProps {
  progress?: { processed: number; total: number } | null;
}

export const Loader: React.FC<LoaderProps> = ({ progress }) => {
  const percentage = progress && progress.total > 0 ? (progress.processed / progress.total) * 100 : 0;

  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-4 w-full max-w-md">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 dark:border-brand-secondary"></div>
      <p className="text-gray-500 dark:text-brand-subtle text-lg">
        {progress && progress.total > 1 ? 'Processing batch...' : 'Analyzing sentiment...'}
      </p>
      {progress && progress.total > 1 && (
        <div className="w-full text-center">
          <div className="w-full bg-gray-200 dark:bg-brand-primary rounded-full h-4 overflow-hidden">
            <div 
              className="bg-red-600 dark:bg-brand-secondary h-4 rounded-full transition-all duration-300 ease-linear" 
              style={{ width: `${percentage}%` }}
            ></div>
          </div>
          <p className="text-sm text-gray-500 dark:text-brand-subtle mt-2 font-mono">
            {progress.processed} / {progress.total} analyzed
          </p>
        </div>
      )}
    </div>
  );
};