import React from 'react';
import { LectureProvider, useLectureContext } from './context/LectureContext';
import { Navbar } from './components/Navbar';
import { LandingView } from './components/LandingView';
import { UserGenerator } from './components/UserGenerator';
import { AdminPublisher } from './components/AdminPublisher';
import { LibraryView } from './components/LibraryView';
import { SharedWorkspace } from './components/SharedWorkspace';
import { CursorTrail } from './components/motion/CursorTrail';
import { ClickBurstEffect } from './components/motion/ClickBurstEffect';
import { ThemeAmbientBubbles } from './components/motion/ThemeAmbientBubbles';
import { FloatingDoodleLine } from './components/motion/FloatingDoodleLine';
import { ScratchRevealOverlay } from './components/motion/ScratchRevealOverlay';
import { AnimatePresence, motion, Variants } from 'framer-motion';
import { Cpu, ShieldCheck, RefreshCw } from 'lucide-react';

const pageVariants: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.25, ease: 'easeOut' } },
  exit: { opacity: 0, transition: { duration: 0.15, ease: 'easeIn' } }
};

const MainContent: React.FC = () => {
  const { currentPage } = useLectureContext();

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full relative z-10">
      <AnimatePresence mode="wait">
        {currentPage === 'landing' && (
          <motion.div key="landing" variants={pageVariants} initial="initial" animate="animate" exit="exit">
            <LandingView />
          </motion.div>
        )}
        {currentPage === 'user' && (
          <motion.div key="user" variants={pageVariants} initial="initial" animate="animate" exit="exit">
            <UserGenerator />
          </motion.div>
        )}
        {currentPage === 'library' && (
          <motion.div key="library" variants={pageVariants} initial="initial" animate="animate" exit="exit">
            <LibraryView />
          </motion.div>
        )}
        {currentPage === 'admin' && (
          <motion.div key="admin" variants={pageVariants} initial="initial" animate="animate" exit="exit">
            <AdminPublisher />
          </motion.div>
        )}
        {currentPage === 'workspace' && (
          <motion.div key="workspace" variants={pageVariants} initial="initial" animate="animate" exit="exit">
            <SharedWorkspace />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
};

export function App() {
  const [showScratchOverlay, setShowScratchOverlay] = React.useState(true);

  return (
    <LectureProvider>
      <div className="min-h-screen flex flex-col bg-[#EBECE0] text-[#131313] font-sans selection:bg-[#131313] selection:text-[#F8A114] relative overflow-hidden">
        {showScratchOverlay && (
          <ScratchRevealOverlay onRevealed={() => setShowScratchOverlay(false)} />
        )}
        <ThemeAmbientBubbles />
        <FloatingDoodleLine />
        <CursorTrail />
        <ClickBurstEffect />
        <Navbar />
        <MainContent />

        {/* Tactile Academic Footer */}
        <footer className="w-full border-t-2 border-[#131313] py-6 px-6 bg-[#EBECE0] relative z-20">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5C5A50]">
            <div className="flex items-center gap-3 font-sans">
              <span className="w-2 h-2 rounded-full bg-[#F5350A]" />
              <span className="text-[#131313] font-bold tracking-tight uppercase">ClassEcho System</span>
              <span className="text-[#131313]">|</span>
              <span className="text-[#5C5A50] flex items-center gap-1.5 font-medium">
                <Cpu className="w-3.5 h-3.5 text-[#131313]" /> Whisper-v3 &amp; Gemini 1.5 Pro
              </span>
            </div>

            <div className="flex items-center gap-4 text-[11px] text-[#5C5A50] font-medium">
              <button
                onClick={() => setShowScratchOverlay(true)}
                className="flex items-center gap-1.5 px-3 py-1 bg-[#131313] text-[#EBECE0] hover:bg-[#F5350A] transition-colors rounded-xl font-bold cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#F8A114]" /> Scratch Card Overlay
              </button>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#F5350A]" /> Secret Key Auth Console
              </span>
            </div>
          </div>
        </footer>
      </div>
    </LectureProvider>
  );
}

export default App;

