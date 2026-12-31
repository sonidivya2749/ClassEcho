import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';

interface ScrollParallaxElementProps {
  children: React.ReactNode;
  speed?: number; // Parallax speed multiplier (-50 to +50)
  className?: string;
}

export const ScrollParallaxElement: React.FC<ScrollParallaxElementProps> = ({
  children,
  speed = 20,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [-speed, speed]);
  const smoothY = useSpring(y, { stiffness: 150, damping: 20 });

  return (
    <motion.div ref={ref} style={{ y: smoothY }} className={className}>
      {children}
    </motion.div>
  );
};

interface ScrollClipRevealProps {
  children: React.ReactNode;
  className?: string;
}

export const ScrollClipReveal: React.FC<ScrollClipRevealProps> = ({
  children,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.9', 'start 0.4'],
  });

  const clipPath = useTransform(
    scrollYProgress,
    [0, 1],
    ['inset(100% 0% 0% 0%)', 'inset(0% 0% 0% 0%)']
  );
  const opacity = useTransform(scrollYProgress, [0, 0.2], [0, 1]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.94, 1]);

  return (
    <motion.div
      ref={ref}
      style={{ clipPath, opacity, scale }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
