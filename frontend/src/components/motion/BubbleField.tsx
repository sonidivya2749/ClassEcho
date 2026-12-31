import React from 'react';
import { motion } from 'framer-motion';

const bubbleColors = [
  '#F5350A', // Vermilion
  '#F8A114', // Orange
  '#7D33D4', // Purple
  '#E091B0', // Pink
  '#92A6AD', // Slate
];

interface BubbleItem {
  id: number;
  size: number;
  top: string;
  left: string;
  color: string;
  duration: number;
  delay: number;
}

export const BubbleField: React.FC = () => {
  // Pre-configured bubble field layout to fill empty gaps gracefully
  const bubbles: BubbleItem[] = [
    { id: 1, size: 48, top: '5%', left: '8%', color: '#F5350A', duration: 14, delay: 0 },
    { id: 2, size: 72, top: '12%', left: '85%', color: '#7D33D4', duration: 18, delay: 1 },
    { id: 3, size: 36, top: '22%', left: '92%', color: '#F8A114', duration: 16, delay: 2 },
    { id: 4, size: 64, top: '28%', left: '4%', color: '#E091B0', duration: 20, delay: 0.5 },
    { id: 5, size: 90, top: '38%', left: '88%', color: '#F5350A', duration: 22, delay: 3 },
    { id: 6, size: 52, top: '44%', left: '10%', color: '#92A6AD', duration: 15, delay: 1.5 },
    { id: 7, size: 80, top: '54%', left: '82%', color: '#F8A114', duration: 19, delay: 2.5 },
    { id: 8, size: 40, top: '62%', left: '6%', color: '#7D33D4', duration: 13, delay: 0.8 },
    { id: 9, size: 68, top: '72%', left: '90%', color: '#E091B0', duration: 17, delay: 1.2 },
    { id: 10, size: 56, top: '80%', left: '12%', color: '#F5350A', duration: 21, delay: 2.1 },
    { id: 11, size: 44, top: '88%', left: '84%', color: '#F8A114', duration: 15, delay: 0.4 },
    { id: 12, size: 84, top: '94%', left: '5%', color: '#7D33D4', duration: 23, delay: 1.8 },
  ];

  return (
    <div className="absolute inset-0 pointer-events-none -z-10 overflow-hidden">
      {bubbles.map((b) => (
        <motion.div
          key={b.id}
          initial={{ opacity: 0, scale: 0 }}
          whileInView={{ opacity: 0.25, scale: 1 }}
          viewport={{ once: true }}
          animate={{
            y: [0, -35, 0],
            x: [0, 20, 0],
            rotate: [0, 180, 360],
            scale: [1, 1.12, 1],
          }}
          transition={{
            duration: b.duration,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: b.delay,
          }}
          whileHover={{ scale: 1.35, opacity: 0.5 }}
          style={{
            width: `${b.size}px`,
            height: `${b.size}px`,
            top: b.top,
            left: b.left,
            borderColor: b.color,
            backgroundColor: `${b.color}20`,
          }}
          className="absolute rounded-full border-4 shadow-sm flex items-center justify-center pointer-events-auto cursor-pointer"
        >
          {/* Inner Accent Core Dot */}
          <div
            style={{ backgroundColor: b.color }}
            className="w-2.5 h-2.5 rounded-full shadow-inner"
          />
        </motion.div>
      ))}
    </div>
  );
};
