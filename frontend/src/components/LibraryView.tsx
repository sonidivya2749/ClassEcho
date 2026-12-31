import React, { useState } from 'react';
import { useLectureContext } from '../context/LectureContext';
import { fetchLectureNotes, API_BASE_URL } from '../services/api';
import { LibraryLecture, LectureData } from '../types';
import { Library, Radio, Clock, ArrowRight, Zap, Loader2, AlertCircle } from 'lucide-react';
import { ClipRevealText } from './motion/ClipRevealText';
import { TiltCard } from './motion/TiltCard';
import { HorizontalScrollSection } from './motion/HorizontalScrollSection';

const accentRotation = [
  { border: '#F5350A', text: '#F5350A', bg: '#F5350A' },
  { border: '#F8A114', text: '#F8A114', bg: '#F8A114' },
  { border: '#7D33D4', text: '#7D33D4', bg: '#7D33D4' },
  { border: '#E091B0', text: '#E091B0', bg: '#E091B0' },
  { border: '#92A6AD', text: '#92A6AD', bg: '#92A6AD' },
];

export const LibraryView: React.FC = () => {
  const { libraryLectures, openWorkspace } = useLectureContext();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const handleOpenLecture = async (lecture: LibraryLecture) => {
    setLoadingId(lecture.id);
    setErrorMsg('');
    try {
      const notesRes = await fetchLectureNotes(lecture.id);
      const fullLecture: LectureData = {
        video_id: lecture.id,
        lecture_id: lecture.id,
        lecture_title: notesRes.lecture_title || lecture.title,
        transcript: notesRes.transcript,
        notes: notesRes.notes,
        pdf_download: notesRes.pdf_download,
        isAdminUploaded: true,
        videoUrl: `${API_BASE_URL}/lecture/${lecture.id}`,
        createdAtTimestamp: lecture.created_at ? new Date(lecture.created_at).getTime() : undefined,
        expiresAtTimestamp: lecture.expires_at ? new Date(lecture.expires_at).getTime() : undefined,
      };
      setLoadingId(null);
      openWorkspace(fullLecture);
    } catch (err: any) {
      setLoadingId(null);
      setErrorMsg(err?.message || `Failed to fetch notes for lecture ${lecture.id}`);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto py-4 font-sans relative overflow-hidden">
      
      {/* Header - Softened Section Curves (rounded-3xl) */}
      <div className="bg-[#EBECE0] border-4 border-[#131313] p-6 sm:p-8 space-y-3 text-center shadow-[6px_6px_0px_0px_#131313] rounded-3xl">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 border-2 border-[#131313] bg-[#131313] text-[#F8A114] text-xs font-bold uppercase tracking-wider rounded-2xl">
          <Radio className="w-3.5 h-3.5 text-[#F8A114]" /> Live 24-Hour Broadcast Archive
        </div>
        <h1 className="font-display-condensed text-3xl sm:text-4xl text-[#131313]">
          <ClipRevealText text="ADMIN BROADCAST LIBRARY" />
        </h1>
        <p className="text-xs sm:text-sm text-[#5C5A50] max-w-md mx-auto font-medium">
          Admin published lectures broadcast here for 24 hours. Select any active lecture card to launch into the Shared Workspace.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3.5 bg-[#F5350A]/10 border-2 border-[#F5350A] text-[#F5350A] text-xs flex items-center gap-2 font-sans font-bold rounded-xl max-w-md mx-auto">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Broadcast Cards with Scroll-Driven Horizontal Card Track Travel */}
      {libraryLectures.length === 0 ? (
        <div className="py-16 text-center bg-[#EBECE0] border-4 border-[#131313] p-8 space-y-3 shadow-[6px_6px_0px_0px_#131313] rounded-3xl">
          <div className="w-14 h-14 border-2 border-[#131313] bg-[#131313] flex items-center justify-center mx-auto text-[#EBECE0] rounded-2xl">
            <Library className="w-7 h-7 text-[#F8A114]" />
          </div>
          <h3 className="text-base font-display-condensed text-[#131313]">No Active 24h Broadcasts Currently</h3>
          <p className="text-xs text-[#5C5A50] max-w-sm mx-auto font-sans font-medium">
            Admin published lectures will stream here automatically and stay active for 24 hours for all users.
          </p>
        </div>
      ) : (
        <HorizontalScrollSection
          title="ACTIVE BROADCAST LECTURES"
          subtitle="SCROLL DOWN TO TRAVEL CARDS HORIZONTALLY"
          badge="LIVE 24H ARCHIVE TRACK"
        >
          {libraryLectures.map((lecture, idx) => {
            const accent = accentRotation[idx % accentRotation.length];
            const isLoadingThis = loadingId === lecture.id;

            return (
              <div key={lecture.id} className="w-[320px] sm:w-[380px] flex-shrink-0">
                <TiltCard onClick={() => handleOpenLecture(lecture)}>
                  <div className="p-6 border-4 border-[#131313] bg-[#EBECE0] cursor-pointer space-y-4 shadow-[6px_6px_0px_0px_#131313] group relative overflow-hidden h-full rounded-2xl">
                    {/* One Ambient Accent Shape per card for visual variety */}
                    <div 
                      style={{ backgroundColor: accent.bg }}
                      className="absolute -top-6 -right-6 w-16 h-16 rounded-full opacity-30 pointer-events-none"
                    />

                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 text-[10px] font-sans font-bold uppercase tracking-wider bg-[#131313] text-[#EBECE0] flex items-center gap-1.5 border border-[#131313] rounded-lg">
                        <Radio className="w-2.5 h-2.5 text-[#F8A114]" /> Live Broadcast
                      </span>
                      <span className="text-[11px] text-[#131313] font-sans font-bold flex items-center gap-1 bg-[#131313]/10 px-2 py-0.5 border border-[#131313] rounded-lg">
                        <Clock className="w-3 h-3 text-[#F5350A]" /> 24h Window
                      </span>
                    </div>

                    <div className="space-y-1">
                      <span style={{ color: accent.text }} className="text-[10px] uppercase font-bold tracking-widest block font-sans">
                        ID: {lecture.id}
                      </span>
                      <h3 className="text-lg font-display-condensed text-[#131313] group-hover:text-[#F5350A] transition-colors">
                        {lecture.title || `Broadcast Lecture ${lecture.id}`}
                      </h3>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t-2 border-[#131313] text-xs font-sans">
                      <span className="text-[#5C5A50] font-medium flex items-center gap-1">
                        <Zap className="w-3.5 h-3.5 text-[#131313]" /> Full Notes Available
                      </span>
                      <div className="flex items-center gap-1 text-[#131313] font-bold group-hover:text-[#F5350A] uppercase tracking-wider">
                        {isLoadingThis ? (
                          <span className="flex items-center gap-1 text-[#F5350A]">
                            <Loader2 className="w-3.5 h-3.5 animate-spin" /> Loading...
                          </span>
                        ) : (
                          <>
                            <span>Open Workspace</span> <ArrowRight className="w-3.5 h-3.5" />
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </TiltCard>
              </div>
            );
          })}
        </HorizontalScrollSection>
      )}

    </div>
  );
};
