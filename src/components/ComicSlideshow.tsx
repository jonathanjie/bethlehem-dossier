import React, { useEffect, useState } from "react";
import { STORY_DECKS } from "../../shared/puzzleData";
import type { StorySlideState } from "../../shared/types";

interface Props {
  slideState: StorySlideState;
  onPrev: () => void;
  onNext: () => void;
  onDismiss: () => void;
}

export const ComicSlideshow: React.FC<Props> = ({ slideState, onPrev, onNext, onDismiss }) => {
  const slides = STORY_DECKS[slideState.deckId];
  const current = slides[Math.min(slideState.index, slides.length - 1)];
  const isLast = slideState.index >= slides.length - 1;
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [current.image]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "Enter") {
        e.preventDefault();
        onNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        onPrev();
      } else if (e.key === "Escape") {
        e.preventDefault();
        onDismiss();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onNext, onPrev, onDismiss]);

  return (
    <div className="panel-reveal mx-auto flex max-w-5xl flex-col gap-4">
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border-2 border-amber-500/50 bg-[#0F0B08] shadow-2xl">
        {!imgFailed ? (
          <img
            key={current.image}
            src={current.image}
            alt={current.title}
            onError={() => setImgFailed(true)}
            className="comic-ken-burns h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#231511] via-[#151118] to-[#0B1220] p-8 text-center">
            <div className="rounded-full border border-amber-500/40 px-4 py-1 font-mono text-xs uppercase tracking-widest text-amber-300">
              Illustrated Panel · {current.title}
            </div>
            <p className="mt-4 max-w-xl font-serif text-xl italic text-amber-100/80">
              {current.caption}
            </p>
          </div>
        )}

        {/* Comic panel dark gradient scrim for crisp readable captions */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/45" />

        {/* Top-left graphic novel location stamp */}
        <div className="absolute left-5 top-4 flex items-center gap-3">
          <span className="border border-amber-400/60 bg-black/80 px-3 py-1 font-mono text-xs font-bold uppercase tracking-[0.2em] text-amber-300 shadow">
            {current.location}
          </span>
        </div>

        {/* Top-right panel counter */}
        <div className="absolute right-5 top-4 flex items-center gap-2">
          {slides.map((_, idx) => (
            <span
              key={idx}
              className={`h-2.5 rounded-full transition-all ${
                idx === slideState.index ? "w-7 bg-amber-400" : "w-2.5 bg-stone-500/70"
              }`}
            />
          ))}
        </div>

        {/* Bottom narration caption box */}
        <div className="absolute inset-x-5 bottom-5 rounded-xl border border-amber-500/40 bg-[#140F0C]/90 px-6 py-4 backdrop-blur-sm">
          <div className="font-serif text-xs font-bold uppercase tracking-[0.18em] text-amber-400">
            {current.title}
          </div>
          <p className="mt-1 font-serif text-xl leading-snug text-[#FAF3E3] md:text-2xl">
            {current.caption}
          </p>
        </div>
      </div>

      {/* Host Slideshow Controls */}
      <div className="flex items-center justify-between rounded-xl border border-amber-500/30 bg-black/45 px-5 py-3">
        <button
          onClick={onPrev}
          disabled={slideState.index === 0}
          className="rounded-lg border border-stone-600 px-4 py-2 text-sm font-bold text-stone-200 hover:bg-stone-800 disabled:opacity-35"
        >
          ← Prev Panel
        </button>

        <div className="text-xs font-mono uppercase tracking-widest text-amber-300/80">
          Panel {slideState.index + 1} of {slides.length} · Arrow Keys / Enter
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onDismiss}
            className="rounded-lg border border-stone-700 px-3 py-2 text-xs font-bold uppercase tracking-wider text-stone-400 hover:text-white"
          >
            Skip
          </button>
          <button
            onClick={onNext}
            className="rounded-lg bg-amber-500 px-5 py-2 text-sm font-bold uppercase tracking-wider text-black hover:bg-amber-400"
          >
            {isLast ? "Continue to Desk →" : "Next Panel →"}
          </button>
        </div>
      </div>
    </div>
  );
};
