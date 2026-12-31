import React from 'react';
import { motion } from 'framer-motion';

interface PopStarSplatProps {
  className?: string;
  color?: string;
}

export const PopStarSplat: React.FC<PopStarSplatProps> = ({
  className = '',
  color = '#F8A114',
}) => {
  return (
    <motion.div
      initial={{ scale: 0, rotate: -8, opacity: 0 }}
      whileInView={{ scale: 1, rotate: 0, opacity: 0.85 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ type: 'spring', stiffness: 300, damping: 18 }}
      className={`pointer-events-none select-none ${className}`}
    >
      <svg viewBox="0 0 120 120" className="w-full h-full" fill={color}>
        {/* Irregular 12-point star/splat silhouette */}
        <path d="M60 0 L69 40 L108 17 L86 52 L120 72 L82 82 L88 120 L58 92 L28 116 L38 78 L0 68 L36 48 Z" />
      </svg>
    </motion.div>
  );
};
