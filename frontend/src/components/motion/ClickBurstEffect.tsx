import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const burstColors = ['#F5350A', '#F8A114', '#7D33D4', '#E091B0', '#92A6AD'];

interface BurstParticle {
  id: number;
  x: number;
  y: number;
  angle: number;
  distance: number;
  color: string;
}

export const ClickBurstEffect: React.FC = () => {
  const [bursts, setBursts] = useState<BurstParticle[]>([]);

  useEffect(() => {
    // Disable on touch devices
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const handleClick = (e: MouseEvent) => {
      // Check if target is interactive (button, a, input, [role="button"], or cursor-pointer)
      const target = e.target as HTMLElement | null;
      const isInteractive = target?.closest('button, a, input, [role="button"], .cursor-pointer');
      
      if (!isInteractive) return;

      const clickX = e.clientX;
      const clickY = e.clientY;

      const newParticles: BurstParticle[] = Array.from({ length: 5 }).map((_, i) => ({
        id: Date.now() + Math.random() + i,
        x: clickX,
        y: clickY,
        angle: (i * (360 / 5)) + Math.random() * 15,
        distance: 24 + Math.random() * 16,
        color: burstColors[i % burstColors.length],
      }));

      setBursts((prev) => [...prev, ...newParticles]);

      setTimeout(() => {
        setBursts((prev) => prev.filter((p) => !newParticles.find((np) => np.id === p.id)));
      }, 450);
    };

    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <AnimatePresence>
        {bursts.map((p) => {
          const rad = (p.angle * Math.PI) / 180;
          const destX = p.x + Math.cos(rad) * p.distance;
          const destY = p.y + Math.sin(rad) * p.distance;

          return (
            <motion.div
              key={p.id}
              initial={{ opacity: 1, scale: 1, x: p.x - 4, y: p.y - 4 }}
              animate={{
                opacity: 0,
                scale: 0.2,
                x: destX - 4,
                y: destY - 4,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              style={{ backgroundColor: p.color }}
              className="fixed w-2.5 h-2.5 rounded-full border border-[#131313]/30"
            />
          );
        })}
      </AnimatePresence>
    </div>
  );
};
