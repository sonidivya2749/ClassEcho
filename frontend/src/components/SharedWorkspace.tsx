import React from 'react';
import { useLectureContext } from '../context/LectureContext';
import { TranscriptView } from './TranscriptView';
import { NotesDisplay } from './NotesDisplay';
import { AIChatView } from './AIChatView';
import { ArrowLeft, Radio, FileVideo } from 'lucide-react';
import { Type3DReveal } from './motion/Type3DReveal';
import { TiltCard } from './motion/TiltCard';
import { TactileButton } from './motion/TactileButton';

function youtubeId(link: string): string {
  try {
    const url = new URL(link);
    if (url.hostname === 'youtu.be') return url.pathname.slice(1);
    return url.searchParams.get('v') || url.pathname.match(/^\/(?:shorts|live|embed)\/([^/]+)/)?.[1] || '';
  } catch {
    return '';
  }
}

export const SharedWorkspace: React.FC = () => {
  const { activeWorkspaceLecture, setCurrentPage } = useLectureContext();

  if (!activeWorkspaceLecture) {
    return (
      <div className="py-20 text-center space-y-4 max-w-md mx-auto bg-[#EBECE0] p-8 border-4 border-[#131313] shadow-[6px_6px_0px_0px_#131313] font-sans rounded-3xl">
        <h2 className="font-display-condensed text-2xl text-[#131313]">No Lecture Selected</h2>
        <p className="text-xs text-[#5C5A50] font-medium">Please generate a lecture using User Upload or select a broadcast from the Library.</p>
        <TactileButton
          onClick={() => setCurrentPage('user')}
          className="px-6 py-3 bg-[#131313] text-[#EBECE0] text-xs font-bold hover:bg-[#F5350A] transition-colors cursor-pointer border-2 border-[#131313] shadow-[4px_4px_0px_0px_#131313] rounded-2xl"
        >
          Go to User Upload
        </TactileButton>
      </div>
    );
  }

  const lectureTitle = activeWorkspaceLecture.lecture_title || activeWorkspaceLecture.lecture_id || activeWorkspaceLecture.video_id || 'WORKSPACE';

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-sans">

      {/* Workspace Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#EBECE0] p-4 sm:p-5 border-4 border-[#131313] shadow-[6px_6px_0px_0px_#131313] rounded-3xl">
        <div className="flex items-center gap-3">
          <TactileButton
            onClick={() => setCurrentPage(activeWorkspaceLecture.isAdminUploaded ? 'library' : 'user')}
            className="p-2.5 bg-[#131313] text-[#EBECE0] hover:bg-[#F5350A] border-2 border-[#131313] text-xs flex items-center gap-1.5 cursor-pointer font-sans font-bold transition-colors shadow-[2px_2px_0px_0px_#131313] rounded-2xl"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </TactileButton>

          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 text-[10px] uppercase font-sans font-extrabold bg-[#131313] text-[#F8A114] border border-[#131313] rounded-xl">
                Shared Workspace
              </span>
              {activeWorkspaceLecture.isAdminUploaded && (
                <span className="px-2.5 py-0.5 text-[10px] font-sans font-bold bg-[#131313] text-[#F5350A] border border-[#131313] flex items-center gap-1 rounded-xl">
                  <Radio className="w-2.5 h-2.5 text-[#F5350A]" /> 24h Broadcast
                </span>
              )}
            </div>

            {/* SIGNATURE ELEMENT: 3D Character-Level RotateX Flip Headline */}
            <div className="mt-1.5 bg-[#131313] px-3.5 py-1.5 border-2 border-[#131313] inline-block shadow-[3px_3px_0px_0px_#131313] rounded-2xl overflow-hidden">
              <Type3DReveal
                text={`LECTURE: ${lectureTitle.toUpperCase()}`}
                className="font-display-condensed text-xl sm:text-2xl tracking-tight uppercase"
                wordColors={['#F5350A', '#F8A114', '#7D33D4']}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 3-Column Shared Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[650px]">

        {/* COLUMN 1: Video Player & Transcript (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          <TiltCard enable3DTilt={true}>
            <div className="bg-[#EBECE0] border-4 border-[#131313] p-2 relative shadow-[4px_4px_0px_0px_#131313] rounded-3xl overflow-hidden">
              <div className="relative aspect-video overflow-hidden bg-[#131313] flex items-center justify-center border-2 border-[#131313] rounded-2xl p-4 text-center">
                {activeWorkspaceLecture.youtubeUrl ? (
                  <iframe
                    src={`https://www.youtube.com/embed/${youtubeId(activeWorkspaceLecture.youtubeUrl)}`}
                    title="Lecture Video"
                    className="w-full h-full border-0"
                    allowFullScreen
                  />
                ) : activeWorkspaceLecture.videoUrl ? (
                  <video
                    controls
                    src={activeWorkspaceLecture.videoUrl}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="space-y-1.5 text-center text-[#EBECE0]">
                    <FileVideo className="w-8 h-8 text-[#F8A114] mx-auto opacity-80" />
                    <div className="text-xs font-sans font-bold">Video Media Streamed &amp; Processed</div>
                    <div className="text-[11px] text-[#EBECE0]/70 font-sans font-medium">Video file not retained on server after transcription</div>
                  </div>
                )}
              </div>
            </div>
          </TiltCard>

          <TranscriptView transcript={activeWorkspaceLecture.transcript} />
        </div>

        {/* COLUMN 2: Notes & Flowchart Generator (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <NotesDisplay lecture={activeWorkspaceLecture} />
        </div>

        {/* COLUMN 3: AI Chat Assistant (3 Cols) */}
        <div className="lg:col-span-3 space-y-6">
          <AIChatView lecture={activeWorkspaceLecture} />
        </div>

      </div>

    </div>
  );
};
