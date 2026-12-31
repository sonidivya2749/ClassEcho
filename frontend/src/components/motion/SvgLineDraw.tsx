import React from 'react';
import { motion } from 'framer-motion';

interface SvgCurveDrawProps {
  className?: string;
  color?: string;
  d?: string;
}

export const SvgCurveDraw: React.FC<SvgCurveDrawProps> = ({
  className = '',
  color = '#F5350A',
  d = 'M10 80 Q 150 -20 290 80',
}) => {
  return (
    <svg className={`overflow-visible pointer-events-none ${className}`} viewBox="0 0 300 100" fill="none">
      <motion.path
        d={d}
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true, margin: '-20px' }}
        transition={{ duration: 0.65, ease: 'easeInOut' }}
      />
    </svg>
  );
};

interface SvgNavUnderlineProps {
  isHovered: boolean;
  color?: string;
}

export const SvgNavUnderline: React.FC<SvgNavUnderlineProps> = ({
  isHovered,
  color = '#F5350A',
}) => {
  return (
    <svg className="absolute bottom-0 left-0 w-full h-1 pointer-events-none overflow-visible" viewBox="0 0 100 4" preserveAspectRatio="none">
      <motion.path
        d="M 0 2 L 100 2"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: isHovered ? 1 : 0 }}
        transition={{ duration: 0.22, ease: 'easeInOut' }}
      />
    </svg>
  );
};
