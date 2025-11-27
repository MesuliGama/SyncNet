import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white dark:bg-brand-surface border-t border-gray-200 dark:border-brand-primary p-4 text-center text-base shadow-inner mt-auto">
      <span className="text-gray-500 dark:text-brand-subtle">
        Powered by{' '}
        <a
          href="https://ai.google.dev/gemini-api"
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500 font-heading border-b-2 border-transparent transition-colors duration-300 hover:border-red-500"
        >
          Google Gemini API
        </a>
      </span>
    </footer>
  );
};