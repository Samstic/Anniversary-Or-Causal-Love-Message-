import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Heart, ArrowRight, Music } from 'lucide-react';
import confetti from 'canvas-confetti';
import { LoveLetterContent } from '../../types';
import { soundEngine } from '../../lib/soundEngine';

interface Page1IntroProps {
  content: LoveLetterContent;
  onOpenMessage: () => void;
  isMusicOn: boolean;
  onStartMusic: () => void;
}

export const Page1Intro: React.FC<Page1IntroProps> = ({
  content,
  onOpenMessage,
  isMusicOn,
  onStartMusic,
}) => {
  const [tapCount, setTapCount] = useState(0);

  const handleHeartTap = () => {
    setTapCount((c) => c + 1);
    soundEngine.playRomanticBloom();
    soundEngine.triggerHaptic('medium');
    try {
      confetti({
        particleCount: 22,
        spread: 60,
        origin: { y: 0.45 },
        colors: ['#e04f6f', '#ff8fa7', '#ffd6e0', '#b8294c', '#ffffff'],
        scalar: 0.9,
        disableForReducedMotion: true,
      });
    } catch {
      // ignore if canvas unavailable
    }
  };

  return (
    <section
      aria-label="Introduction"
      className="w-full h-full overflow-y-auto no-scrollbar safe-content-top safe-content-bottom px-5 sm:px-8 flex flex-col items-center justify-center relative z-10"
    >
      <div className="w-full max-w-2xl mx-auto flex flex-col items-center text-center my-auto py-4">
        {/* Quiet editorial kicker (no pill border) */}
        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="text-xs sm:text-sm font-medium tracking-[0.18em] uppercase text-[#8f2d47] mb-5"
        >
          Chapter One · {content.recipientSalutation}
        </motion.p>

        {/* Luminous floating heart centerpiece */}
        <motion.button
          type="button"
          onClick={handleHeartTap}
          aria-label="Tap heart for a burst of love"
          initial={{ opacity: 0, scale: 0.86 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.92 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          className="relative mb-8 w-36 h-36 sm:w-44 sm:h-44 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b8294c] focus-visible:ring-offset-4 focus-visible:ring-offset-transparent rounded-full"
        >
          <span className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#f78da7]/55 via-[#ffd1dc]/65 to-white/70 blur-xl animate-love-glow pointer-events-none" />
          <motion.span
            className="absolute inset-2 rounded-full border border-white/80 pointer-events-none"
            animate={{ rotate: 360 }}
            transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
          >
            <span className="block absolute -top-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#e04f6f]/75" />
          </motion.span>
          <span className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full love-surface flex items-center justify-center animate-love-float">
            <motion.span
              animate={{ scale: [1, 1.13, 1] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              className="flex items-center justify-center"
            >
              <Heart className="w-14 h-14 sm:w-16 sm:h-16 text-[#c93055] fill-[#e04f6f] drop-shadow-md" />
            </motion.span>
          </span>
        </motion.button>

        {/* Display headline */}
        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: 'easeOut' }}
          className="font-serif text-[clamp(2.35rem,6vw,4.1rem)] font-semibold leading-[1.08] tracking-tight text-[#3d1520] max-w-xl"
          style={{ textWrap: 'balance' }}
        >
          {content.introTitle}
        </motion.h1>

        {/* Warm lead copy */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: 'easeOut' }}
          className="mt-5 text-[15px] sm:text-base leading-relaxed text-[#642636] max-w-lg"
        >
          {content.introLead}
        </motion.p>

        {/* Script romantic whisper */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.32 }}
          className="mt-5 font-script text-2xl sm:text-3xl text-[#9e2241] leading-snug max-w-md"
        >
          &ldquo;{content.introQuote}&rdquo;
        </motion.p>

        {/* Primary CTA + gentle music hint */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.4, ease: 'easeOut' }}
          className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto"
        >
          <button
            type="button"
            onClick={() => {
              if (!isMusicOn) {
                onStartMusic();
              } else {
                soundEngine.playRomanticBloom();
              }
              soundEngine.triggerHaptic('medium');
              onOpenMessage();
            }}
            className="love-primary-btn min-h-[52px] px-8 rounded-full font-medium text-sm sm:text-base flex items-center justify-center gap-2.5 transition-transform hover:scale-[1.03] active:scale-[0.97] w-full sm:w-auto whitespace-nowrap cursor-pointer"
          >
            <span>{content.introButton}</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>

          {!isMusicOn && (
            <button
              type="button"
              onClick={onStartMusic}
              className="love-surface-soft min-h-[52px] px-6 rounded-full font-medium text-sm text-[#6a2135] hover:bg-white/85 flex items-center justify-center gap-2 transition-all active:scale-[0.97] w-full sm:w-auto whitespace-nowrap cursor-pointer"
            >
              <Music className="w-4 h-4 text-[#c93055] shrink-0" />
              <span>Start Love Music</span>
            </button>
          )}
        </motion.div>

        {tapCount > 0 && (
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 text-xs text-[#8f2d47]"
          >
            {tapCount === 1
              ? 'One heartbeat sent your way.'
              : `${tapCount} heartbeats sent your way.`}
          </motion.p>
        )}
      </div>
    </section>
  );
};
