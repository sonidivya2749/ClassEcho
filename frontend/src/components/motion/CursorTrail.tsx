import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const trailColors = ['#F5350A', '#F8A114', '#7D33D4', '#E091B0', '#92A6AD'];

interface TrailDot {
  id: number;
  x: number;
  y: number;
  color: string;
}

export const CursorTrail: React.FC = () => {
  const [dots, setDots] = useState<TrailDot[]>([]);
  const lastSpawnTime = useRef<number>(0);
  const colorIndex = useRef<number>(0);

  useEffect(() => {
    // Disable on touch devices (no hover cursor)
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now();
      // Throttle dot creation: 1 dot per 90ms
      if (now - lastSpawnTime.current > 90) {
        lastSpawnTime.current = now;
        const newDot: TrailDot = {
          id: now + Math.random(),
          x: e.clientX,
          y: e.clientY,
          color: trailColors[colorIndex.current % trailColors.length],
        };
        colorIndex.current++;

        setDots((prev) => {
          // Cap at max 6 concurrent dots
          const updated = [...prev, newDot];
          return updated.slice(-6);
        });

        // Automatically remove dot after 800ms
        setTimeout(() => {
          setDots((prev) => prev.filter((d) => d.id !== newDot.id));
        }, 800);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      <AnimatePresence>
        {dots.map((dot) => (
          <motion.div
            key={dot.id}
            initial={{ opacity: 0.9, scale: 1, x: dot.x - 6, y: dot.y - 6 }}
            animate={{
              opacity: 0,
              scale: 0.3,
              x: dot.x - 14, // Drifts slightly left
              y: dot.y - 14, // Drifts slightly up
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            style={{ backgroundColor: dot.color }}
            className="fixed w-3 h-3 rounded-full border border-[#131313]/40 shadow-sm"
          />
        ))}
      </AnimatePresence>
    </div>
  );
};
