
import React, { useState } from 'react';
import { testApiKey } from '../services/geminiService';
import { CheckIcon, XIcon, SparklesIcon, CogIcon } from './Icons';

interface ReportGeneratorProps {
  apiKey: string;
  setApiKey: (key: string) => void;
  systemPrompt: string;
  setSystemPrompt: (prompt: string) => void;
  onGenerate: () => void;
  isGenerating: boolean;
  disabled: boolean;
}

type ApiStatus = 'idle' | 'testing' | 'success' | 'error';

const ReportGenerator: React.FC<ReportGeneratorProps> = ({ apiKey, setApiKey, systemPrompt, setSystemPrompt, onGenerate, isGenerating, disabled }) => {
  const [apiStatus, setApiStatus] = useState<ApiStatus>('idle');

  const handleTestConnection = async () => {
    setApiStatus('testing');
    const isValid = await testApiKey(apiKey);
    setApiStatus(isValid ? 'success' : 'error');
    setTimeout(() => setApiStatus('idle'), 3000);
  };
  
  return (
    <div className="bg-white p-4 rounded-lg shadow-md flex flex-col gap-4">
       <h2 className="text-lg font-bold text-[#2C5F8D] mb-1 flex items-center gap-2"><CogIcon className="w-5 h-5" /> AI Settings</h2>
        
        <div>
            <label htmlFor="api-key" className="block text-sm font-medium text-gray-700">Gemini API Key</label>
            <div className="mt-1 flex rounded-md shadow-sm">
                <input
                    type="password"
                    id="api-key"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    className="flex-1 min-w-0 block w-full px-3 py-2 rounded-none rounded-l-md focus:ring-[#2C5F8D] focus:border-[#2C5F8D] sm:text-sm border-gray-300"
                />
                <button onClick={handleTestConnection} className="inline-flex items-center px-3 rounded-r-md border border-l-0 border-gray-300 bg-gray-50 text-gray-500 text-sm">
                    {apiStatus === 'idle' && 'Test'}
                    {apiStatus === 'testing' && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900"></div>}
                    {apiStatus === 'success' && <CheckIcon className="w-5 h-5 text-green-500" />}
                    {apiStatus === 'error' && <XIcon className="w-5 h-5 text-red-500" />}
                </button>
            </div>
        </div>

        <div>
            <label htmlFor="system-prompt" className="block text-sm font-medium text-gray-700">System Prompt</label>
            <textarea
                id="system-prompt"
                rows={6}
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                className="mt-1 shadow-sm focus:ring-[#2C5F8D] focus:border-[#2C5F8D] block w-full sm:text-sm border border-gray-300 rounded-md"
            ></textarea>
        </div>
        
        <button
          onClick={onGenerate}
          disabled={isGenerating || disabled || !apiKey}
          className="w-full bg-[#2C5F8D] hover:bg-[#244f78] text-white font-bold py-3 px-4 rounded-md flex items-center justify-center gap-2 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {isGenerating ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              Generating...
            </>
          ) : (
            <>
              <SparklesIcon className="w-5 h-5" />
              Generate Report
            </>
          )}
        </button>
    </div>
  );
};

export default ReportGenerator;
