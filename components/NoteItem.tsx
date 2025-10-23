
import React, { useState } from 'react';
import type { Note } from '../types';
import { TrashIcon, ChevronDownIcon } from './Icons';

interface NoteItemProps {
  note: Note;
  onDelete: (id: string) => void;
  isSelected: boolean;
  onToggleSelection: (id: string) => void;
}

const NoteItem: React.FC<NoteItemProps> = ({ note, onDelete, isSelected, onToggleSelection }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(note.timestamp);

  return (
    <div className={`border rounded-lg transition-all duration-300 ${isSelected ? 'border-[#2C5F8D] ring-2 ring-[#2C5F8D]' : 'border-gray-200'}`}>
      <div className="p-3 bg-gray-50 rounded-t-lg flex items-center justify-between">
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => onToggleSelection(note.id)}
            className="h-5 w-5 rounded border-gray-300 text-[#2C5F8D] focus:ring-[#2C5F8D] cursor-pointer"
          />
          <div>
            <span className="font-semibold text-gray-800">{formattedDate}</span>
            <span className="text-sm text-gray-500 ml-2">({note.text.length} chars)</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
           <button onClick={() => setIsExpanded(!isExpanded)} className="p-1 text-gray-500 hover:text-gray-800 transition">
              <ChevronDownIcon className={`w-5 h-5 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
          </button>
          <button onClick={() => onDelete(note.id)} className="p-1 text-red-500 hover:text-red-700 transition">
            <TrashIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
      <div className={`px-4 py-2 text-gray-700 transition-all duration-300 ease-in-out overflow-hidden ${isExpanded ? 'max-h-96 opacity-100' : 'max-h-12 opacity-70'}`}>
        <p className="whitespace-pre-wrap break-words">
            {isExpanded ? note.text : `${note.text.substring(0, 100)}${note.text.length > 100 ? '...' : ''}`}
        </p>
      </div>
    </div>
  );
};

export default NoteItem;
