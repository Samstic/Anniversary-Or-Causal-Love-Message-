import React from 'react';
import { ChevronLeft, ChevronRight, Volume2, VolumeX } from 'lucide-react';
import { PageIndex } from '../types';
import { PAGE_METAS } from '../config/experienceConfig';
import { soundEngine } from '../lib/soundEngine';

interface NavigationControlsProps {
  currentPage: PageIndex;
  onSelectPage: (page: PageIndex) => void;
  onNext: () => void;
  onPrev: () => void;
  isMusicOn: boolean;
  onToggleMusic: () => void;
}

export const NavigationControls: React.FC<NavigationControlsProps> = ({
  currentPage,
  onSelectPage,
  onNext,
  onPrev,
  isMusicOn,
  onToggleMusic,
}) => {
  const handleSelect = (idx: PageIndex) => {
    soundEngine.playChime(idx === 0 ? 554.37 : idx === 1 ? 622.25 : 739.99);
    soundEngine.triggerHaptic('light');
    onSelectPage(idx);
  };

  return (
    <>
      {/* Top Safe-Area Bar — sits gracefully below the iPhone Dynamic Island */}
      <header
        className="fixed top-0 left-0 right-0 z-40 safe-top-pad pointer-events-none"
        style={{
          paddingLeft: 'max(env(safe-area-inset-left, 0px), 18px)',
          paddingRight: 'max(env(safe-area-inset-right, 0px), 18px)',
        }}
      >
        <div className="mx-auto max-w-5xl flex items-center justify-between gap-4">
          {/* Subtle single-line wordmark */}
          <button
            type="button"
            onClick={() => handleSelect(0)}
            className="pointer-events-auto font-serif text-xl sm:text-2xl font-semibold tracking-tight text-[#5a1929] hover:text-[#9e2241] transition-colors whitespace-nowrap shrink-0 min-h-[44px] flex items-center cursor-pointer"
          >
            Aetheria
          </button>

          {/* Romantic Music Play / Mute Button */}
          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={isMusicOn ? 'Pause romantic music' : 'Play romantic music'}
            className={`pointer-events-auto min-h-[44px] px-4 rounded-full flex items-center gap-2.5 text-xs sm:text-sm font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              isMusicOn
                ? 'bg-[#9e2241] text-[#fff8fa] shadow-lg shadow-[#9e2241]/30'
                : 'love-surface-soft text-[#5a1929] hover:bg-white/85'
            }`}
          >
            {isMusicOn ? (
              <span className="flex items-end gap-[2.5px] h-3.5 w-3.5 justify-center" aria-hidden="true">
                <span className="w-[2.5px] h-full bg-current rounded-full eq-bar" style={{ animationDelay: '0s' }} />
                <span className="w-[2.5px] h-full bg-current rounded-full eq-bar" style={{ animationDelay: '0.22s' }} />
                <span className="w-[2.5px] h-full bg-current rounded-full eq-bar" style={{ animationDelay: '0.44s' }} />
              </span>
            ) : (
              <VolumeX className="w-4 h-4 shrink-0" />
            )}
            <span className="whitespace-nowrap">{isMusicOn ? 'Music On' : 'Play Music'}</span>
            {isMusicOn && <Volume2 className="w-3.5 h-3.5 opacity-80 hidden sm:inline shrink-0" />}
          </button>
        </div>
      </header>

      {/* Bottom Safe-Area 3-Page Navigation Bar */}
      <nav
        aria-label="Letter pages"
        className="fixed bottom-0 left-0 right-0 z-40 safe-bottom-pad pointer-events-none"
        style={{
          paddingLeft: 'max(env(safe-area-inset-left, 0px), 16px)',
          paddingRight: 'max(env(safe-area-inset-right, 0px), 16px)',
        }}
      >
        <div className="mx-auto max-w-md sm:max-w-lg flex items-center justify-between gap-2 pointer-events-auto love-surface rounded-full p-1.5">
          {/* Prev button */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playChime(466.16);
              soundEngine.triggerHaptic('light');
              onPrev();
            }}
            disabled={currentPage === 0}
            aria-label="Previous page"
            className={`min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center transition-all shrink-0 ${
              currentPage === 0
                ? 'opacity-30 text-[#7a3e4d] cursor-not-allowed'
                : 'text-[#5a1929] hover:bg-[#e04f6f]/12 active:scale-95 cursor-pointer'
            }`}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Three interactive page buttons */}
          <div className="flex-1 grid grid-cols-3 gap-1">
            {PAGE_METAS.map((meta) => {
              const active = meta.index === currentPage;
              return (
                <button
                  key={meta.id}
                  type="button"
                  onClick={() => handleSelect(meta.index)}
                  aria-current={active ? 'page' : undefined}
                  className={`min-h-[44px] px-2 rounded-full text-xs sm:text-[13px] font-medium transition-all whitespace-nowrap flex items-center justify-center cursor-pointer ${
                    active
                      ? 'bg-[#b8294c] text-[#fff8fa] shadow-md shadow-[#b8294c]/25'
                      : 'text-[#6a2a3a] hover:bg-[#e04f6f]/10'
                  }`}
                >
                  <span className="truncate">{meta.label}</span>
                </button>
              );
            })}
          </div>

          {/* Next button */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playChime(698.46);
              soundEngine.triggerHaptic('light');
              onNext();
            }}
            disabled={currentPage === 2}
            aria-label="Next page"
            className={`min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center transition-all shrink-0 ${
              currentPage === 2
                ? 'opacity-30 text-[#7a3e4d] cursor-not-allowed'
                : 'text-[#5a1929] hover:bg-[#e04f6f]/12 active:scale-95 cursor-pointer'
            }`}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </nav>
    </>
  );
};
