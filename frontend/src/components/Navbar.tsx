import React, { useState } from 'react';
import { useLectureContext } from '../context/LectureContext';
import { PageView } from '../types';
import { BookOpen, Sparkles, Library, ShieldCheck, Lock, Radio, Home } from 'lucide-react';
import { TactileButton } from './motion/TactileButton';
import { SvgNavUnderline } from './motion/SvgLineDraw';

export const Navbar: React.FC = () => {
  const { currentPage, setCurrentPage, adminAuth, libraryLectures, activeWorkspaceLecture } = useLectureContext();
  const [hoveredTab, setHoveredTab] = useState<string | null>(null);

  const navItems: { id: PageView; label: string; icon: React.ReactNode }[] = [
    { id: 'landing', label: 'Landing', icon: <Home className="w-3.5 h-3.5" /> },
    { id: 'user', label: 'User Upload', icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: 'library', label: 'Broadcast Library', icon: <Library className="w-3.5 h-3.5" /> },
    { 
      id: 'admin', 
      label: 'Admin Panel', 
      icon: adminAuth.isAuthenticated ? <ShieldCheck className="w-3.5 h-3.5 text-[#F5350A]" /> : <Lock className="w-3.5 h-3.5" /> 
    },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-[#EBECE0] border-b-2 border-[#131313]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Logo - Bold Condensed Grotesk (Archivo Black) */}
        <div 
          onClick={() => setCurrentPage('landing')}
          className="flex items-center gap-2 cursor-pointer group"
        >
          <div className="w-9 h-9 border-2 border-[#131313] bg-[#131313] flex items-center justify-center text-[#EBECE0] rounded-xl">
            <BookOpen className="w-5 h-5 text-[#F8A114]" />
          </div>
          <div className="flex flex-col">
            <span className="font-display-condensed text-2xl tracking-tighter text-[#131313] leading-none">
              CLASS<span className="text-[#F5350A]">ECHO</span>
            </span>
          </div>
        </div>

        {/* Navigation Tabs - Softened Curved Container with SVG Underline Draw */}
        <nav className="flex items-center gap-1.5 bg-[#EBECE0] p-1 border-2 border-[#131313] rounded-2xl">
          {navItems.map((item) => {
            const isActive = currentPage === item.id;
            const isHovered = hoveredTab === item.id;
            return (
              <div 
                key={item.id}
                onMouseEnter={() => setHoveredTab(item.id)}
                onMouseLeave={() => setHoveredTab(null)}
                className="relative"
              >
                <TactileButton
                  onClick={() => setCurrentPage(item.id)}
                  className={`relative flex items-center gap-2 px-3.5 py-1.5 text-xs font-sans font-bold transition-colors cursor-pointer rounded-xl ${
                    isActive 
                      ? 'bg-[#131313] text-[#EBECE0]' 
                      : 'text-[#131313] hover:bg-[#131313]/10'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </TactileButton>

                {/* SVG Underline Draw on Hover */}
                {!isActive && <SvgNavUnderline isHovered={isHovered} color="#F5350A" />}
              </div>
            );
          })}

          {activeWorkspaceLecture && (
            <TactileButton
              onClick={() => setCurrentPage('workspace')}
              className={`relative flex items-center gap-2 px-3.5 py-1.5 text-xs font-sans font-bold transition-colors cursor-pointer rounded-xl ${
                currentPage === 'workspace' 
                  ? 'bg-[#F5350A] text-[#EBECE0]' 
                  : 'text-[#F5350A] border border-[#F5350A] hover:bg-[#F5350A]/10'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Workspace</span>
            </TactileButton>
          )}
        </nav>

        {/* 24h Broadcast Status Badge */}
        <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 border-2 border-[#131313] bg-[#131313] text-[#F8A114] text-xs font-sans font-bold rounded-2xl">
          <Radio className="w-3.5 h-3.5 text-[#F8A114]" />
          <span>{libraryLectures.length} Live Broadcasts</span>
        </div>

      </div>
    </header>
  );
};

