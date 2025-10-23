
import React from 'react';
import type { Note } from '../types';
import NoteItem from './NoteItem';
import { ExportIcon } from './Icons';

interface NotesListProps {
  notes: Note[];
  onDelete: (id: string) => void;
  selectedNoteIds: Set<string>;
  onToggleSelection: (id: string) => void;
  setNotes: React.Dispatch<React.SetStateAction<Note[]>>;
}

const NotesList: React.FC<NotesListProps> = ({ notes, onDelete, selectedNoteIds, onToggleSelection, setNotes }) => {

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(notes, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `ultrasound_notes_${new Date().toISOString()}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow-md flex flex-col h-full">
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-lg font-bold text-[#2C5F8D]">Notes</h2>
        <button 
          onClick={handleExport}
          disabled={notes.length === 0}
          className="bg-[#2C5F8D] hover:bg-[#244f78] text-white text-sm font-bold py-2 px-3 rounded-md flex items-center gap-2 transition disabled:bg-gray-400"
        >
          <ExportIcon className="w-4 h-4" />
          Export All
        </button>
      </div>
      <div className="flex-grow overflow-y-auto pr-2">
        {notes.length > 0 ? (
          <div className="space-y-3">
            {notes.map(note => (
              <NoteItem
                key={note.id}
                note={note}
                onDelete={onDelete}
                isSelected={selectedNoteIds.has(note.id)}
                onToggleSelection={onToggleSelection}
              />
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            <p>No notes yet. Start dictating to create one.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotesList;
