import React, { useRef, useState, useEffect } from 'react';
import { motion, useSpring } from 'framer-motion';

interface LiquidDistortionTextProps {
  text: string;
  className?: string;
  wordColors?: string[];
}

interface CharState {
  y: number;
  skew: number;
}

export const LiquidDistortionText: React.FC<LiquidDistortionTextProps> = ({
  text,
  className = '',
  wordColors,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const words = text.split(' ');

  // Keep track of character element references
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [charOffsets, setCharOffsets] = useState<CharState[]>(() =>
    Array(text.length).fill({ y: 0, skew: 0 })
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const mouseX = e.clientX;
    const mouseY = e.clientY;

    let charGlobalIdx = 0;
    const nextOffsets: CharState[] = [];

    words.forEach((word) => {
      word.split('').forEach(() => {
        const el = charRefs.current[charGlobalIdx];
        if (el) {
          const rect = el.getBoundingClientRect();
          const charCenterX = rect.left + rect.width / 2;
          const charCenterY = rect.top + rect.height / 2;

          const distX = mouseX - charCenterX;
          const distY = mouseY - charCenterY;
          const distance = Math.sqrt(distX * distX + distY * distY);
          const maxDist = 140;

          if (distance < maxDist) {
            const factor = 1 - distance / maxDist;
            // Elastic vertical offset up to 10px, skew up to 4deg
            const offsetY = -Math.sin(factor * Math.PI) * 10;
            const skew = (distX / maxDist) * 4 * factor;
            nextOffsets.push({ y: offsetY, skew });
          } else {
            nextOffsets.push({ y: 0, skew: 0 });
          }
        } else {
          nextOffsets.push({ y: 0, skew: 0 });
        }
        charGlobalIdx++;
      });
    });

    setCharOffsets(nextOffsets);
  };

  const handleMouseLeave = () => {
    setCharOffsets(Array(text.length).fill({ y: 0, skew: 0 }));
  };

  let globalIdx = 0;

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`inline-flex flex-wrap gap-x-[0.25em] gap-y-[0.1em] select-none ${className}`}
    >
      {words.map((word, wordIdx) => {
        const color = wordColors && wordColors.length > 0 ? wordColors[wordIdx % wordColors.length] : undefined;

        return (
          <span key={wordIdx} className="inline-block whitespace-nowrap">
            {word.split('').map((char, charIdx) => {
              const currentIdx = globalIdx++;
              const offset = charOffsets[currentIdx] || { y: 0, skew: 0 };

              return (
                <CharacterSpan
                  key={charIdx}
                  ref={(el) => {
                    charRefs.current[currentIdx] = el;
                  }}
                  char={char}
                  color={color}
                  targetY={offset.y}
                  targetSkew={offset.skew}
                />
              );
            })}
          </span>
        );
      })}
    </div>
  );
};

interface CharacterSpanProps {
  char: string;
  color?: string;
  targetY: number;
  targetSkew: number;
}

const CharacterSpan = React.forwardRef<HTMLSpanElement, CharacterSpanProps>(
  ({ char, color, targetY, targetSkew }, ref) => {
    const springY = useSpring(targetY, { stiffness: 150, damping: 15 });
    const springSkew = useSpring(targetSkew, { stiffness: 150, damping: 15 });

    useEffect(() => {
      springY.set(targetY);
      springSkew.set(targetSkew);
    }, [targetY, targetSkew, springY, springSkew]);

    return (
      <motion.span
        ref={ref}
        style={{
          y: springY,
          skewY: springSkew,
          color: color || 'inherit',
        }}
        className="inline-block transition-colors"
      >
        {char}
      </motion.span>
    );
  }
);

CharacterSpan.displayName = 'CharacterSpan';
