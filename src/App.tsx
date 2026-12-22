/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PageIndex } from './types';
import { LOVE_LETTER_CONTENT } from './config/experienceConfig';
import { soundEngine } from './lib/soundEngine';
import { ParticleEngine } from './components/ParticleEngine';
import { NavigationControls } from './components/NavigationControls';
import { Page1Intro } from './components/pages/Page1Intro';
import { Page2Message } from './components/pages/Page2Message';
import { Page3Reply } from './components/pages/Page3Reply';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageIndex>(0);
  const [direction, setDirection] = useState<number>(1);
  const [isMusicOn, setIsMusicOn] = useState<boolean>(false);

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const goToPage = useCallback(
    (next: PageIndex) => {
      if (next === currentPage) return;
      setDirection(next > currentPage ? 1 : -1);
      setCurrentPage(next);
    },
    [currentPage]
  );

  const handleNext = useCallback(() => {
    if (currentPage < 2) {
      setDirection(1);
      setCurrentPage((prev) => (prev + 1) as PageIndex);
    }
  }, [currentPage]);

  const handlePrev = useCallback(() => {
    if (currentPage > 0) {
      setDirection(-1);
      setCurrentPage((prev) => (prev - 1) as PageIndex);
    }
  }, [currentPage]);

  const handleToggleMusic = useCallback(() => {
    const nextState = !isMusicOn;
    setIsMusicOn(nextState);
    soundEngine.setMuted(!nextState);
    soundEngine.triggerHaptic('light');
  }, [isMusicOn]);

  const handleStartMusic = useCallback(() => {
    if (!isMusicOn) {
      setIsMusicOn(true);
      soundEngine.setMuted(false);
    }
  }, [isMusicOn]);

  // Arrow-key navigation (disabled while typing inside textarea/input)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') handleNext();
      else if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev]);

  // Gentle horizontal touch swipe between the 3 pages
  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      touchStartX.current = e.touches[0].clientX;
      touchStartY.current = e.touches[0].clientY;
    }
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;

    if (Math.abs(dy) > Math.abs(dx) || Math.abs(dx) < 60) return;
    if (dx < -60) handleNext();
    else if (dx > 60) handlePrev();
  };

  // Smooth compositor-only page transitions (no multi-keyframe spring errors)
  const pageVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 44 : -44,
      opacity: 0,
      scale: 0.985,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.5,
        ease: [0.22, 1, 0.36, 1] as const,
      },
    },
    exit: (dir: number) => ({
      x: dir > 0 ? -36 : 36,
      opacity: 0,
      scale: 0.985,
      transition: {
        duration: 0.32,
        ease: 'easeInOut' as const,
      },
    }),
  };

  return (
    <main
      className="relative w-full h-[100dvh] overflow-hidden"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* Full-bleed love gradient backdrop & floating hearts */}
      <ParticleEngine currentPage={currentPage} />

      {/* Dynamic-Island-aware minimal navigation & music control */}
      <NavigationControls
        currentPage={currentPage}
        onSelectPage={goToPage}
        onNext={handleNext}
        onPrev={handlePrev}
        isMusicOn={isMusicOn}
        onToggleMusic={handleToggleMusic}
      />

      {/* Three smooth full-screen love letter pages */}
      <div className="relative w-full h-full overflow-hidden">
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={`page-${currentPage}`}
            custom={direction}
            variants={pageVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="absolute inset-0 w-full h-full"
          >
            {currentPage === 0 && (
              <Page1Intro
                content={LOVE_LETTER_CONTENT}
                onOpenMessage={handleNext}
                isMusicOn={isMusicOn}
                onStartMusic={handleStartMusic}
              />
            )}
            {currentPage === 1 && (
              <Page2Message
                content={LOVE_LETTER_CONTENT}
                onGoToReply={handleNext}
              />
            )}
            {currentPage === 2 && (
              <Page3Reply
                content={LOVE_LETTER_CONTENT}
                onBackToMessage={() => goToPage(1)}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </main>
  );
}
