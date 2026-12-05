import React, { useEffect, useState } from "react";
import { STORY_DECKS } from "../../shared/puzzleData";
import type { StorySlideState } from "../../shared/types";
import { SlideAtmosphereOverlay } from "./art/SlideAtmosphereOverlay";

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
      <div className="riso-card relative aspect-video w-full overflow-hidden rounded-2xl border-2 border-[#E5A024] bg-[#060D18]">
        {!imgFailed ? (
          <img
            key={current.image}
            src={current.image}
            alt={current.title}
            onError={() => setImgFailed(true)}
            className="comic-ken-burns h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#12213A] via-[#0B1628] to-[#060D18] p-8 text-center">
            <div className="border border-[#E5A024] bg-[#060D18] px-4 py-1 font-mono text-xs uppercase tracking-widest text-[#E5A024]">
              Case Dossier · {current.title}
            </div>
            <p className="mt-4 max-w-xl font-serif text-xl italic text-[#F4E7CE]/90">
              {current.caption}
            </p>
          </div>
        )}

        {/* Transparent animated SVG atmosphere + subtle risograph print grain */}
        <SlideAtmosphereOverlay imagePath={current.image} />
        <div className="riso-grain pointer-events-none absolute inset-0" />

        {/* Graphic vignette scrim for caption contrast */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060D18]/92 via-transparent to-[#060D18]/35" />

        {/* Top-left graphic espionage location stamp */}
        <div className="absolute left-5 top-4 flex items-center gap-2">
          <span className="border-2 border-[#E5A024] bg-[#0B1628]/95 px-3 py-1 font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#F4E7CE] shadow-[3px_3px_0_#B8282E]">
            {current.location}
          </span>
        </div>

        {/* Top-right panel counter */}
        <div className="absolute right-5 top-4 flex items-center gap-2 rounded-full border border-[#E5A024]/40 bg-[#060D18]/80 px-3 py-1.5">
          {slides.map((_, idx) => (
            <span
              key={idx}
              className={`h-2.5 rounded-full transition-all ${
                idx === slideState.index ? "w-7 bg-[#E5A024]" : "w-2.5 bg-[#F4E7CE]/35"
              }`}
            />
          ))}
        </div>

        {/* Bottom narration caption box */}
        <div className="absolute inset-x-5 bottom-5 rounded-xl border-2 border-[#E5A024]/70 bg-[#0B1628]/92 px-6 py-4 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 bg-[#B8282E]" />
            <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#E5A024]">
              {current.title}
            </span>
          </div>
          <p className="mt-1 font-serif text-xl leading-snug text-[#F4E7CE] md:text-2xl">
            {current.caption}
          </p>
        </div>
      </div>

      {/* Host Slideshow Controls */}
      <div className="riso-card flex items-center justify-between rounded-xl border-2 border-[#E5A024]/40 bg-[#12213A] px-5 py-3">
        <button
          onClick={onPrev}
          disabled={slideState.index === 0}
          className="rounded-lg border border-[#F4E7CE]/30 px-4 py-2 text-sm font-bold text-[#F4E7CE] hover:bg-[#0B1628] disabled:opacity-35"
        >
          ← Prev Panel
        </button>

        <div className="font-mono text-xs uppercase tracking-widest text-[#E5A024]">
          Panel {slideState.index + 1} of {slides.length} · Arrow Keys / Enter
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onDismiss}
            className="rounded-lg border border-[#F4E7CE]/25 px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#DFCFAF] hover:text-white"
          >
            Skip
          </button>
          <button
            onClick={onNext}
            className="rounded-lg bg-[#E5A024] px-5 py-2 text-sm font-bold uppercase tracking-wider text-[#060D18] hover:bg-[#F7C65E]"
          >
            {isLast ? "Continue to Desk →" : "Next Panel →"}
          </button>
        </div>
      </div>
    </div>
  );
};
