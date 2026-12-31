import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring, useVelocity } from 'framer-motion';

interface HorizontalScrollSectionProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  badge?: string;
  className?: string;
}

export const HorizontalScrollSection: React.FC<HorizontalScrollSectionProps> = ({
  children,
  title = "FEATURED LECTURE ARCHIVE",
  subtitle = "SCROLL DOWN TO EXPLORE CARDS HORIZONTALLY",
  badge = "SCROLL DISCOVERY PIPELINE",
  className = "",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Track vertical scroll progress inside this 250vh section
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  // Smooth out progress
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 20 });

  // Map vertical scroll progress to horizontal movement (0 to -78%)
  const translateX = useTransform(smoothProgress, [0, 1], ["5%", "-78%"]);
  
  // Background parallax movement
  const bgTranslateX = useTransform(smoothProgress, [0, 1], ["0%", "40%"]);
  const bgRotate = useTransform(smoothProgress, [0, 1], [0, 180]);

  // Velocity-driven skew effect during fast scrolling
  const scrollVelocity = useVelocity(scrollYProgress);
  const skewX = useTransform(scrollVelocity, [-1, 1], [-8, 8]);
  const smoothSkewX = useSpring(skewX, { stiffness: 200, damping: 25 });

  return (
    <section ref={containerRef} className={`relative h-[160vh] w-full my-4 ${className}`}>
      
      {/* Sticky viewport frame */}
      <div className="sticky top-16 h-[calc(100vh-6rem)] flex flex-col justify-center overflow-hidden py-4">
        
        {/* Section Header */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full flex items-center justify-between mb-6 flex-shrink-0">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 border border-[#131313] bg-[#131313] text-[#F8A114] text-[10px] font-bold uppercase tracking-wider">
              {badge}
            </span>
            <h2 className="font-display-condensed text-2xl sm:text-4xl text-[#131313] uppercase tracking-tight mt-1">
              {title}
            </h2>
          </div>

          {/* Interactive Scroll Progress Hint */}
          <div className="hidden sm:flex items-center gap-3 font-sans">
            <span className="text-xs text-[#5C5A50] font-bold uppercase tracking-wider">
              {subtitle}
            </span>
            <div className="w-24 h-2 bg-[#131313]/10 border border-[#131313] relative overflow-hidden">
              <motion.div
                style={{ scaleX: smoothProgress }}
                className="h-full bg-[#F5350A] origin-left"
              />
            </div>
          </div>
        </div>

        {/* Ambient Drifting Background Shapes driven by scroll */}
        <motion.div
          style={{ x: bgTranslateX, rotate: bgRotate }}
          className="absolute top-1/3 left-10 pointer-events-none -z-10 opacity-20"
        >
          <div className="w-64 h-64 border-8 border-[#F5350A] rounded-full" />
        </motion.div>
        <motion.div
          style={{ x: bgTranslateX, rotate: bgRotate }}
          className="absolute bottom-1/4 right-10 pointer-events-none -z-10 opacity-20"
        >
          <div className="w-80 h-80 border-8 border-[#7D33D4] rounded-3xl" />
        </motion.div>

        {/* Horizontal Card Track */}
        <div className="w-full overflow-hidden flex-1 flex items-center">
          <motion.div
            style={{ x: translateX, skewX: smoothSkewX }}
            className="flex items-center gap-8 pl-4 pr-16 w-max cursor-grab active:cursor-grabbing"
          >
            {children}
          </motion.div>
        </div>

        {/* Bottom Horizontal Scroll Progress Bar */}
        <div className="w-full px-4 sm:px-6 pt-4 flex items-center justify-between text-xs text-[#5C5A50] font-bold uppercase font-sans">
          <span>← Keep Scrolling ↓</span>
          <span>ClassEcho Interactive Track</span>
          <span>Horizontal Travel →</span>
        </div>

      </div>

    </section>
  );
};
