import React, { useState, useEffect } from 'react';
import { motion, useSpring } from 'framer-motion';

const bubblePalettes = [
  { border: 'rgba(245, 53, 10, 0.4)', fill: 'rgba(245, 53, 10, 0.1)', glow: 'rgba(245, 53, 10, 0.15)' },
  { border: 'rgba(248, 161, 20, 0.4)', fill: 'rgba(248, 161, 20, 0.1)', glow: 'rgba(248, 161, 20, 0.15)' },
  { border: 'rgba(125, 51, 212, 0.4)', fill: 'rgba(125, 51, 212, 0.1)', glow: 'rgba(125, 51, 212, 0.15)' },
  { border: 'rgba(224, 145, 176, 0.4)', fill: 'rgba(224, 145, 176, 0.1)', glow: 'rgba(224, 145, 176, 0.15)' },
  { border: 'rgba(146, 166, 173, 0.4)', fill: 'rgba(146, 166, 173, 0.1)', glow: 'rgba(146, 166, 173, 0.15)' },
];

interface BubbleData {
  id: number;
  size: number;
  initialX: number; // Viewport width %
  initialY: number; // Viewport height %
  paletteIndex: number;
  driftDuration: number;
  driftDelay: number;
  driftRangeX: number;
  driftRangeY: number;
}

// Generate 16 balanced, transparent floating bubbles spread across the viewport grid
const generateBubbles = (): BubbleData[] => {
  const list: BubbleData[] = [];
  const count = 16; // Balanced bubble count

  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / 4);
    const col = i % 4;
    
    // Spread evenly across grid with subtle random jitter
    const initialX = Math.min(92, Math.max(6, col * 24 + (Math.random() * 12 - 6)));
    const initialY = Math.min(92, Math.max(6, row * 24 + (Math.random() * 12 - 6)));

    list.push({
      id: i,
      size: Math.floor(55 + Math.random() * 75), // Sizes from 55px to 130px
      initialX,
      initialY,
      paletteIndex: i % bubblePalettes.length,
      driftDuration: 12 + Math.random() * 10,
      driftDelay: Math.random() * 3,
      driftRangeX: (Math.random() > 0.5 ? 1 : -1) * (20 + Math.random() * 35),
      driftRangeY: (Math.random() > 0.5 ? 1 : -1) * (20 + Math.random() * 35),
    });
  }
  return list;
};

const bubblesList = generateBubbles();

interface RepellentBubbleProps {
  bubble: BubbleData;
  cursor: { x: number; y: number };
}

const RepellentBubble: React.FC<RepellentBubbleProps> = ({ bubble, cursor }) => {
  const palette = bubblePalettes[bubble.paletteIndex];

  // Convert vw/vh to viewport pixel coordinates
  const pxX = (bubble.initialX / 100) * (typeof window !== 'undefined' ? window.innerWidth : 1200);
  const pxY = (bubble.initialY / 100) * (typeof window !== 'undefined' ? window.innerHeight : 800);

  // Distance from bubble center to cursor
  const dx = pxX - cursor.x;
  const dy = pxY - cursor.y;
  const dist = Math.sqrt(dx * dx + dy * dy);

  // Repulsion radius: 240px
  const radius = 240;
  let pushX = 0;
  let pushY = 0;

  if (dist < radius && dist > 0) {
    const force = Math.pow((radius - dist) / radius, 1.2);
    const maxPush = 130;
    pushX = (dx / dist) * force * maxPush;
    pushY = (dy / dist) * force * maxPush;
  }

  // Responsive spring physics for cursor repulsion
  const springX = useSpring(pushX, { stiffness: 170, damping: 16 });
  const springY = useSpring(pushY, { stiffness: 170, damping: 16 });

  useEffect(() => {
    springX.set(pushX);
    springY.set(pushY);
  }, [pushX, pushY, springX, springY]);

  return (
    <motion.div
      style={{
        left: `${bubble.initialX}vw`,
        top: `${bubble.initialY}vh`,
        x: springX,
        y: springY,
      }}
      className="fixed -translate-x-1/2 -translate-y-1/2 pointer-events-none z-0"
    >
      {/* Continuous Dynamic Floating Drift Animation */}
      <motion.div
        animate={{
          x: [0, bubble.driftRangeX, -bubble.driftRangeX / 2, 0],
          y: [0, bubble.driftRangeY, -bubble.driftRangeY / 2, 0],
          scale: [1, 1.12, 0.96, 1],
          rotate: [0, 120, 240, 360],
        }}
        transition={{
          duration: bubble.driftDuration,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: bubble.driftDelay,
        }}
        style={{
          width: `${bubble.size}px`,
          height: `${bubble.size}px`,
          borderColor: palette.border,
          backgroundColor: palette.fill,
          boxShadow: `inset 0 0 10px ${palette.glow}, 0 4px 16px rgba(0,0,0,0.03)`,
        }}
        className="rounded-full border-2 border-solid flex items-center justify-center backdrop-blur-[2px] opacity-75"
      >
        {/* Soft Transparent Glass Highlight Ring */}
        <div
          style={{ borderColor: palette.border }}
          className="w-full h-full rounded-full border border-dashed opacity-35 scale-75 flex items-center justify-center"
        >
          {/* Inner Accent Core Dot */}
          <div
            style={{ backgroundColor: palette.border }}
            className="w-2 h-2 rounded-full shadow-inner opacity-85"
          />
        </div>
      </motion.div>
    </motion.div>
  );
};

export const ThemeAmbientBubbles: React.FC = () => {
  const [cursor, setCursor] = useState({ x: -1000, y: -1000 });

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const handleMouseMove = (e: MouseEvent) => {
      setCursor({
        x: e.clientX,
        y: e.clientY,
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none">
      {bubblesList.map((bubble) => (
        <RepellentBubble key={bubble.id} bubble={bubble} cursor={cursor} />
      ))}
    </div>
  );
};
