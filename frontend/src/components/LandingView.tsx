import React from 'react';
import { useLectureContext } from '../context/LectureContext';
import { Sparkles, ShieldCheck, Upload, ArrowRight, Radio, BookOpen } from 'lucide-react';
import { ClipRevealText } from './motion/ClipRevealText';
import { Type3DReveal } from './motion/Type3DReveal';
import { PopStarSplat } from './motion/PopStarSplat';
import { SvgCurveDraw } from './motion/SvgLineDraw';
import { TiltCard } from './motion/TiltCard';
import { TactileButton } from './motion/TactileButton';
import { ScrollParallaxElement, ScrollClipReveal } from './motion/ScrollParallaxSection';
import { BubbleField } from './motion/BubbleField';
import { BubbleTransitionDivider } from './motion/BubbleTransitionDivider';
import { ImageCarouselSection } from './motion/ImageCarouselSection';

export const LandingView: React.FC = () => {
  const { setCurrentPage } = useLectureContext();

  return (
    <div className="space-y-6 max-w-6xl mx-auto py-2 font-sans relative overflow-hidden">
      
      {/* Floating Background Bubble Field */}
      <BubbleField />

      {/* Ambient Parallax Drifting Background Shapes */}
      <div className="absolute inset-0 pointer-events-none -z-10 overflow-hidden">
        <ScrollParallaxElement speed={60} className="absolute -top-10 -left-10 flex items-center gap-3">
          <div className="w-3.5 h-3.5 rounded-full bg-[#F5350A]" />
          <div className="w-48 h-48 rounded-full border-4 border-[#F5350A]/20 bg-[#F5350A]/10" />
        </ScrollParallaxElement>

        <ScrollParallaxElement speed={-40} className="absolute top-1/3 -right-16 flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-[#7D33D4]" />
          <div className="w-56 h-56 rounded-full border-4 border-[#7D33D4]/20 bg-[#7D33D4]/10" />
        </ScrollParallaxElement>

        <ScrollParallaxElement speed={80} className="absolute bottom-10 left-1/4 flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-[#F8A114]" />
          <div className="w-36 h-36 border-4 border-[#F8A114]/20 bg-[#F8A114]/10 rounded-3xl rotate-12" />
        </ScrollParallaxElement>
      </div>

      {/* Hero Container - Softened Section Curves (rounded-3xl) */}
      <ScrollClipReveal className="text-center space-y-8 bg-[#EBECE0] p-8 sm:p-14 border-4 border-[#131313] relative shadow-[6px_6px_0px_0px_#131313] rounded-3xl">
        
        {/* Stamped Star Splat Landmark Silhouette behind Headline */}
        <PopStarSplat className="absolute -top-10 -right-6 w-28 h-28" color="#F8A114" />

        <div className="inline-flex items-center gap-2 px-4 py-1.5 border-2 border-[#131313] bg-[#131313] text-[#F8A114] text-xs font-sans font-bold uppercase tracking-wider rounded-2xl">
          <Sparkles className="w-3.5 h-3.5 text-[#F8A114]" />
          <span>ClassEcho Engine • Academic Knowledge Pipeline</span>
        </div>

        {/* Tactile Icon Symbol */}
        <div className="w-16 h-16 mx-auto border-4 border-[#131313] bg-[#131313] flex items-center justify-center text-[#EBECE0] shadow-[4px_4px_0px_0px_#131313] rounded-2xl">
          <BookOpen className="w-8 h-8 text-[#F5350A]" />
        </div>

        {/* Signature Move: 3D Character-Level RotateX Flip Headline inside Solid Black Bar Panel */}
        <div className="bg-[#131313] p-6 sm:p-10 border-4 border-[#131313] shadow-[6px_6px_0px_0px_#131313] rounded-3xl relative overflow-hidden">
          <div className="hidden sm:block">
            <Type3DReveal
              text="A LECTURE ENTERS AS VIDEO. LEAVES AS ORGANIZED KNOWLEDGE."
              className="font-display-condensed text-4xl sm:text-7xl tracking-tighter leading-[1.02] max-w-4xl mx-auto uppercase text-center justify-center"
              wordColors={['#F5350A', '#F5350A', '#F8A114', '#F8A114', '#F8A114', '#7D33D4', '#7D33D4', '#E091B0', '#E091B0']}
            />
          </div>
          <div className="sm:hidden">
            <ClipRevealText
              text="A LECTURE ENTERS AS VIDEO. LEAVES AS ORGANIZED KNOWLEDGE."
              className="font-display-condensed text-3xl tracking-tighter leading-[1.02] max-w-4xl mx-auto uppercase text-center justify-center"
              wordColors={['#F5350A', '#F5350A', '#F8A114', '#F8A114', '#F8A114', '#7D33D4', '#7D33D4', '#E091B0', '#E091B0']}
            />
          </div>
        </div>

        <p className="text-base text-[#131313] max-w-2xl mx-auto leading-relaxed font-sans font-medium">
          ClassEcho transcribes, synthesizes, and converts any video or YouTube lecture into structured notes, interactive flashcards, AI doubt assistant, and visual flowcharts in seconds.
        </p>

        {/* Primary Flow Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <TactileButton
            onClick={() => setCurrentPage('user')}
            className="w-full sm:w-auto px-8 py-4 bg-[#131313] text-[#EBECE0] font-sans font-bold text-sm hover:bg-[#F5350A] hover:text-[#EBECE0] transition-all flex items-center justify-center gap-2 cursor-pointer border-2 border-[#131313] shadow-[4px_4px_0px_0px_#131313] rounded-2xl"
          >
            <Upload className="w-4 h-4 text-[#F8A114]" />
            <span>Generate Lecture Notes</span>
            <ArrowRight className="w-4 h-4" />
          </TactileButton>

          <TactileButton
            onClick={() => setCurrentPage('admin')}
            className="w-full sm:w-auto px-8 py-4 bg-[#EBECE0] text-[#131313] font-sans font-bold text-sm border-2 border-[#131313] hover:bg-[#131313] hover:text-[#EBECE0] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[4px_4px_0px_0px_#131313] rounded-2xl"
          >
            <ShieldCheck className="w-4 h-4 text-[#F5350A]" />
            <span>Admin Console</span>
          </TactileButton>
        </div>
      </ScrollClipReveal>

      {/* Bubble Cascade Transition Divider */}
      <BubbleTransitionDivider />

      {/* Decorative SVG Connective Curve Draw Line */}
      <div className="w-full flex justify-center -my-2">
        <SvgCurveDraw className="w-64 h-10" color="#F5350A" d="M10 30 Q 130 -10 250 30" />
      </div>

      {/* GALLERY IMAGE CAROUSEL SECTION */}
      <ImageCarouselSection />

      {/* Bubble Cascade Transition Divider */}
      <BubbleTransitionDivider />

      {/* Pathways Grid with Softened Section Curves (rounded-3xl) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* User Pathway Card */}
        <TiltCard onClick={() => setCurrentPage('user')}>
          <div className="p-8 border-2 border-[#131313] bg-[#EBECE0] space-y-4 shadow-[6px_6px_0px_0px_#131313] h-full rounded-3xl">
            <div className="w-12 h-12 border-2 border-[#131313] bg-[#131313] text-[#F5350A] flex items-center justify-center rounded-2xl">
              <Upload className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#F5350A] font-sans">Pathway 01</span>
              <h3 className="font-display-condensed text-2xl text-[#131313]">User Generator Pathway</h3>
            </div>
            <p className="text-xs text-[#5C5A50] leading-relaxed font-medium">
              No login required. Paste a YouTube lecture link or drag &amp; drop a video file. Automatically generates transcript, notes, flashcards, and opens the <strong>Shared Lecture Workspace</strong>.
            </p>
            <div className="text-xs font-bold text-[#131313] hover:text-[#F5350A] flex items-center gap-1 pt-2 cursor-pointer font-sans uppercase tracking-wider">
              <span>Start User Upload</span> <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </TiltCard>

        {/* Admin Pathway Card */}
        <TiltCard onClick={() => setCurrentPage('admin')}>
          <div className="p-8 border-2 border-[#131313] bg-[#EBECE0] space-y-4 shadow-[6px_6px_0px_0px_#131313] h-full rounded-3xl">
            <div className="w-12 h-12 border-2 border-[#131313] bg-[#131313] text-[#F8A114] flex items-center justify-center rounded-2xl">
              <Radio className="w-6 h-6 text-[#F8A114]" />
            </div>
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#7D33D4] font-sans">Pathway 02</span>
              <h3 className="font-display-condensed text-2xl text-[#131313]">Admin Broadcast Pathway</h3>
            </div>
            <p className="text-xs text-[#5C5A50] leading-relaxed font-medium">
              Protected by Secret Key verification. Admins publish lectures live to the <strong>Broadcast Library</strong> for 24 hours for all users to browse and open in the Shared Workspace.
            </p>
            <div className="text-xs font-bold text-[#131313] hover:text-[#7D33D4] flex items-center gap-1 pt-2 cursor-pointer font-sans uppercase tracking-wider">
              <span>Open Admin Panel</span> <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </TiltCard>

      </div>

    </div>
  );
};
