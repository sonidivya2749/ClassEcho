import React from 'react';
import { motion } from 'framer-motion';

const colors = ['#F5350A', '#F8A114', '#7D33D4', '#E091B0', '#92A6AD'];

export const BubbleTransitionDivider: React.FC = () => {
  const bubbleDots = Array.from({ length: 9 }).map((_, i) => ({
    id: i,
    size: 16 + (i % 4) * 12,
    color: colors[i % colors.length],
    delay: i * 0.08,
  }));

  return (
    <div className="w-full flex items-center justify-center gap-4 sm:gap-6 py-6 my-2 pointer-events-none select-none">
      {bubbleDots.map((dot) => (
        <motion.div
          key={dot.id}
          initial={{ scale: 0, opacity: 0, y: 20 }}
          whileInView={{ scale: 1, opacity: 0.85, y: 0 }}
          viewport={{ once: true }}
          animate={{
            y: [0, -12, 0],
            scale: [1, 1.15, 1],
          }}
          transition={{
            y: { duration: 3 + dot.id * 0.4, repeat: Infinity, ease: 'easeInOut', delay: dot.delay },
            scale: { duration: 3 + dot.id * 0.4, repeat: Infinity, ease: 'easeInOut', delay: dot.delay },
            default: { type: 'spring', stiffness: 300, damping: 18, delay: dot.delay },
          }}
          style={{
            width: `${dot.size}px`,
            height: `${dot.size}px`,
            backgroundColor: dot.color,
          }}
          className="rounded-full border-2 border-[#131313] shadow-[3px_3px_0px_0px_#131313]"
        />
      ))}
    </div>
  );
};
