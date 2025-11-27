import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Header } from './components/Header';
import { TextInput } from './components/TextInput';
import { FileUpload } from './components/FileUpload';
import { ResultsTable } from './components/ResultsTable';
import { SentimentChart } from './components/SentimentChart';
import { DataSourceChart } from './components/DataSourceChart';
import { SentimentBarChart } from './components/SentimentBarChart';
import { KeywordCloud } from './components/KeywordCloud';
import { Loader } from './components/Loader';
import { SummaryCards } from './components/SummaryCards';
import { BatchList } from './components/BatchList';
import { ExportButtons } from './components/ExportButtons';
import { analyzeSentiment } from './services/geminiService';
import { ExplainableAI } from './components/ExplainableAI';
import type { AnalysisResult, AnalysisBatch } from './types';
import { Sentiment, DataSource } from './types';
import { LandingPage } from './components/LandingPage';
import { HelpModal } from './components/HelpModal';
import pako from 'pako';
import { Footer } from './components/Footer';


interface SessionSummary {
  total: number;
  positive: number;
  negative: number;
  neutral: number;
}

const App: React.FC = () => {
  const [showDashboard, setShowDashboard] = useState(false);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [batches, setBatches] = useState<AnalysisBatch[]>([]);
  const [selectedBatchIds, setSelectedBatchIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [progress, setProgress] = useState<{ processed: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [activeViz, setActiveViz] = useState<'pie' | 'bar' | 'cloud'>('pie');
  const [sessionSummary, setSessionSummary] = useState<SessionSummary>({
    total: 0,
    positive: 0,
    negative: 0,
    neutral: 0,
  });

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    if (savedTheme) {
      setTheme(savedTheme);
    } else {
      setTheme('light');
    }

    try {
      if (window.location.hash && window.location.hash.startsWith('#data=')) {
        setShowDashboard(true);
        const base64 = decodeURIComponent(window.location.hash.substring(6));
        const binaryString = atob(base64);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        
        const jsonString = pako.inflate(bytes, { to: 'string' });
        const loadedBatches = JSON.parse(jsonString) as AnalysisBatch[];

        if (loadedBatches && loadedBatches.length > 0) {
          setBatches(loadedBatches);
          setSelectedBatchIds(loadedBatches.map(b => b.id));

          const results = loadedBatches.flatMap(b => b.results);
          const positiveCount = results.filter(r => r.sentiment === Sentiment.Positive).length;
          const negativeCount = results.filter(r => r.sentiment === Sentiment.Negative).length;
          const neutralCount = results.filter(r => r.sentiment === Sentiment.Neutral).length;
          
          setSessionSummary({
              total: results.length,
              positive: positiveCount,
              negative: negativeCount,
              neutral: neutralCount,
          });
        }
        window.history.replaceState(null, document.title, window.location.pathname + window.location.search);
      }
    } catch (error) {
      console.error("Failed to load shared data:", error);
      setError("Could not load the shared analysis data. The link may be corrupted.");
      window.history.replaceState(null, document.title, window.location.pathname + window.location.search);
    }
  }, []);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const handleGoHome = () => {
    setShowDashboard(false);
  };

  const handleAnalysis = useCallback(async (texts: string[], sourceName: string) => {
    if (texts.length === 0 || texts.every(t => t.trim() === '')) {
      setError("Please provide some text to analyze.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setProgress({ processed: 0, total: texts.length });

    try {
      const apiResponses = await analyzeSentiment(texts, (p) => setProgress(p));
      const newResults: AnalysisResult[] = apiResponses.map((res, index) => ({
        id: new Date().getTime().toString() + index,
        text: texts[index],
        sentiment: res.sentiment,
        dataSource: res.dataSource,
        confidence: res.confidence,
        keywords: res.keywords,
        explanation: res.explanation,
      }));
      
      const newBatch: AnalysisBatch = {
        id: `batch-${new Date().getTime()}`,
        name: sourceName,
        createdAt: new Date().toISOString(),
        results: newResults,
      };

      const positiveCount = newResults.filter(r => r.sentiment === Sentiment.Positive).length;
      const negativeCount = newResults.filter(r => r.sentiment === Sentiment.Negative).length;
      const neutralCount = newResults.filter(r => r.sentiment === Sentiment.Neutral).length;

      setSessionSummary(prev => ({
        total: prev.total + newResults.length,
        positive: prev.positive + positiveCount,
        negative: prev.negative + negativeCount,
        neutral: prev.neutral + neutralCount,
      }));

      setBatches(prevBatches => [newBatch, ...prevBatches]);
      setSelectedBatchIds([newBatch.id]);
      setActiveViz('pie'); // Reset to default view

    } catch (e) {
      setError(e instanceof Error ? e.message : "An unknown error occurred.");
    } finally {
      setIsLoading(false);
      setProgress(null);
    }
  }, []);

  const handleDeleteBatch = useCallback((id: string) => {
    setBatches(prev => prev.filter(b => b.id !== id));
    setSelectedBatchIds(prev => prev.filter(selectedId => selectedId !== id));
  }, []);
  
  const handleToggleBatchSelection = useCallback((id: string) => {
    setSelectedBatchIds(prev => {
        const isSelected = prev.includes(id);
        if (isSelected) {
            return prev.filter(selectedId => selectedId !== id);
        } else {
            return [...prev, id];
        }
    });
    setActiveViz('pie');
  }, []);

  const clearResults = () => {
    setBatches([]);
    setSelectedBatchIds([]);
    setError(null);
    setSessionSummary({ total: 0, positive: 0, negative: 0, neutral: 0 });
  };

  const selectedBatches = useMemo(() => {
    return batches.filter(b => selectedBatchIds.includes(b.id));
  }, [batches, selectedBatchIds]);

  const compositeBatch = useMemo(() => {
    if (selectedBatches.length === 0) return null;
    
    if (selectedBatches.length === 1) return selectedBatches[0];
    
    const combinedResults = selectedBatches.flatMap(batch => 
        batch.results.map(result => ({ ...result, sourceName: batch.name }))
    );

    return {
        id: selectedBatches.map(b => b.id).join('-'),
        name: `Comparison of ${selectedBatches.length} analyses`,
        createdAt: new Date().toISOString(),
        results: combinedResults,
    };
  }, [selectedBatches]);

  const sentimentDistribution = useMemo(() => {
    if (!compositeBatch) return [];
    
    const distribution = {
      [Sentiment.Positive]: 0,
      [Sentiment.Negative]: 0,
      [Sentiment.Neutral]: 0,
    };
    compositeBatch.results.forEach(result => {
      distribution[result.sentiment]++;
    });
    return [
      { name: 'Positive', value: distribution[Sentiment.Positive] },
      { name: 'Negative', value: distribution[Sentiment.Negative] },
      { name: 'Neutral', value: distribution[Sentiment.Neutral] },
    ].filter(d => d.value > 0);
  }, [compositeBatch]);
  
  const dataSourceDistribution = useMemo(() => {
    if (!compositeBatch) return [];
    
    const distribution = {
      [DataSource.CustomerReview]: 0,
      [DataSource.SocialMedia]: 0,
      [DataSource.Other]: 0,
    };
    compositeBatch.results.forEach(result => {
      if (result.dataSource) {
        distribution[result.dataSource]++;
      }
    });
    return [
      { name: DataSource.CustomerReview, value: distribution[DataSource.CustomerReview] },
      { name: DataSource.SocialMedia, value: distribution[DataSource.SocialMedia] },
      { name: DataSource.Other, value: distribution[DataSource.Other] },
    ].filter(d => d.value > 0);
  }, [compositeBatch]);

  const VizButton: React.FC<{
    label: string;
    vizType: 'pie' | 'bar' | 'cloud';
  }> = ({ label, vizType }) => (
    <button
      onClick={() => setActiveViz(vizType)}
      className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors duration-200 focus:outline-none ${
        activeViz === vizType
          ? 'bg-red-600 dark:bg-brand-secondary text-white'
          : 'text-gray-600 dark:text-brand-subtle hover:bg-gray-200 dark:hover:bg-brand-primary'
      }`}
    >
      {label}
    </button>
  );

  if (!showDashboard) {
    return <LandingPage onStart={() => setShowDashboard(true)} />;
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-100 dark:bg-brand-bg text-gray-900 dark:text-brand-text font-sans transition-colors duration-300">
      <Header toggleTheme={toggleTheme} currentTheme={theme} onGoHome={handleGoHome} onOpenHelp={() => setIsHelpModalOpen(true)} />
      <main className="container mx-auto p-4 md:p-8 flex-grow">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* Left Column: Inputs & History */}
            <div className="lg:col-span-1 flex flex-col gap-8 lg:sticky lg:top-8">
              {/* Input Panel */}
              <div className="bg-white dark:bg-brand-surface p-6 rounded-lg shadow-xl shadow-red-500/5 dark:shadow-2xl dark:shadow-brand-secondary/10">
                <div>
                  <h3 className="text-lg font-semibold mb-3 font-heading text-red-600 dark:text-brand-secondary">Analyze Text</h3>
                  <TextInput onAnalyze={handleAnalysis} disabled={isLoading} />
                </div>
                <hr className="my-6 border-gray-200 dark:border-brand-primary" />
                <div>
                  <h3 className="text-lg font-semibold mb-3 font-heading text-red-600 dark:text-brand-secondary">Batch Analysis from File</h3>
                  <FileUpload onAnalyze={handleAnalysis} disabled={isLoading} />
                </div>
              </div>

              {/* History Panel */}
              <div className="bg-white dark:bg-brand-surface p-6 rounded-lg shadow-xl shadow-red-500/5 dark:shadow-2xl dark:shadow-brand-secondary/10">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-red-600 dark:text-brand-secondary font-heading">Analysis History</h2>
                    {batches.length > 1 && (
                       <p className="text-sm text-gray-500 dark:text-brand-subtle mt-1">Check the boxes to compare analysis.</p>
                    )}
                  </div>
                  {batches.length > 0 && (
                    <button
                        onClick={clearResults}
                        className="bg-red-600 dark:bg-brand-secondary text-white px-3 py-1 rounded-lg hover:bg-opacity-80 transition-colors duration-200 text-xs flex-shrink-0"
                    >
                      Clear All
                    </button>
                  )}
                </div>
                <BatchList 
                  batches={batches} 
                  selectedBatchIds={selectedBatchIds} 
                  onToggleSelect={handleToggleBatchSelection}
                  onDelete={handleDeleteBatch}
                />
              </div>
            </div>

            {/* Right Column: Visualizations & Details */}
            <div id="capture-area" className="lg:col-span-2 flex flex-col gap-8">
                {isLoading && <div className="flex items-center justify-center h-full bg-white dark:bg-brand-surface rounded-lg shadow-xl shadow-red-500/5 dark:shadow-2xl dark:shadow-brand-secondary/10 p-10 min-h-[40rem]"><Loader progress={progress} /></div>}
                {error && <div className="bg-red-100 dark:bg-red-900 border border-red-300 dark:border-red-700 text-red-800 dark:text-red-200 p-4 rounded-lg">{error}</div>}
                
                {!isLoading && !error && (
                    compositeBatch ? (
                      <>
                        {/* Visualization & Summary Panel */}
                        <div className="bg-white dark:bg-brand-surface p-6 rounded-lg shadow-xl shadow-red-500/5 dark:shadow-2xl dark:shadow-brand-secondary/10">
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h2 className="text-2xl font-bold text-red-600 dark:text-brand-secondary truncate font-heading" title={compositeBatch.name}>{compositeBatch.name}</h2>
                              <p className="text-sm text-gray-500 dark:text-brand-subtle">{new Date(compositeBatch.createdAt).toLocaleString()}</p>
                            </div>
                            <ExportButtons selectedBatches={selectedBatches} fileName={compositeBatch.name} />
                          </div>
                          <SummaryCards summary={sessionSummary} />
                          <ExplainableAI results={compositeBatch.results} />
                          
                          <div className="border-b border-gray-200 dark:border-brand-primary">
                            <nav className="-mb-px flex space-x-2" aria-label="Tabs">
                              <VizButton label="Pie Chart" vizType="pie" />
                              <VizButton label="Bar Chart" vizType="bar" />
                              <VizButton label="Keyword Cloud" vizType="cloud" />
                            </nav>
                          </div>

                          <div className="mt-4">
                            {activeViz === 'pie' && (sentimentDistribution.length > 0 ? <SentimentChart data={sentimentDistribution} theme={theme} fileName={compositeBatch.name} /> : <p className="text-center text-gray-500 dark:text-brand-subtle py-10">No data for chart.</p>)}
                            {activeViz === 'bar' && (sentimentDistribution.length > 0 ? <SentimentBarChart data={sentimentDistribution} theme={theme} /> : <p className="text-center text-gray-500 dark:text-brand-subtle py-10">No data for chart.</p>)}
                            {activeViz === 'cloud' && (compositeBatch.results.length > 0 ? <KeywordCloud results={compositeBatch.results} /> : <p className="text-center text-gray-500 dark:text-brand-subtle py-10">No keywords for cloud.</p>)}
                          </div>

                          <div className="mt-8 border-t border-gray-200 dark:border-brand-primary pt-6">
                            <h3 className="text-xl font-bold text-red-600 dark:text-brand-secondary font-heading mb-4">Data Source Analysis</h3>
                            {dataSourceDistribution.length > 0 ? (
                                <DataSourceChart data={dataSourceDistribution} theme={theme} fileName={compositeBatch.name} />
                            ) : (
                                <p className="text-center text-gray-500 dark:text-brand-subtle py-10">No data for source analysis chart.</p>
                            )}
                          </div>
                        </div>

                        {/* Details Panel */}
                        <div className="bg-white dark:bg-brand-surface p-6 rounded-lg shadow-xl shadow-red-500/5 dark:shadow-2xl dark:shadow-brand-secondary/10">
                          <h2 className="text-2xl font-bold mb-4 text-red-600 dark:text-brand-secondary font-heading">Analysis Details</h2>
                          <ResultsTable results={compositeBatch.results} isComparing={selectedBatches.length > 1} />
                        </div>
                      </>
                    ) : (
                       <div className="flex items-center justify-center h-full bg-white dark:bg-brand-surface rounded-lg shadow-xl shadow-red-500/5 dark:shadow-2xl dark:shadow-brand-secondary/10 p-10 min-h-[40rem]">
                         <div className="text-center">
                            <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-400 dark:text-brand-subtle" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2-2h-3l-4 4z" />
                            </svg>
                            <h3 className="mt-2 text-lg font-medium text-red-600 dark:text-brand-secondary font-heading">Awaiting Analysis</h3>
                            <p className="mt-1 text-sm text-gray-500 dark:text-brand-subtle">
                              {batches.length > 0 ? "Select an item from the Analysis History to view results." : "Enter some text or upload a file to begin."}
                            </p>
                         </div>
                       </div>
                    )
                )}
            </div>
        </div>
      </main>
      {isHelpModalOpen && <HelpModal onClose={() => setIsHelpModalOpen(false)} />}
      <Footer />
    </div>
  );
};

export default App;