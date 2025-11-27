import React from 'react';
import type { AnalysisBatch } from '../types';

interface BatchListProps {
    batches: AnalysisBatch[];
    selectedBatchIds: string[];
    onToggleSelect: (id: string) => void;
    onDelete: (id: string) => void;
}

export const BatchList: React.FC<BatchListProps> = ({ batches, selectedBatchIds, onToggleSelect, onDelete }) => {
    if (batches.length === 0) {
        return <p className="text-center text-gray-500 dark:text-brand-subtle text-sm">No analysis history yet.</p>;
    }

    const handleDelete = (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      onDelete(id);
    }

    return (
        <ul className="space-y-2 max-h-96 overflow-y-auto pr-2">
            {batches.map(batch => {
                const isSelected = selectedBatchIds.includes(batch.id);
                return (
                    <li
                        key={batch.id}
                        onClick={() => onToggleSelect(batch.id)}
                        className={`p-3 rounded-lg cursor-pointer transition-all duration-200 flex justify-between items-center group ring-2 ring-transparent ${
                            isSelected ? 'bg-red-600 dark:bg-brand-secondary text-white ring-red-400 dark:ring-brand-secondary' : 'bg-gray-100 dark:bg-brand-primary hover:bg-gray-200 dark:hover:bg-opacity-80'
                        }`}
                    >
                        <div className="flex items-center overflow-hidden">
                            <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => onToggleSelect(batch.id)}
                                onClick={(e) => e.stopPropagation()}
                                className="h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500 mr-3 bg-gray-200 dark:bg-brand-surface dark:border-brand-primary"
                            />
                            <div className="overflow-hidden">
                                <p className="font-semibold text-sm truncate" title={batch.name}>{batch.name}</p>
                                <p className={`text-xs ${isSelected ? 'text-gray-200' : 'text-gray-500 dark:text-brand-subtle'}`}>
                                    {new Date(batch.createdAt).toLocaleString()}
                                </p>
                            </div>
                        </div>
                        <button 
                          onClick={(e) => handleDelete(e, batch.id)}
                          className={`p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 ml-2 ${isSelected ? 'hover:bg-red-400' : 'hover:bg-red-500 text-white'}`}
                          aria-label="Delete analysis"
                          title="Delete analysis"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                    </li>
                )
            })}
        </ul>
    );
}