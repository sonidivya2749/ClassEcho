import React from 'react';
import { motion, Variants } from 'framer-motion';

interface Type3DRevealProps {
  text: string;
  className?: string;
  wordColors?: string[];
  delay?: number;
}

export const Type3DReveal: React.FC<Type3DRevealProps> = ({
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
        staggerChildren: 0.035, // 35ms stagger per char
        delayChildren: delay,
      },
    },
  };

  const charVariants: Variants = {
    hidden: {
      rotateX: -90,
      translateY: 40,
      opacity: 0,
      transformOrigin: 'bottom center',
    },
    visible: {
      rotateX: 0,
      translateY: 0,
      opacity: 1,
      transformOrigin: 'bottom center',
      transition: {
        type: 'spring',
        stiffness: 260,
        damping: 20,
      },
    },
  };

  let globalCharIdx = 0;

  return (
    <motion.span
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-40px' }}
      style={{ perspective: '1000px', transformStyle: 'preserve-3d' }}
      className={`inline-flex flex-wrap gap-x-[0.25em] gap-y-[0.1em] ${className}`}
    >
      {words.map((word, wordIdx) => {
        const color = wordColors && wordColors.length > 0 ? wordColors[wordIdx % wordColors.length] : undefined;

        return (
          <span key={wordIdx} className="inline-block whitespace-nowrap" style={{ perspective: '1000px', transformStyle: 'preserve-3d' }}>
            {word.split('').map((char, charIdx) => {
              globalCharIdx++;
              return (
                <motion.span
                  key={charIdx}
                  variants={charVariants}
                  style={{ color: color || 'inherit', transformStyle: 'preserve-3d' }}
                  className="inline-block"
                >
                  {char}
                </motion.span>
              );
            })}
          </span>
        );
      })}
    </motion.span>
  );
};
