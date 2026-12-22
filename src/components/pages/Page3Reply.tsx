import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Send, Check, Copy, Edit3 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { LoveLetterContent, SavedReply } from '../../types';
import { soundEngine } from '../../lib/soundEngine';

interface Page3ReplyProps {
  content: LoveLetterContent;
  onBackToMessage: () => void;
}

const STORAGE_KEY = 'aetheria_honest_reply_v1';

export const Page3Reply: React.FC<Page3ReplyProps> = ({
  content,
  onBackToMessage,
}) => {
  const [savedReply, setSavedReply] = useState<SavedReply | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedReply) : null;
    } catch {
      return null;
    }
  });

  const [selectedFeeling, setSelectedFeeling] = useState<string>(
    savedReply?.feeling || content.feelingOptions[0]
  );
  const [message, setMessage] = useState<string>(savedReply?.message || '');
  const [isEditing, setIsEditing] = useState<boolean>(!savedReply);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  const fireLoveCelebration = () => {
    try {
      const colors = ['#e04f6f', '#ff8fa7', '#ffd1dc', '#b8294c', '#ffffff'];
      confetti({
        particleCount: 70,
        spread: 75,
        origin: { y: 0.6 },
        colors,
        disableForReducedMotion: true,
      });
      window.setTimeout(() => {
        confetti({
          particleCount: 40,
          angle: 60,
          spread: 55,
          origin: { x: 0.05, y: 0.65 },
          colors,
          disableForReducedMotion: true,
        });
        confetti({
          particleCount: 40,
          angle: 120,
          spread: 55,
          origin: { x: 0.95, y: 0.65 },
          colors,
          disableForReducedMotion: true,
        });
      }, 260);
    } catch {
      // ignore if canvas unavailable
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) {
      setErrorMsg('Please write at least a few words from your heart before sending.');
      soundEngine.triggerHaptic('light');
      return;
    }

    setErrorMsg('');
    const record: SavedReply = {
      feeling: selectedFeeling,
      message: trimmed,
      sentAt: new Date().toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
    };

    setSavedReply(record);
    setIsEditing(false);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    } catch {
      // ignore storage errors
    }

    soundEngine.playRomanticBloom();
    soundEngine.triggerHaptic('success');
    fireLoveCelebration();
  };

  const handleCopy = async () => {
    if (!savedReply) return;
    const text = `Feeling: ${savedReply.feeling}\n\n"${savedReply.message}"`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      soundEngine.playChime(739.99);
      soundEngine.triggerHaptic('light');
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      aria-label="Your honest reply"
      className="w-full h-full overflow-y-auto no-scrollbar safe-content-top safe-content-bottom px-5 sm:px-8 flex flex-col items-center relative z-10"
    >
      <div className="w-full max-w-xl mx-auto my-auto py-4">
        <AnimatePresence mode="wait">
          {isEditing ? (
            <motion.form
              key="reply-form"
              onSubmit={handleSubmit}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="love-surface rounded-[28px] sm:rounded-[34px] p-6 sm:p-10 space-y-6"
            >
              <div>
                <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#9e2241]">
                  {content.replyKicker}
                </p>
                <h2
                  className="mt-2 font-serif text-[clamp(1.85rem,4.5vw,2.65rem)] font-semibold leading-[1.12] text-[#3d1520]"
                  style={{ textWrap: 'balance' }}
                >
                  {content.replyTitle}
                </h2>
                <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#642636]">
                  {content.replySubtitle}
                </p>
              </div>

              {/* Interactive feeling selector buttons */}
              <div className="space-y-2.5">
                <span className="text-xs font-medium text-[#7a3e4d] block">
                  How did reading that make you feel?
                </span>
                <div className="flex flex-wrap gap-2">
                  {content.feelingOptions.map((option) => {
                    const active = selectedFeeling === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setSelectedFeeling(option);
                          soundEngine.playChime(622.25);
                          soundEngine.triggerHaptic('light');
                        }}
                        className={`min-h-[42px] px-4 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                          active
                            ? 'bg-[#b8294c] text-[#fff8fa] shadow-md shadow-[#b8294c]/25'
                            : 'bg-white/65 text-[#5a1929] hover:bg-white/95 border border-[#c93055]/15'
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Spacious honest reply textarea */}
              <div className="space-y-2">
                <label
                  htmlFor="honest-reply-input"
                  className="text-xs font-medium text-[#7a3e4d] block"
                >
                  Your honest words
                </label>
                <textarea
                  id="honest-reply-input"
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  rows={5}
                  placeholder={content.replyPlaceholder}
                  className="w-full rounded-2xl bg-white/80 focus:bg-white/95 border border-[#c93055]/20 focus:border-[#d83b5f] focus:ring-4 focus:ring-[#e04f6f]/15 outline-none p-4 sm:p-5 text-[15.5px] leading-relaxed text-[#3d1520] placeholder-[#9c6371] resize-none transition-all select-text"
                />
                <div className="flex items-center justify-between text-xs text-[#8f4c5d] min-h-[18px]">
                  <span className="text-[#b8294c] font-medium">{errorMsg}</span>
                  <span className="tabular-nums shrink-0">{message.length} characters</span>
                </div>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                className="love-primary-btn w-full min-h-[54px] px-6 rounded-full font-medium text-sm sm:text-base flex items-center justify-center gap-2.5 transition-transform hover:scale-[1.015] active:scale-[0.98] cursor-pointer"
              >
                <Heart className="w-4 h-4 fill-current shrink-0" />
                <span>{content.replyButton}</span>
                <Send className="w-4 h-4 shrink-0" />
              </button>
            </motion.form>
          ) : (
            <motion.div
              key="reply-confirmation"
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              className="love-surface rounded-[28px] sm:rounded-[34px] p-7 sm:p-10 text-center space-y-6"
            >
              <div className="mx-auto w-20 h-20 rounded-full bg-gradient-to-tr from-[#e04f6f] to-[#ff8fa7] flex items-center justify-center shadow-lg shadow-[#e04f6f]/30">
                <motion.span
                  animate={{ scale: [1, 1.16, 1] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <Heart className="w-10 h-10 text-white fill-white" />
                </motion.span>
              </div>

              <div>
                <h2 className="font-serif text-[clamp(1.9rem,4.5vw,2.65rem)] font-semibold leading-tight text-[#3d1520]">
                  {content.confirmationTitle}
                </h2>
                <p className="mt-2.5 text-sm sm:text-[15px] text-[#642636] leading-relaxed max-w-md mx-auto">
                  {content.confirmationSubtitle}
                </p>
              </div>

              {savedReply && (
                <div className="text-left rounded-2xl bg-white/75 border border-[#c93055]/15 p-5 sm:p-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#8f2d47]">
                    <span className="font-medium">{savedReply.feeling}</span>
                    <span>{savedReply.sentAt}</span>
                  </div>
                  <p className="font-serif italic text-lg sm:text-xl text-[#3d1520] leading-relaxed whitespace-pre-wrap">
                    &ldquo;{savedReply.message}&rdquo;
                  </p>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="love-primary-btn min-h-[48px] px-6 rounded-full text-sm font-medium flex items-center justify-center gap-2 transition-transform hover:scale-[1.02] active:scale-[0.97] w-full sm:w-auto cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Reply Copied' : 'Copy My Reply'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playChime(554.37);
                    setIsEditing(true);
                  }}
                  className="love-surface-soft min-h-[48px] px-6 rounded-full text-sm font-medium text-[#5a1929] hover:bg-white/90 flex items-center justify-center gap-2 transition-all w-full sm:w-auto cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>Edit Reply</span>
                </button>
              </div>

              <button
                type="button"
                onClick={onBackToMessage}
                className="text-xs font-medium text-[#8f2d47] hover:text-[#5a1929] underline underline-offset-4 cursor-pointer min-h-[44px] inline-flex items-center"
              >
                Read the letter again
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
