
import React, { useState, useMemo, useCallback } from 'react';
import type { Note } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import { DEFAULT_SYSTEM_PROMPT } from './constants';
import DictationPanel from './components/DictationPanel';
import NotesList from './components/NotesList';
import ReportGenerator from './components/ReportGenerator';
import A4ReportDisplay from './components/A4ReportDisplay';
import { generateReportStream } from './services/geminiService';
import { NavIcon } from './components/Icons';

type View = 'dictation' | 'notes' | 'report';

function App() {
  const [notes, setNotes] = useLocalStorage<Note[]>('medical-notes', []);
  const [apiKey, setApiKey] = useLocalStorage<string>('gemini-api-key', '');
  const [systemPrompt, setSystemPrompt] = useLocalStorage<string>(
    'system-prompt',
    DEFAULT_SYSTEM_PROMPT
  );
  const [selectedNoteIds, setSelectedNoteIds] = useState<Set<string>>(new Set());
  const [generatedReport, setGeneratedReport] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<View>('dictation');

  const sortedNotes = useMemo(() => {
    return [...notes].sort((a, b) => b.timestamp - a.timestamp);
  }, [notes]);

  const handleSaveNote = useCallback((text: string) => {
    if (text.trim().length === 0) return;
    const newNote: Note = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      text,
    };
    setNotes(prevNotes => [newNote, ...prevNotes]);
  }, [setNotes]);

  const handleDeleteNote = useCallback((id: string) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      setNotes(prevNotes => prevNotes.filter(note => note.id !== id));
      setSelectedNoteIds(prevIds => {
        const newIds = new Set(prevIds);
        newIds.delete(id);
        return newIds;
      });
    }
  }, [setNotes]);

  const handleToggleNoteSelection = useCallback((id: string) => {
    setSelectedNoteIds(prevIds => {
      const newIds = new Set(prevIds);
      if (newIds.has(id)) {
        newIds.delete(id);
      } else {
        newIds.add(id);
      }
      return newIds;
    });
  }, []);

  const handleGenerateReport = async () => {
    if (!apiKey) {
      setError('API Key is not set.');
      return;
    }
    if (selectedNoteIds.size === 0) {
      setError('Please select at least one note to generate a report.');
      return;
    }

    setIsGenerating(true);
    setError(null);
    setGeneratedReport('');

    const selectedNotesContent = sortedNotes
      .filter(note => selectedNoteIds.has(note.id))
      .map(note => note.text)
      .join('\n\n---\n\n');
    
    const fullPrompt = `${systemPrompt}\n${selectedNotesContent}`;

    try {
      const stream = generateReportStream(apiKey, fullPrompt);
      for await (const chunk of stream) {
        setGeneratedReport(prev => prev + chunk);
      }
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsGenerating(false);
    }
  };

  const renderView = (view: View) => {
    switch(view) {
      case 'dictation':
        return <DictationPanel onSaveNote={handleSaveNote} />;
      case 'notes':
        return <NotesList
          notes={sortedNotes}
          onDelete={handleDeleteNote}
          selectedNoteIds={selectedNoteIds}
          onToggleSelection={handleToggleNoteSelection}
          setNotes={setNotes}
        />;
      case 'report':
        return (
           <div className="h-full flex flex-col gap-4 overflow-y-auto">
            <ReportGenerator
                apiKey={apiKey}
                setApiKey={setApiKey}
                systemPrompt={systemPrompt}
                setSystemPrompt={setSystemPrompt}
                onGenerate={handleGenerateReport}
                isGenerating={isGenerating}
                disabled={selectedNoteIds.size === 0}
              />
              <A4ReportDisplay
                report={generatedReport}
                setReport={setGeneratedReport}
              />
              {error && <div className="text-red-500 text-sm p-2 bg-red-100 rounded">{error}</div>}
           </div>
        );
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-gray-800 flex flex-col">
      <header className="bg-[#2C5F8D] text-white p-4 shadow-md no-print">
        <h1 className="text-2xl font-bold">Medical Voice Reporter - Ultrasound Edition</h1>
      </header>

      <main className="flex-grow p-2 md:p-4 lg:p-6 overflow-hidden">
        {/* Desktop Layout */}
        <div className="hidden lg:grid grid-cols-[minmax(0,_1fr)_minmax(0,_1.5fr)_minmax(0,_1.2fr)] gap-6 h-[calc(100vh-100px)]">
          <div className="flex flex-col gap-4">
             <DictationPanel onSaveNote={handleSaveNote} />
             <ReportGenerator
                apiKey={apiKey}
                setApiKey={setApiKey}
                systemPrompt={systemPrompt}
                setSystemPrompt={setSystemPrompt}
                onGenerate={handleGenerateReport}
                isGenerating={isGenerating}
                disabled={selectedNoteIds.size === 0}
              />
          </div>
          <NotesList
            notes={sortedNotes}
            onDelete={handleDeleteNote}
            selectedNoteIds={selectedNoteIds}
            onToggleSelection={handleToggleNoteSelection}
            setNotes={setNotes}
          />
          <div className="h-full flex flex-col gap-2 overflow-y-auto">
             {error && <div className="text-red-500 text-sm p-2 bg-red-100 rounded">{error}</div>}
             <A4ReportDisplay
                report={generatedReport}
                setReport={setGeneratedReport}
              />
          </div>
        </div>

        {/* Tablet Layout */}
         <div className="hidden md:grid lg:hidden grid-cols-[minmax(0,_1fr)_minmax(0,_1.2fr)] gap-4 h-[calc(100vh-100px)]">
            <div className="flex flex-col gap-4 overflow-y-auto">
                <DictationPanel onSaveNote={handleSaveNote} />
                <NotesList
                    notes={sortedNotes}
                    onDelete={handleDeleteNote}
                    selectedNoteIds={selectedNoteIds}
                    onToggleSelection={handleToggleNoteSelection}
                    setNotes={setNotes}
                />
            </div>
            <div className="flex flex-col gap-2 overflow-y-auto">
                <ReportGenerator
                    apiKey={apiKey}
                    setApiKey={setApiKey}
                    systemPrompt={systemPrompt}
                    setSystemPrompt={setSystemPrompt}
                    onGenerate={handleGenerateReport}
                    isGenerating={isGenerating}
                    disabled={selectedNoteIds.size === 0}
                />
                {error && <div className="text-red-500 text-sm p-2 bg-red-100 rounded">{error}</div>}
                <A4ReportDisplay
                    report={generatedReport}
                    setReport={setGeneratedReport}
                />
            </div>
        </div>

        {/* Mobile Layout */}
        <div className="md:hidden flex flex-col h-[calc(100vh-140px)]">
          <div className="flex-grow overflow-y-auto p-1">
             {renderView(activeView)}
          </div>
          <nav className="grid grid-cols-3 gap-1 p-2 bg-white/80 backdrop-blur-sm border-t border-gray-200 mt-2 rounded-lg shadow-inner">
            <NavButton view="dictation" activeView={activeView} setActiveView={setActiveView} label="Dictate" />
            <NavButton view="notes" activeView={activeView} setActiveView={setActiveView} label="Notes" />
            <NavButton view="report" activeView={activeView} setActiveView={setActiveView} label="Report" />
          </nav>
        </div>

      </main>
    </div>
  );
}

interface NavButtonProps {
    view: View;
    activeView: View;
    setActiveView: (view: View) => void;
    label: string;
}

const NavButton: React.FC<NavButtonProps> = ({ view, activeView, setActiveView, label }) => (
    <button
        onClick={() => setActiveView(view)}
        className={`flex flex-col items-center justify-center p-2 rounded-md text-sm font-medium transition-colors ${
        activeView === view ? 'bg-[#2C5F8D] text-white' : 'text-gray-600 hover:bg-gray-200'
        }`}
    >
        <NavIcon view={view} />
        {label}
    </button>
);


export default App;
