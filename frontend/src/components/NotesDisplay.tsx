import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { LectureData } from '../types';
import { API_BASE_URL } from '../services/api';
import { FlowchartView } from './FlowchartView';
import {
  Layers,
  FileText,
  BookOpen,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  Network,
  Download
} from 'lucide-react';
import { motion } from 'framer-motion';

interface NotesDisplayProps {
  lecture: LectureData;
}

const toPoints = (raw: string) =>
  (raw || '')
    .split('\n')
    .map((l) => l.replace(/^\s*(?:[-*\u2022]|\d+\.)\s+/, '').trim())
    .filter(Boolean);

export const NotesDisplay: React.FC<NotesDisplayProps> = ({ lecture }) => {
  const [activeTab, setActiveTab] = useState<
    'summary' | 'flashcards' | 'detailed' | 'flowchart'
  >('summary');

  const [fcIndex, setFcIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const notes = lecture.notes || {
    flashcard: '',
    normal: '',
    detailed: ''
  };

  const points = toPoints(notes.flashcard);

  const questions = (notes.important_questions || []).filter(
    (q) => q.question && q.answer
  );

  const flashcards = questions.length
    ? questions
    : points.map((p, i) => ({
        question: `Key point ${i + 1}`,
        answer: p
      }));

  const currentFc = flashcards[fcIndex];

  const pdfUrl = lecture.pdf_download
    ? lecture.pdf_download.startsWith('http')
      ? lecture.pdf_download
      : `${API_BASE_URL}${
          lecture.pdf_download.startsWith('/') ? '' : '/'
        }${lecture.pdf_download}`
    : null;

  const tabs: {
    id: typeof activeTab;
    label: string;
    icon: React.ReactNode;
    count?: number;
  }[] = [
    {
      id: 'summary',
      label: 'Summary',
      icon: <FileText className="w-3.5 h-3.5" />
    },
    {
      id: 'flashcards',
      label: 'Flashcards',
      icon: <Layers className="w-3.5 h-3.5" />,
      count: flashcards.length
    },
    {
      id: 'detailed',
      label: 'Detailed Notes',
      icon: <BookOpen className="w-3.5 h-3.5" />
    },
    {
      id: 'flowchart',
      label: 'Flowchart Map',
      icon: <Network className="w-3.5 h-3.5" />
    }
  ];

  return (
    <div className="bg-[#EBECE0] border-4 border-[#131313] p-5 space-y-6 font-sans shadow-[6px_6px_0px_0px_#131313] rounded-3xl">

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">

        <div className="flex items-center gap-1.5 bg-[#EBECE0] p-1 border-2 border-[#131313] overflow-x-auto rounded-2xl flex-1">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-bold whitespace-nowrap transition-colors cursor-pointer rounded-xl ${
                  isActive
                    ? 'text-[#EBECE0] bg-[#131313]'
                    : 'text-[#131313] hover:bg-[#131313]/10'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>

                {tab.count !== undefined && (
                  <span className="px-1.5 py-0.2 bg-[#F5350A] text-[#EBECE0] text-[10px] font-bold rounded-md">
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {pdfUrl && (
          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 px-4 py-2 bg-[#2F6F63] text-[#EBECE0] border-2 border-[#131313] font-bold text-xs hover:bg-[#387e71] transition-colors shadow-[2px_2px_0px_0px_#131313] rounded-xl flex-shrink-0"
          >
            <Download className="w-4 h-4 text-[#EBECE0]" />
            <span>Download PDF</span>
          </a>
        )}
      </div>

      {/* SUMMARY TAB */}
      {activeTab === 'summary' && (
        <div className="bg-[#EBECE0] border-2 border-[#131313] p-5 shadow-[4px_4px_0px_0px_#131313] rounded-2xl text-xs text-[#131313] leading-relaxed font-medium prose prose-sm max-w-none">
          {notes.normal ? (
            <>
              <ReactMarkdown>{notes.normal}</ReactMarkdown>

              {points.length > 0 && (
                <>
                  <h3>Key Points</h3>
                  <ul>
                    {points.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </>
              )}
            </>
          ) : (
            <p className="text-[#5C5A50]">
              No summary notes generated.
            </p>
          )}
        </div>
      )}

      {/* FLASHCARDS TAB */}
      {activeTab === 'flashcards' && (
        flashcards.length === 0 ? (
          <div className="p-6 text-center text-[#5C5A50] bg-[#EBECE0] border-2 border-[#131313] text-xs font-sans font-medium rounded-2xl">
            No flashcards available for this lecture.
          </div>
        ) : (
          <div className="space-y-5 max-w-lg mx-auto">

            <div className="flex items-center justify-between text-xs text-[#131313] font-sans font-bold">
              <span className="text-[#F5350A]">
                Flashcard {fcIndex + 1} of {flashcards.length}
              </span>
              <span className="text-[#5C5A50]">
                Click card to flip
              </span>
            </div>

            <div
              onClick={() => setIsFlipped(!isFlipped)}
              className="perspective-1000 w-full min-h-[220px] cursor-pointer"
            >
              <motion.div
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{
                  type: 'spring',
                  stiffness: 300,
                  damping: 20
                }}
                style={{
                  transformStyle: 'preserve-3d',
                  WebkitTransformStyle: 'preserve-3d'
                }}
                className="relative w-full h-full min-h-[220px] shadow-[6px_6px_0px_0px_#131313] rounded-2xl"
              >

                {/* Front: Question */}
                <div
                  style={{
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden'
                  }}
                  className="absolute inset-0 w-full h-full p-6 bg-[#EBECE0] border-4 border-[#131313] flex flex-col justify-between rounded-2xl"
                >
                  <span className="text-[10px] font-sans uppercase font-bold text-[#F5350A] tracking-wider flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#F5350A]" />
                    Question Prompt
                  </span>

                  <h4 className="text-base font-bold text-[#131313] text-center leading-relaxed px-2">
                    {currentFc?.question || 'Question'}
                  </h4>

                  <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#5C5A50] font-bold">
                    <RotateCw className="w-3.5 h-3.5 text-[#F5350A]" />
                    Click to reveal answer
                  </div>
                </div>

                {/* Back: Answer */}
                <div
                  style={{
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)'
                  }}
                  className="absolute inset-0 w-full h-full p-6 bg-[#131313] text-[#EBECE0] border-4 border-[#131313] flex flex-col justify-between rounded-2xl"
                >
                  <span className="text-[10px] font-sans uppercase font-bold text-[#F8A114] tracking-wider flex items-center gap-1">
                    Verified Concept Answer
                  </span>

                  <p className="text-xs sm:text-sm text-[#EBECE0] leading-relaxed text-center whitespace-pre-line px-2 font-medium">
                    {currentFc?.answer || 'Answer'}
                  </p>

                  <div className="flex items-center justify-center gap-1 text-[11px] text-[#F8A114] font-bold">
                    Key Answer Reference
                  </div>
                </div>

              </motion.div>
            </div>

            {/* Navigation Controls */}
            <div className="flex items-center justify-between gap-3 font-sans">

              <button
                onClick={() => {
                  setIsFlipped(false);
                  setFcIndex(
                    (prev) =>
                      (prev - 1 + flashcards.length) % flashcards.length
                  );
                }}
                className="flex items-center gap-1 px-4 py-2 bg-[#EBECE0] border-2 border-[#131313] text-xs text-[#131313] font-bold hover:bg-[#131313] hover:text-[#EBECE0] cursor-pointer transition-colors shadow-[2px_2px_0px_0px_#131313] rounded-xl"
              >
                <ChevronLeft className="w-4 h-4" />
                Prev
              </button>

              <button
                onClick={() => setIsFlipped(!isFlipped)}
                className="px-5 py-2 bg-[#131313] text-xs font-bold text-[#EBECE0] hover:bg-[#F5350A] cursor-pointer transition-colors border-2 border-[#131313] shadow-[2px_2px_0px_0px_#131313] rounded-xl"
              >
                Flip Card
              </button>

              <button
                onClick={() => {
                  setIsFlipped(false);
                  setFcIndex(
                    (prev) => (prev + 1) % flashcards.length
                  );
                }}
                className="flex items-center gap-1 px-4 py-2 bg-[#EBECE0] border-2 border-[#131313] text-xs text-[#131313] font-bold hover:bg-[#131313] hover:text-[#EBECE0] cursor-pointer transition-colors shadow-[2px_2px_0px_0px_#131313] rounded-xl"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>

            </div>
          </div>
        )
      )}

      {/* DETAILED NOTES TAB */}
      {activeTab === 'detailed' && (
        <div className="bg-[#EBECE0] border-2 border-[#131313] p-5 shadow-[4px_4px_0px_0px_#131313] rounded-2xl text-xs text-[#131313] leading-relaxed font-medium prose prose-sm max-w-none">
          {notes.detailed ? (
            <ReactMarkdown>{notes.detailed}</ReactMarkdown>
          ) : (
            <p className="text-[#5C5A50]">
              No detailed notes generated.
            </p>
          )}
        </div>
      )}

      {/* FLOWCHART TAB */}
      {activeTab === 'flowchart' && (
        <FlowchartView lecture={lecture} />
      )}

    </div>
  );
};