
import React, { useRef } from 'react';
import { CopyIcon, PrintIcon } from './Icons';

interface A4ReportDisplayProps {
  report: string;
  setReport: (report: string) => void;
}

const A4ReportDisplay: React.FC<A4ReportDisplayProps> = ({ report, setReport }) => {
  const reportRef = useRef<HTMLDivElement>(null);

  const handleCopy = () => {
    if (reportRef.current) {
      navigator.clipboard.writeText(reportRef.current.innerText);
      alert('Report copied to clipboard!');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
    setReport(e.currentTarget.innerText);
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow-md flex flex-col h-full flex-grow">
        <div className="flex justify-between items-center mb-3 no-print">
            <h2 className="text-lg font-bold text-[#2C5F8D]">Generated Report</h2>
            <div className="flex items-center gap-2">
                 <button 
                  onClick={handleCopy}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm font-bold py-2 px-3 rounded-md flex items-center gap-2 transition"
                >
                  <CopyIcon className="w-4 h-4" /> Copy
                </button>
                 <button
                  onClick={handlePrint}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm font-bold py-2 px-3 rounded-md flex items-center gap-2 transition"
                >
                  <PrintIcon className="w-4 h-4" /> Print
                </button>
            </div>
        </div>
        <div className="flex-grow bg-gray-200 p-4 overflow-y-auto rounded-md">
            <div 
                id="print-area"
                ref={reportRef}
                contentEditable
                onInput={handleInput}
                className="w-full max-w-[794px] min-h-[1123px] mx-auto bg-white shadow-lg p-[2.5cm] font-serif text-black text-[11pt] leading-relaxed prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: report.replace(/\n/g, '<br />') }}
            >
            </div>
        </div>
    </div>
  );
};

export default A4ReportDisplay;
