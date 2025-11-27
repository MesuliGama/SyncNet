import React, { useState } from 'react';

interface TextInputProps {
  onAnalyze: (texts: string[], sourceName: string) => void;
  disabled: boolean;
}

export const TextInput: React.FC<TextInputProps> = ({ onAnalyze, disabled }) => {
  const [text, setText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      onAnalyze([text], `Text Analysis @ ${new Date().toLocaleTimeString()}`);
      setText('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Enter text here..."
        className="w-full h-32 p-3 bg-gray-100 dark:bg-brand-primary border border-gray-300 dark:border-brand-primary rounded-lg focus:ring-2 focus:ring-red-500 dark:focus:ring-brand-secondary focus:outline-none transition-shadow duration-200 text-gray-900 dark:text-brand-text placeholder-gray-500 dark:placeholder-brand-subtle"
        disabled={disabled}
      />
      <button
        type="submit"
        disabled={disabled || !text.trim()}
        className="w-full bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500 text-white font-bold py-2 px-4 rounded-lg transition-shadow duration-300 ease-in-out hover:shadow-lg hover:shadow-red-500/50 disabled:bg-image-none disabled:bg-gray-400 dark:disabled:bg-gray-600 disabled:cursor-not-allowed disabled:shadow-none"
      >
        Analyze
      </button>
    </form>
  );
};