import React, { useState, useRef } from 'react';
import * as pdfjsLib from 'pdfjs-dist';

// Set the worker source for pdf.js. This is required for it to work in a browser environment from a CDN.
// The version should match the one in the importmap.
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://esm.sh/pdfjs-dist@4.4.168/build/pdf.worker.min.js`;

interface FileUploadProps {
  onAnalyze: (texts: string[], sourceName: string) => void;
  disabled: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onAnalyze, disabled }) => {
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setFileName(null);
      return;
    }
    
    setFileName(file.name);

    const resetInput = () => {
        setFileName(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
    };

    if (file.type === 'application/pdf') {
        const reader = new FileReader();
        reader.onload = async (event) => {
          try {
            const arrayBuffer = event.target?.result as ArrayBuffer;
            const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
            
            const allLinesFromPdf: string[] = [];
            const Y_THRESHOLD = 5; // Proximity in pixels to consider text on the same line

            for (let i = 1; i <= pdf.numPages; i++) {
              const page = await pdf.getPage(i);
              const textContent = await page.getTextContent();
              
              if (!textContent.items.length) {
                continue;
              }
              
              // Group text items into lines based on their Y-coordinate
              const lines = new Map<number, { text: string; x: number }[]>();

              for (const item of textContent.items) {
                // Ensure item is a TextItem with content and position
                if ('str' in item && item.str.trim() && 'transform' in item) {
                  const y = item.transform[5];
                  let foundLine = false;
                  // Check if this item belongs to an existing line
                  for (const lineY of lines.keys()) {
                      if (Math.abs(y - lineY) < Y_THRESHOLD) {
                          lines.get(lineY)!.push({ text: item.str, x: item.transform[4] });
                          foundLine = true;
                          break;
                      }
                  }
                  // If not, create a new line
                  if (!foundLine) {
                      lines.set(y, [{ text: item.str, x: item.transform[4] }]);
                  }
                }
              }

              // Sort lines by their Y-coordinate (top-to-bottom on page)
              const sortedY = Array.from(lines.keys()).sort((a, b) => b - a);
              
              for (const y of sortedY) {
                  // Sort text within each line by its X-coordinate (left-to-right)
                  const lineItems = lines.get(y)!.sort((a, b) => a.x - b.x);
                  const lineText = lineItems.map(item => item.text).join(' ');
                  if (lineText.trim()) {
                    allLinesFromPdf.push(lineText);
                  }
              }
            }
            
            const texts = allLinesFromPdf.map(line => line.trim()).filter(line => line);
            onAnalyze(texts, file.name);
            
          } catch (error) {
            console.error("Error parsing PDF:", error);
            alert("Failed to parse the PDF file. It might be corrupted or in an unsupported format.");
          } finally {
            resetInput();
          }
        };
        reader.readAsArrayBuffer(file);
    } else { // Handle .txt, .csv, and other plain text files
        const reader = new FileReader();
        reader.onload = (event) => {
          const content = event.target?.result as string;
          const texts = content.split('\n').map(line => line.trim()).filter(line => line);
          onAnalyze(texts, file.name);
          resetInput();
        };
        reader.readAsText(file);
    }
  };

  return (
    <div className="space-y-3">
       <p className="text-sm text-gray-500 dark:text-brand-subtle">Upload a .txt, .csv, or .pdf file. Each line will be analyzed separately.</p>
       <label
         htmlFor="file-upload"
         className={`relative cursor-pointer bg-gray-100 dark:bg-brand-primary rounded-md font-medium text-red-600 dark:text-brand-secondary hover:text-gray-800 dark:hover:text-brand-text focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500 w-full p-4 border-2 border-dashed border-gray-300 dark:border-brand-primary flex items-center justify-center transition-colors duration-300 h-32 ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
       >
        <div className="text-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-8 w-8 text-gray-400 dark:text-brand-subtle" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <span className="mt-2 block text-sm font-semibold text-red-600 dark:text-brand-secondary">
              {fileName || "Click to upload a file"}
            </span>
          </div>
         <input
           id="file-upload"
           name="file-upload"
           type="file"
           className="sr-only"
           accept=".txt,.csv,.pdf"
           onChange={handleFileChange}
           disabled={disabled}
           ref={fileInputRef}
         />
       </label>
     </div>
  );
};