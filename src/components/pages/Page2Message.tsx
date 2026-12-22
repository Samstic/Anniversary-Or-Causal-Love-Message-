import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Heart, ArrowRight } from 'lucide-react';
import { LoveLetterContent } from '../../types';
import { soundEngine } from '../../lib/soundEngine';

interface Page2MessageProps {
  content: LoveLetterContent;
  onGoToReply: () => void;
}

export const Page2Message: React.FC<Page2MessageProps> = ({
  content,
  onGoToReply,
}) => {
  const [liked, setLiked] = useState<boolean>(() => {
    try {
      return localStorage.getItem('aetheria_letter_saved') === 'true';
    } catch {
      return false;
    }
  });

  const handleToggleLike = () => {
    const next = !liked;
    setLiked(next);
    try {
      localStorage.setItem('aetheria_letter_saved', String(next));
    } catch {
      // ignore storage errors
    }
    if (next) {
      soundEngine.playRomanticBloom();
      soundEngine.triggerHaptic('success');
    } else {
      soundEngine.playChime(554.37);
      soundEngine.triggerHaptic('light');
    }
  };

  return (
    <section
      aria-label="The real message"
      className="w-full h-full overflow-y-auto no-scrollbar safe-content-top safe-content-bottom px-5 sm:px-8 flex flex-col items-center relative z-10"
    >
      <div className="w-full max-w-2xl mx-auto my-auto py-4">
        <motion.article
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
          className="love-surface rounded-[28px] sm:rounded-[34px] p-6 sm:p-10 md:p-12"
        >
          {/* Letter Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-6 border-b border-[#c93055]/14">
            <div>
              <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#9e2241]">
                {content.messageKicker}
              </p>
              <h2 className="mt-2 font-serif text-[clamp(1.85rem,4.5vw,2.75rem)] font-semibold leading-[1.12] text-[#3d1520]">
                {content.messageTitle}
              </h2>
            </div>

            <button
              type="button"
              onClick={handleToggleLike}
              aria-pressed={liked}
              className={`self-start sm:self-auto min-h-[44px] px-4 rounded-full text-xs font-medium flex items-center gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                liked
                  ? 'bg-[#e04f6f]/15 text-[#9e2241] ring-1 ring-[#e04f6f]/35'
                  : 'bg-white/60 text-[#6a2a3a] hover:bg-white/90'
              }`}
            >
              <Heart
                className={`w-4 h-4 transition-transform ${
                  liked ? 'fill-[#e04f6f] text-[#e04f6f] scale-110' : ''
                }`}
              />
              <span>{liked ? 'Saved in Heart' : 'Keep This'}</span>
            </button>
          </div>

          {/* Genuine Heartfelt Letter Prose */}
          <div className="mt-7 space-y-5 text-left">
            <p className="font-serif italic text-xl sm:text-2xl text-[#9e2241] font-medium">
              {content.messageGreeting}
            </p>

            {content.messageParagraphs.map((para, idx) => (
              <motion.p
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.55,
                  delay: 0.1 + idx * 0.09,
                  ease: 'easeOut',
                }}
                className="text-[15.5px] sm:text-[17px] leading-[1.78] text-[#451b26] font-normal"
              >
                {para}
              </motion.p>
            ))}

            <p className="pt-2 font-serif italic text-lg sm:text-xl text-[#7a2439] leading-relaxed">
              {content.messageClosing}
            </p>
          </div>

          {/* Signature & CTA Footer */}
          <div className="mt-9 pt-6 border-t border-[#c93055]/14 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <p className="font-script text-3xl sm:text-4xl text-[#9e2241] leading-none">
                {content.senderSignature}
              </p>
              <p className="mt-1.5 text-xs text-[#7a3e4d]">
                Written slowly, meant completely.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playChime(739.99);
                soundEngine.triggerHaptic('medium');
                onGoToReply();
              }}
              className="love-primary-btn min-h-[50px] px-7 rounded-full font-medium text-sm sm:text-[15px] flex items-center justify-center gap-2.5 transition-transform hover:scale-[1.03] active:scale-[0.97] w-full sm:w-auto whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{content.messageButton}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </motion.article>
      </div>
    </section>
  );
};
