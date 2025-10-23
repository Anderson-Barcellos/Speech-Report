
import React, { useEffect, useRef } from 'react';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { MicrophoneIcon, StopIcon, SaveIcon } from './Icons';

interface DictationPanelProps {
  onSaveNote: (text: string) => void;
}

const DictationPanel: React.FC<DictationPanelProps> = ({ onSaveNote }) => {
  const {
    isListening,
    transcript,
    setTranscript,
    startListening,
    stopListening,
    hasRecognitionSupport,
    error,
  } = useSpeechRecognition();
  
  const autoSaveTimeout = useRef<number | null>(null);

  useEffect(() => {
    if (autoSaveTimeout.current) {
      clearTimeout(autoSaveTimeout.current);
    }
    if (transcript.trim()) {
       autoSaveTimeout.current = window.setTimeout(() => {
         onSaveNote(transcript);
         setTranscript('');
       }, 5000);
    }

    return () => {
      if (autoSaveTimeout.current) {
        clearTimeout(autoSaveTimeout.current);
      }
    };
  }, [transcript, onSaveNote, setTranscript]);

  const handleSave = () => {
    onSaveNote(transcript);
    setTranscript('');
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow-md flex flex-col h-full">
      <h2 className="text-lg font-bold text-[#2C5F8D] mb-3">Dictation</h2>
      {!hasRecognitionSupport && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4" role="alert">
          <p className="font-bold">Not Supported</p>
          <p>Speech recognition is not available in your browser.</p>
        </div>
      )}
      <div className="flex-grow flex flex-col">
        <textarea
          className="w-full flex-grow p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#2C5F8D] focus:border-transparent transition"
          placeholder="Start speaking or type here..."
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
        />
        {error && <p className="text-sm text-red-500 mt-1">{error}</p>}
      </div>
      <div className="mt-4 flex items-center justify-between gap-4">
        <button
          onClick={isListening ? stopListening : startListening}
          disabled={!hasRecognitionSupport}
          className={`w-16 h-16 rounded-full flex items-center justify-center text-white transition-all duration-300 shadow-lg focus:outline-none focus:ring-4 focus:ring-offset-2 disabled:opacity-50
            ${isListening ? 'bg-red-500 hover:bg-red-600 focus:ring-red-400' : 'bg-[#2C5F8D] hover:bg-[#244f78] focus:ring-blue-400'}`}
        >
          {isListening ? (
            <>
              <StopIcon className="w-8 h-8" />
              <div className="absolute w-16 h-16 rounded-full bg-red-500 animate-ping opacity-75"></div>
            </>
          ) : (
            <MicrophoneIcon className="w-8 h-8" />
          )}
        </button>
        <button
          onClick={handleSave}
          disabled={!transcript.trim()}
          className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md flex items-center gap-2 transition disabled:bg-gray-400 min-w-[120px] justify-center h-12"
        >
          <SaveIcon className="w-5 h-5" />
          Save Note
        </button>
      </div>
    </div>
  );
};

export default DictationPanel;
