import React from 'react';

interface HelpModalProps {
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ onClose }) => {
  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-brand-surface rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 md:p-8 transform transition-all duration-300 scale-95 animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-red-100 dark:bg-brand-primary rounded-full">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-600 dark:text-brand-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold font-heading text-red-600 dark:text-brand-secondary">Assistant Guide</h2>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 rounded-full text-gray-500 dark:text-brand-subtle hover:bg-gray-200 dark:hover:bg-brand-primary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 dark:focus:ring-offset-brand-surface"
            aria-label="Close guide"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div className="space-y-6 text-gray-700 dark:text-brand-text">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-brand-text mb-2">What is Sentiment Analysis?</h3>
            <p className="text-sm">
              Sentiment analysis is the process of using AI to determine the emotional tone behind a series of words. It's used to understand opinions, attitudes, and emotions expressed in text, such as customer reviews, social media posts, or survey responses.
            </p>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-brand-text mb-2">How to Interpret the Results</h3>
            <ul className="space-y-3 list-disc list-inside text-sm">
              <li>
                <strong className="font-semibold text-red-600 dark:text-brand-secondary">Sentiment:</strong> Each piece of text is categorized as <strong className="text-green-500">POSITIVE</strong>, <strong className="text-red-500">NEGATIVE</strong>, or <strong className="text-yellow-500">NEUTRAL</strong>.
              </li>
              <li>
                <strong className="font-semibold text-red-600 dark:text-brand-secondary">Confidence Score:</strong> This percentage (0-100%) indicates how confident the AI model is in its sentiment classification. A higher score means the model is more certain.
              </li>
              <li>
                <strong className="font-semibold text-red-600 dark:text-brand-secondary">Explanation & Keywords:</strong> The AI provides a brief rationale for its decision and highlights the specific words that most influenced the outcome.
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-brand-text mb-2">Getting Started</h3>
            <ul className="space-y-3 list-disc list-inside text-sm">
              <li>
                <strong className="font-semibold text-red-600 dark:text-brand-secondary">Analyze Single Text:</strong> Simply type or paste text into the input box and click 'Analyze'.
              </li>
              <li>
                <strong className="font-semibold text-red-600 dark:text-brand-secondary">Batch File Analysis:</strong> Upload a <strong className="font-mono">.txt</strong>, <strong className="font-mono">.csv</strong>, or <strong className="font-mono">.pdf</strong> file. Each line (or extracted text chunk from a PDF) will be analyzed as a separate entry.
              </li>
              <li>
                <strong className="font-semibold text-red-600 dark:text-brand-secondary">Compare History:</strong> In the 'Analysis History' panel, check the boxes next to multiple items to view their combined results and compare them side-by-side.
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-brand-text mb-2">Interactive Visualizations</h3>
            <ul className="space-y-3 list-disc list-inside text-sm">
              <li>
                <strong className="font-semibold text-red-600 dark:text-brand-secondary">Switch Views:</strong> Use the tabs (Pie Chart, Bar Chart, Keyword Cloud) to visualize your data in different ways.
              </li>
              <li>
                <strong className="font-semibold text-red-600 dark:text-brand-secondary">Detailed Tooltips:</strong> Hover over any segment in the pie charts to see the exact count and percentage for that category.
              </li>
              <li>
                <strong className="font-semibold text-red-600 dark:text-brand-secondary">Keyword Cloud:</strong> Keywords are colored by their dominant sentiment and sized by their frequency, giving you a quick overview of the most impactful terms.
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-brand-text mb-2">Exporting & Sharing</h3>
            <ul className="space-y-3 list-disc list-inside text-sm">
              <li>
                <strong className="font-semibold text-red-600 dark:text-brand-secondary">Export Data:</strong> Download your combined results in various formats: <strong className="font-mono">JSON</strong> (raw data), <strong className="font-mono">CSV</strong> (for spreadsheets), or <strong className="font-mono">PDF</strong> (a formatted table).
              </li>
              <li>
                <strong className="font-semibold text-red-600 dark:text-brand-secondary">Download Visuals:</strong> You can save a <strong className="font-mono">PNG</strong> snapshot of the entire dashboard view. Additionally, hover over the Sentiment or Data Source pie charts and click the download icon to save just that chart as a high-quality image.
              </li>
              <li>
                <strong className="font-semibold text-red-600 dark:text-brand-secondary">Share via Link:</strong> Click the 'Share' button to generate a unique, compressed link containing your selected analysis data. Anyone with the link can view your exact dashboard state.
              </li>
            </ul>
          </div>

          <div className="pt-4 text-center">
            <button 
              onClick={onClose}
              className="px-6 py-2 bg-red-600 dark:bg-brand-secondary text-white font-bold rounded-lg transition-shadow duration-300 ease-in-out hover:shadow-lg hover:shadow-red-500/50"
            >
              Got it!
            </button>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes modal-in {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-modal-in { animation: modal-in 0.2s ease-out forwards; }
      `}</style>
    </div>
  );
};