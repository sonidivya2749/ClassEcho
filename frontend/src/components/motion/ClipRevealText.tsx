import React from 'react';
import { motion, Variants } from 'framer-motion';

interface ClipRevealTextProps {
  text: string;
  className?: string;
  wordColors?: string[];
  delay?: number;
}

export const ClipRevealText: React.FC<ClipRevealTextProps> = ({
  text,
  className = '',
  wordColors,
  delay = 0,
}) => {
  const words = text.split(' ');

  const containerVariants: Variants = {
    hidden: { opacity: 1 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.07,
        delayChildren: delay,
      },
    },
  };

  const wordVariants: Variants = {
    hidden: { y: '105%', clipPath: 'inset(0% 0% 100% 0%)' },
    visible: {
      y: '0%',
      clipPath: 'inset(0% 0% 0% 0%)',
      transition: {
        duration: 0.32,
        ease: [0.16, 1, 0.3, 1], // easeOut
      },
    },
  };

  return (
    <motion.span
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-50px' }}
      className={`inline-flex flex-wrap gap-x-[0.25em] gap-y-[0.1em] ${className}`}
    >
      {words.map((word, i) => {
        const color = wordColors && wordColors.length > 0 ? wordColors[i % wordColors.length] : undefined;
        return (
          <span key={i} className="inline-block overflow-hidden py-0.5">
            <motion.span
              variants={wordVariants}
              className="inline-block"
              style={{ color: color || 'inherit' }}
            >
              {word}
            </motion.span>
          </span>
        );
      })}
    </motion.span>
  );
};
