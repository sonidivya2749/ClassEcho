import React, { useState } from 'react';
import { MessageSquare, Search } from 'lucide-react';

interface TranscriptViewProps {
  transcript: string;
}

export const TranscriptView: React.FC<TranscriptViewProps> = ({ transcript }) => {
  const [filterQuery, setFilterQuery] = useState('');

  if (!transcript) {
    return (
      <div className="bg-[#EBECE0] border-4 border-[#131313] p-4 font-sans shadow-[6px_6px_0px_0px_#131313] rounded-3xl">
        <p className="text-xs text-[#5C5A50] font-medium text-center">No transcript available.</p>
      </div>
    );
  }

  // Highlight matches inline
  const renderHighlightedTranscript = () => {
    const query = filterQuery.trim();
    if (!query) {
      return <p className="text-xs leading-relaxed font-sans font-medium text-[#131313] whitespace-pre-wrap">{transcript}</p>;
    }

    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    const parts = transcript.split(regex);
    const matchesCount = (transcript.match(regex) || []).length;

    return (
      <div className="space-y-2">
        {matchesCount === 0 && (
          <p className="text-xs text-[#F5350A] font-bold font-sans">
            No matches found for "{query}"
          </p>
        )}
        <p className="text-xs leading-relaxed font-sans font-medium text-[#131313] whitespace-pre-wrap">
          {parts.map((part, index) =>
            regex.test(part) ? (
              <mark key={index} className="bg-[#F8A114] text-[#131313] px-1 font-bold rounded-sm">
                {part}
              </mark>
            ) : (
              part
            )
          )}
        </p>
      </div>
    );
  };

  return (
    <div className="bg-[#EBECE0] border-4 border-[#131313] p-4 space-y-4 font-sans shadow-[6px_6px_0px_0px_#131313] rounded-3xl">
      
      {/* Header & Filter */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b-2 border-[#131313] pb-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-[#F5350A]" />
          <h3 className="text-xs font-bold text-[#131313] uppercase tracking-wider font-sans">
            Whisper Transcript
          </h3>
        </div>

        <div className="relative w-full sm:w-40">
          <Search className="w-3 h-3 text-[#5C5A50] absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search transcript..."
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            className="w-full bg-[#EBECE0] border-2 border-[#131313] pl-7 pr-2 py-1 text-[11px] text-[#131313] placeholder-[#5C5A50]/60 focus:outline-none font-sans font-medium"
          />
        </div>
      </div>

      {/* Transcript Text Body inside existing card container */}
      <div className="p-3 bg-[#EBECE0] border-2 border-[#131313] shadow-[2px_2px_0px_0px_#131313] max-h-[310px] overflow-y-auto pr-1 rounded-xl">
        {renderHighlightedTranscript()}
      </div>

    </div>
  );
};
