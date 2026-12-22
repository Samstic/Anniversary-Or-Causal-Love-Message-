import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { HeartParticle, PageIndex } from '../types';

interface ParticleEngineProps {
  currentPage: PageIndex;
}

const PAGE_BACKDROPS: Record<PageIndex, string> = {
  0: 'radial-gradient(circle at 18% 18%, rgba(255, 168, 190, 0.72), transparent 52%), radial-gradient(circle at 82% 24%, rgba(244, 114, 148, 0.34), transparent 48%), radial-gradient(circle at 50% 88%, rgba(255, 206, 217, 0.85), transparent 56%), linear-gradient(155deg, #fff1f4 0%, #ffd9e2 48%, #f9c2d1 100%)',
  1: 'radial-gradient(circle at 78% 15%, rgba(255, 179, 196, 0.65), transparent 50%), radial-gradient(circle at 15% 75%, rgba(235, 108, 141, 0.28), transparent 52%), radial-gradient(circle at 50% 50%, rgba(255, 240, 243, 0.9), transparent 60%), linear-gradient(160deg, #fff4f6 0%, #ffe0e8 50%, #f8c8d6 100%)',
  2: 'radial-gradient(circle at 22% 20%, rgba(248, 134, 162, 0.42), transparent 50%), radial-gradient(circle at 82% 76%, rgba(255, 188, 204, 0.68), transparent 54%), radial-gradient(circle at 52% 10%, rgba(255, 224, 232, 0.72), transparent 52%), linear-gradient(165deg, #ffe8ee 0%, #fccfd9 48%, #f4b7c7 100%)',
};

const HEART_COLORS = [
  '#e04f6f',
  '#f0718d',
  '#c9385a',
  '#ff8fa7',
  '#e86c88',
  '#ffffff',
];

export const ParticleEngine: React.FC<ParticleEngineProps> = ({ currentPage }) => {
  const particles = useMemo<HeartParticle[]>(() => {
    const items: HeartParticle[] = [];
    const total = 34;

    for (let i = 0; i < total; i++) {
      const mod = i % 7;
      const kind: HeartParticle['kind'] =
        mod === 0 || mod === 2 || mod === 4
          ? 'heart'
          : mod === 1 || mod === 5
          ? 'outline-heart'
          : mod === 3
          ? 'petal'
          : 'glow';

      items.push({
        id: i,
        kind,
        x: (i * 29.7 + 4) % 94,
        size:
          kind === 'glow'
            ? 24 + (i % 5) * 10
            : kind === 'heart'
            ? 14 + (i % 5) * 6
            : kind === 'outline-heart'
            ? 18 + (i % 4) * 7
            : 12 + (i % 4) * 4,
        duration: 13 + (i % 8) * 2.4,
        delay: -((i * 1.9) % 16),
        driftX: (i % 2 === 0 ? 1 : -1) * (16 + (i % 4) * 10),
        opacity:
          kind === 'glow'
            ? 0.32 + (i % 3) * 0.08
            : kind === 'heart'
            ? 0.24 + (i % 4) * 0.09
            : 0.28 + (i % 3) * 0.09,
        color: HEART_COLORS[i % HEART_COLORS.length],
        rotateStart: (i * 23) % 36 - 18,
        rotateEnd: ((i * 23) % 36 - 18) + (i % 2 === 0 ? 28 : -28),
      });
    }
    return items;
  }, []);

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
      aria-hidden="true"
    >
      {/* Rich animated love-colored gradient canvas */}
      <motion.div
        className="absolute inset-0"
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, ease: 'easeInOut' }}
        style={{ background: PAGE_BACKDROPS[currentPage] }}
      />

      {/* Soft ambient light halos */}
      <div className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-[#ff9cb4]/35 blur-3xl animate-love-glow" />
      <div
        className="absolute -bottom-28 -right-24 w-[480px] h-[480px] rounded-full bg-[#e85d75]/22 blur-3xl animate-love-glow"
        style={{ animationDelay: '1.8s' }}
      />

      {/* Gently ascending floating hearts, outlines, petals, and soft glows */}
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute bottom-[-80px] will-change-transform"
          style={{
            left: `${p.x}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            color: p.color,
          }}
          initial={{
            y: 0,
            x: 0,
            rotate: p.rotateStart,
            opacity: 0,
          }}
          animate={{
            y: [0, -1250],
            x: [0, p.driftX, -p.driftX * 0.5, 0],
            rotate: [p.rotateStart, p.rotateEnd],
            opacity: [0, p.opacity, p.opacity, 0],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: 'linear',
          }}
        >
          {p.kind === 'heart' && (
            <svg viewBox="0 0 24 24" className="w-full h-full drop-shadow-sm">
              <path
                d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                fill="currentColor"
              />
            </svg>
          )}

          {p.kind === 'outline-heart' && (
            <svg viewBox="0 0 24 24" className="w-full h-full">
              <path
                d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              />
            </svg>
          )}

          {p.kind === 'petal' && (
            <svg viewBox="0 0 24 24" className="w-full h-full">
              <path
                d="M12 2C7 6.5 5 13 12 22C19 13 17 6.5 12 2Z"
                fill="currentColor"
              />
            </svg>
          )}

          {p.kind === 'glow' && (
            <div
              className="w-full h-full rounded-full blur-md"
              style={{ backgroundColor: p.color }}
            />
          )}
        </motion.div>
      ))}
    </div>
  );
};
