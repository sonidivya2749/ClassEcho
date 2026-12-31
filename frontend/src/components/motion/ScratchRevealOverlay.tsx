import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Eye } from 'lucide-react';
import { TactileButton } from './TactileButton';

interface ScratchRevealOverlayProps {
  onRevealed?: () => void;
}

export const ScratchRevealOverlay: React.FC<ScratchRevealOverlayProps> = ({ onRevealed }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isScratchingRef = useRef(false);
  const pointsRef = useRef<{ x: number; y: number }[]>([]);
  const lastCheckTimeRef = useRef(0);
  
  const [scratchPercent, setScratchPercent] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const initCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;

      // Dark warm charcoal metallic foil surface (#131313)
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#131313';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Add realistic metallic foil gradient
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, '#1A1816');
      grad.addColorStop(0.5, '#121110');
      grad.addColorStop(1, '#0C0B0A');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Gold badge framing
      ctx.fillStyle = '#F8A114';
      ctx.font = '900 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('• CLASSECHO ACADEMIC PIPELINE •', canvas.width / 2, canvas.height / 2 - 80);

      // "UNLEASH THE POWER" in Archivo Black style
      ctx.fillStyle = '#EBECE0';
      ctx.font = '900 52px sans-serif';
      ctx.fillText('UNLEASH THE POWER', canvas.width / 2, canvas.height / 2 + 10);

      ctx.fillStyle = '#F5350A';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillText('DRAG CURSOR TO SCRATCH FOIL SURFACE', canvas.width / 2, canvas.height / 2 + 65);
    };

    initCanvas();

    // Throttled progress check every 400ms to eliminate any mouse lag
    const intervalId = setInterval(() => {
      checkScratchProgressThrottled();
    }, 400);

    window.addEventListener('resize', initCanvas);
    return () => {
      clearInterval(intervalId);
      window.removeEventListener('resize', initCanvas);
    };
  }, []);

  const addPoint = (x: number, y: number) => {
    pointsRef.current.push({ x, y });

    // Keep point buffer small for 60fps rendering
    if (pointsRef.current.length > 5) {
      pointsRef.current.shift();
    }

    renderScratchStroke();
  };

  const renderScratchStroke = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pts = pointsRef.current;
    if (pts.length < 2) return;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = 100; // Smooth 100px brush width
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Smooth quadratic curve interpolation for realistic organic scratch trails (not dots/circles)
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);

    for (let i = 1; i < pts.length - 1; i++) {
      const xc = (pts[i].x + pts[i + 1].x) / 2;
      const yc = (pts[i].y + pts[i + 1].y) / 2;
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
    }

    ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
    ctx.stroke();
  };

  const checkScratchProgressThrottled = () => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const now = Date.now();
    if (now - lastCheckTimeRef.current < 350) return;
    lastCheckTimeRef.current = now;

    // Fast sparse grid sampling (step 48px) so readback is instant
    const sampleStep = 48;
    const width = canvas.width;
    const height = canvas.height;
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;

    let cleared = 0;
    let total = 0;

    for (let y = 0; y < height; y += sampleStep) {
      for (let x = 0; x < width; x += sampleStep) {
        const idx = (y * width + x) * 4;
        if (data[idx + 3] === 0) {
          cleared++;
        }
        total++;
      }
    }

    const percent = Math.round((cleared / total) * 100);
    setScratchPercent(percent);

    if (percent > 15 && !isRevealed) {
      triggerReveal();
    }
  };

  const triggerReveal = () => {
    setIsRevealed(true);
    if (onRevealed) onRevealed();
  };

  const handleStart = (x: number, y: number) => {
    isScratchingRef.current = true;
    pointsRef.current = [{ x, y }];
    addPoint(x, y);
  };

  const handleMove = (x: number, y: number) => {
    if (isScratchingRef.current) {
      addPoint(x, y);
    }
  };

  const handleEnd = () => {
    isScratchingRef.current = false;
    pointsRef.current = [];
  };

  return (
    <AnimatePresence>
      {!isRevealed && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
          className="fixed inset-0 z-50 select-none overflow-hidden touch-none cursor-crosshair bg-transparent"
        >
          <canvas
            ref={canvasRef}
            onMouseDown={(e) => handleStart(e.clientX, e.clientY)}
            onMouseMove={(e) => handleMove(e.clientX, e.clientY)}
            onMouseUp={handleEnd}
            onMouseLeave={handleEnd}
            onTouchStart={(e) => e.touches[0] && handleStart(e.touches[0].clientX, e.touches[0].clientY)}
            onTouchMove={(e) => e.touches[0] && handleMove(e.touches[0].clientX, e.touches[0].clientY)}
            onTouchEnd={handleEnd}
            className="w-full h-full block"
          />

          {/* Top Control Bar */}
          <div className="absolute top-6 left-6 right-6 flex items-center justify-between pointer-events-auto">
            <div className="flex items-center gap-3 px-4 py-2 bg-[#EBECE0] border-2 border-[#131313] text-[#131313] text-xs font-sans font-bold shadow-[4px_4px_0px_0px_#131313] rounded-2xl">
              <Sparkles className="w-4 h-4 text-[#F5350A]" />
              <span>Scratched: {scratchPercent}%</span>
            </div>

            <TactileButton
              onClick={triggerReveal}
              className="px-5 py-2.5 bg-[#F5350A] text-[#EBECE0] font-sans font-bold text-xs hover:bg-[#131313] transition-colors border-2 border-[#131313] shadow-[4px_4px_0px_0px_#131313] flex items-center gap-2 cursor-pointer rounded-2xl"
            >
              <Eye className="w-4 h-4 text-[#F8A114]" />
              <span>Reveal Main Page</span>
            </TactileButton>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
