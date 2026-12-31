import React from 'react';
import { motion } from 'framer-motion';

const doodlePaths = [
  {
    // Playful sine wave squiggle
    d: 'M 0 20 Q 30 0, 60 20 T 120 20 T 180 20 T 240 20 T 300 20 T 360 20 T 420 20 T 480 20',
    color: '#F5350A',
    top: '15%',
    duration: 18,
    delay: 0,
    height: 40,
  },
  {
    // Loop-de-loop coil squiggle
    d: 'M 0 25 C 20 0, 40 50, 60 25 C 80 0, 100 50, 120 25 C 140 0, 160 50, 180 25 C 200 0, 220 50, 240 25 C 260 0, 280 50, 300 25 C 320 0, 340 50, 360 25',
    color: '#F8A114',
    top: '42%',
    duration: 22,
    delay: 2,
    height: 50,
  },
  {
    // Sweeping dashed arc doodle
    d: 'M 0 30 Q 100 5, 200 30 T 400 30 T 600 30 T 800 30',
    color: '#7D33D4',
    top: '68%',
    duration: 20,
    delay: 1,
    height: 45,
  },
  {
    // Playful zig-zag wave doodle
    d: 'M 0 20 L 30 5 L 60 35 L 90 5 L 120 35 L 150 5 L 180 35 L 210 5 L 240 35 L 270 5 L 300 35 L 330 5 L 360 35',
    color: '#E091B0',
    top: '85%',
    duration: 16,
    delay: 3,
    height: 40,
  },
];

export const FloatingDoodleLine: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none">
      {doodlePaths.map((doodle, idx) => (
        <div
          key={idx}
          style={{ top: doodle.top }}
          className="absolute left-0 w-full overflow-hidden"
        >
          <motion.div
            initial={{ x: '-100%' }}
            animate={{
              x: ['-50%', '100%'],
              y: [0, -12, 0, 12, 0],
            }}
            transition={{
              x: {
                duration: doodle.duration,
                repeat: Infinity,
                ease: 'linear',
                delay: doodle.delay,
              },
              y: {
                duration: 4,
                repeat: Infinity,
                ease: 'easeInOut',
              },
            }}
            className="w-[200vw] flex items-center"
          >
            <svg
              viewBox={`0 0 800 ${doodle.height}`}
              className="w-full h-12 overflow-visible opacity-40"
              fill="none"
            >
              <motion.path
                d={doodle.d}
                stroke={doodle.color}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="8 6"
                animate={{ strokeDashoffset: [0, -100] }}
                transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
              />
            </svg>
          </motion.div>
        </div>
      ))}
    </div>
  );
};
