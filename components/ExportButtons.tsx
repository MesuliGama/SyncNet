import React from 'react';
import type { AnalysisBatch, AnalysisResult } from '../types';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import html2canvas from 'html2canvas';

interface ExportButtonsProps {
  selectedBatches: AnalysisBatch[];
  fileName: string;
}

export const ExportButtons: React.FC<ExportButtonsProps> = ({ selectedBatches, fileName }) => {
  const results: AnalysisResult[] = selectedBatches.flatMap(b => b.results);
  const sanitizedFileName = fileName.replace(/[^a-z0-9]/gi, '_').toLowerCase();

  const downloadFile = (content: string, fileType: string, extension: string) => {
    const blob = new Blob([content], { type: fileType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${sanitizedFileName}_sentiment_analysis.${extension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportJSON = () => {
    const jsonContent = JSON.stringify(results, null, 2);
    downloadFile(jsonContent, 'application/json', 'json');
  };

  const handleExportCSV = () => {
    const headers = ['Text', 'Sentiment', 'Confidence', 'Keywords', 'Explanation'];
    const rows = results.map(r => [
      `"${r.text.replace(/"/g, '""')}"`,
      r.sentiment,
      r.confidence,
      `"${r.keywords.join(', ')}"`,
      `"${r.explanation.replace(/"/g, '""')}"`
    ].join(','));
    const csvContent = [headers.join(','), ...rows].join('\n');
    downloadFile(csvContent, 'text/csv;charset=utf-8;', 'csv');
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    
    doc.text(`Sentiment Analysis: ${fileName}`, 14, 16);
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 22);

    autoTable(doc, {
        startY: 30,
        head: [['Text', 'Sentiment', 'Confidence (%)', 'Keywords', 'Explanation']],
        body: results.map(r => [
            r.text,
            r.sentiment,
            r.confidence.toFixed(0),
            r.keywords.join(', '),
            r.explanation
        ]),
        theme: 'striped',
        styles: { fontSize: 8, cellPadding: 2 },
        headStyles: { fillColor: [233, 69, 96] }, // brand-secondary color
        columnStyles: {
            0: { cellWidth: 50 }, // Text
            1: { cellWidth: 20 }, // Sentiment
            2: { cellWidth: 25 }, // Confidence
            3: { cellWidth: 30 }, // Keywords
            4: { cellWidth: 'auto' }  // Explanation
        }
    });

    doc.save(`${sanitizedFileName}_sentiment_analysis.pdf`);
  };
  
  const handleDownloadPNG = () => {
    const captureElement = document.getElementById('capture-area');
    if (captureElement) {
        html2canvas(captureElement, {
            useCORS: true,
            backgroundColor: document.documentElement.classList.contains('dark') ? '#1a1a2e' : '#f1f5f9',
            scale: 1.5,
        }).then(canvas => {
            const link = document.createElement('a');
            link.download = `${sanitizedFileName}_snapshot.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
        }).catch(err => {
            console.error("Failed to capture PNG:", err);
            alert("Could not generate PNG snapshot.");
        });
    } else {
        console.error("Capture area element not found");
    }
  };

  return (
    <div className="flex items-center space-x-2 flex-shrink-0">
      <button 
        onClick={handleExportJSON}
        className="bg-gray-200 dark:bg-brand-primary text-gray-800 dark:text-white px-3 py-1.5 rounded-md hover:bg-gray-300 dark:hover:bg-opacity-80 transition-colors duration-200 text-xs font-semibold"
        title="Export results as JSON"
      >
        JSON
      </button>
      <button 
        onClick={handleExportCSV}
        className="bg-gray-200 dark:bg-brand-primary text-gray-800 dark:text-white px-3 py-1.5 rounded-md hover:bg-gray-300 dark:hover:bg-opacity-80 transition-colors duration-200 text-xs font-semibold"
        title="Export results as CSV"
      >
        CSV
      </button>
       <button 
        onClick={handleExportPDF}
        className="bg-gray-200 dark:bg-brand-primary text-gray-800 dark:text-white px-3 py-1.5 rounded-md hover:bg-gray-300 dark:hover:bg-opacity-80 transition-colors duration-200 text-xs font-semibold"
        title="Export results as PDF"
      >
        PDF
      </button>
      <button 
        onClick={handleDownloadPNG}
        className="bg-gray-200 dark:bg-brand-primary text-gray-800 dark:text-white px-3 py-1.5 rounded-md hover:bg-gray-300 dark:hover:bg-opacity-80 transition-colors duration-200 text-xs font-semibold"
        title="Download a snapshot of the results"
      >
        PNG
      </button>
    </div>
  );
};