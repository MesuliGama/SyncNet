import React, { useState, useEffect } from 'react';

interface LandingPageProps {
  onStart: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onStart }) => {
  const [welcomeText, setWelcomeText] = useState('');
  const [showSyncNet, setShowSyncNet] = useState(false);
  const [headlineText, setHeadlineText] = useState('');
  const [showSubtitle, setShowSubtitle] = useState(false);
  const [showButton, setShowButton] = useState(false);
  
  const fullWelcome = "Welcome to";
  const fullHeadline = "Your AI-Powered Sentiment Analysis Dashboard";

  useEffect(() => {
    // 1. Type "Welcome to"
    let i = 0;
    const welcomeInterval = setInterval(() => {
      setWelcomeText(fullWelcome.substring(0, i + 1));
      i++;
      if (i === fullWelcome.length) {
        clearInterval(welcomeInterval);
        
        // 2. Fade in "SyncNet"
        setTimeout(() => {
          setShowSyncNet(true);

          // 3. Type Headline after a short pause
          setTimeout(() => {
            let j = 0;
            const headlineInterval = setInterval(() => {
              setHeadlineText(fullHeadline.substring(0, j + 1));
              j++;
              if (j === fullHeadline.length) {
                clearInterval(headlineInterval);
                
                // 4. Slide in subtitle after a short pause
                setTimeout(() => {
                  setShowSubtitle(true);
                  // 5. Show button after subtitle animation
                  setTimeout(() => setShowButton(true), 500); // Corresponds to subtitle animation duration
                }, 300);
              }
            }, 60); // Typing speed for headline
          }, 500); // Pause after "SyncNet" fades in
        }, 300); // Pause after "Welcome to"
      }
    }, 100); // Typing speed for "Welcome to"

    // Cleanup function to clear intervals if the component unmounts
    return () => {
        clearInterval(welcomeInterval);
    };
  }, []);

  const BlinkingCursor = () => <span className="animate-blink">|</span>;

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-brand-bg flex flex-col items-center justify-center text-center p-4 transition-colors duration-300 relative overflow-hidden">
      {/* Background SVG */}
      <div className="absolute inset-0 z-0 opacity-40 dark:opacity-10 text-gray-300 dark:text-brand-subtle">
        <svg width="100%" height="100%" xmlns='http://www.w3.org/2000/svg'>
          <defs>
            <pattern id='hex-bg-pattern' patternUnits='userSpaceOnUse' width='80' height='80' patternTransform='scale(1) rotate(0)'>
              <rect x='0' y='0' width='100%' height='100%' fill='none'/>
              <path d='M40 80L80 59.999V20.001L40 0 0 20.001v39.998zM40 40L0 20.001M40 40L80 20.001M40 40v40' strokeWidth='1' stroke='currentColor' fill='none'/>
            </pattern>
          </defs>
          <rect width='100%' height='100%' transform='translate(0,0)' fill='url(#hex-bg-pattern)'/>
        </svg>
      </div>

      {/* Content */}
      <div className="max-w-3xl relative z-10 min-h-[350px]">
        <div className="text-4xl md:text-6xl font-bold text-gray-700 dark:text-brand-text mb-4 font-heading h-20 flex items-center justify-center">
            <span>
                {welcomeText}
                {/* FIX: Corrected typo from BinkingCursor to BlinkingCursor */}
                {welcomeText.length < fullWelcome.length ? <BlinkingCursor /> : ''}
            </span>
            <span className={`transition-opacity duration-700 ml-4 ${showSyncNet ? 'opacity-100' : 'opacity-0'}`}>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500">
                    SyncNet
                </span>
            </span>
        </div>
        
        <h1 className="text-4xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500 font-heading leading-tight h-40 md:h-48">
          {headlineText}
          {showSyncNet && headlineText.length < fullHeadline.length ? <BlinkingCursor /> : ''}
        </h1>

        <div className="h-10">
            <p className={`mt-4 text-lg text-gray-600 dark:text-brand-subtle transition-all duration-700 ease-out ${showSubtitle ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-10'}`}>
                Unlock insights from your text data with the power of Gemini.
            </p>
        </div>

        <div className="h-28 mt-4">
            <button
                onClick={onStart}
                className={`mt-10 px-8 py-4 bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500 text-white font-bold text-lg rounded-lg transition-all duration-500 ease-in-out hover:shadow-xl hover:shadow-red-500/40 hover:scale-105 ${showButton ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
            >
                Start Analyzing
            </button>
        </div>
      </div>
      <style>{`
        @keyframes blink {
          50% { opacity: 0; }
        }
        .animate-blink {
          animation: blink 1s step-end infinite;
        }
      `}</style>
    </div>
  );
};