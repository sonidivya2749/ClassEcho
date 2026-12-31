import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, CheckCircle, Zap, ChevronLeft, ChevronRight } from 'lucide-react';
import { TactileButton } from './TactileButton';

export interface ClassEchoFeatureSlide {
  id: string;
  number: string;
  title: string;
  benefit: string;
  description: string;
  tag: string;
  accent: string;
  bgClass: string;
  textClass: string;
  badgeBg: string;
}

const colorfulBenefits: ClassEchoFeatureSlide[] = [
  {
    id: 'feature-1',
    number: '01',
    title: 'WHISPER LARGE V3 TRANSCRIPTION',
    benefit: '100% Precision Timestamped Audio STT',
    description: 'Converts any lecture audio or video stream into high-precision, timestamped transcript segments in real-time with zero missing technical jargon.',
    tag: 'AUDIO ENGINE',
    accent: '#F8A114',
    bgClass: 'bg-[#F5350A]',
    textClass: 'text-[#EBECE0]',
    badgeBg: 'bg-[#131313] text-[#F8A114]',
  },
  {
    id: 'feature-2',
    number: '02',
    title: 'TYPESET ACADEMIC SYNTHESIS',
    benefit: 'Gemini 1.5 Pro AI Summary & Takeaways',
    description: 'Extracts core principles, timestamped topic breakdowns, and key takeaways formatted like a typeset manuscript for effortless lecture review.',
    tag: 'LLM SYNTHESIS',
    accent: '#131313',
    bgClass: 'bg-[#F8A114]',
    textClass: 'text-[#131313]',
    badgeBg: 'bg-[#131313] text-[#F8A114]',
  },
  {
    id: 'feature-3',
    number: '03',
    title: 'ACTIVE RECALL REVISION FLASHCARDS',
    benefit: '3D Flip Cards for Spaced Repetition',
    description: 'Generates interactive 3D flip cards with question prompts and verified answer keys designed specifically for high-efficiency active recall studying.',
    tag: 'ACTIVE RECALL',
    accent: '#F8A114',
    bgClass: 'bg-[#7D33D4]',
    textClass: 'text-[#EBECE0]',
    badgeBg: 'bg-[#131313] text-[#E091B0]',
  },
  {
    id: 'feature-4',
    number: '04',
    title: 'VISUAL CONCEPT FLOWCHARTS',
    benefit: 'Automated Vector Knowledge Graph',
    description: 'Maps interconnected theoretical concepts into a structured vector diagram with node-level metadata for visual learners.',
    tag: 'KNOWLEDGE GRAPH',
    accent: '#7D33D4',
    bgClass: 'bg-[#E091B0]',
    textClass: 'text-[#131313]',
    badgeBg: 'bg-[#131313] text-[#EBECE0]',
  },
  {
    id: 'feature-5',
    number: '05',
    title: 'GLOBAL 24H ADMIN BROADCAST ARCHIVE',
    benefit: 'Secret-Key Gated Global Stream',
    description: 'Protected by Secret Key verification. Admins publish lectures live to the Broadcast Library for 24 hours for all users to browse and open in the Shared Workspace.',
    tag: 'ADMIN GATE',
    accent: '#F5350A',
    bgClass: 'bg-[#92A6AD]',
    textClass: 'text-[#131313]',
    badgeBg: 'bg-[#131313] text-[#F8A114]',
  },
];

interface ImageCarouselSectionProps {
  className?: string;
}

export const ImageCarouselSection: React.FC<ImageCarouselSectionProps> = ({
  className = '',
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: -360, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: 360, behavior: 'smooth' });
    }
  };

  return (
    <div className={`space-y-4 my-2 font-sans ${className}`}>
      
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#EBECE0] p-5 border-4 border-[#131313] shadow-[6px_6px_0px_0px_#131313] rounded-3xl">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1 border-2 border-[#131313] bg-[#131313] text-[#F8A114] text-xs font-bold uppercase tracking-wider rounded-2xl">
            <Sparkles className="w-3.5 h-3.5 text-[#F8A114]" />
            <span>ClassEcho Feature Carousel</span>
          </div>
          <h2 className="font-display-condensed text-3xl sm:text-4xl text-[#131313] uppercase tracking-tight mt-1.5">
            COLORFUL FEATURE CAROUSEL TRACK
          </h2>
          <p className="text-xs text-[#5C5A50] font-medium mt-0.5">
            Scroll or drag horizontally to explore ClassEcho&apos;s features.
          </p>
        </div>

        {/* Scroll Controls */}
        <div className="flex items-center gap-3">
          <TactileButton
            onClick={scrollLeft}
            className="p-3 bg-[#131313] text-[#EBECE0] hover:bg-[#F5350A] border-2 border-[#131313] shadow-[3px_3px_0px_0px_#131313] rounded-2xl cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </TactileButton>

          <TactileButton
            onClick={scrollRight}
            className="p-3 bg-[#131313] text-[#EBECE0] hover:bg-[#F5350A] border-2 border-[#131313] shadow-[3px_3px_0px_0px_#131313] rounded-2xl cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </TactileButton>
        </div>
      </div>

      {/* Horizontally Scrollable & Draggable Colorful Card Track */}
      <div 
        ref={scrollRef}
        className="w-full overflow-x-auto scrollbar-none flex items-center gap-6 py-2 px-1 cursor-grab active:cursor-grabbing snap-x snap-mandatory"
      >
        {colorfulBenefits.map((slide) => (
          <motion.div
            key={slide.id}
            whileHover={{ scale: 1.025, y: -4 }}
            className={`w-[320px] sm:w-[380px] p-7 border-4 border-[#131313] ${slide.bgClass} ${slide.textClass} space-y-5 shadow-[8px_8px_0px_0px_#131313] flex-shrink-0 flex flex-col justify-between rounded-3xl snap-start`}
          >
            {/* Header Badges */}
            <div className="flex items-center justify-between">
              <span className={`text-xs font-mono font-bold uppercase tracking-widest px-3 py-1 border border-[#131313] rounded-xl ${slide.badgeBg}`}>
                FEATURE {slide.number}
              </span>
              <span className="text-[10px] font-sans font-bold uppercase tracking-wider px-2.5 py-0.5 bg-[#131313]/20 border border-[#131313] rounded-xl">
                {slide.tag}
              </span>
            </div>

            {/* Display Headline */}
            <div className="space-y-2">
              <h3 className="font-display-condensed text-3xl sm:text-4xl tracking-tight leading-[1.02] uppercase">
                {slide.title}
              </h3>

              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold opacity-90">
                <CheckCircle className="w-4 h-4 flex-shrink-0" />
                <span>{slide.benefit}</span>
              </div>

              <p className="text-xs leading-relaxed font-sans font-medium opacity-90 pt-1">
                {slide.description}
              </p>
            </div>

            {/* Footer */}
            <div className="pt-4 border-t-2 border-[#131313]/30 flex items-center justify-between text-xs font-sans font-bold">
              <span className="flex items-center gap-1.5">
                <Zap className="w-4 h-4" /> Core System
              </span>
              <span className="uppercase tracking-wider">ClassEcho Feature →</span>
            </div>

          </motion.div>
        ))}
      </div>

    </div>
  );
};
