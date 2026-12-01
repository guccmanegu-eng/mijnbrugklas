import { useEffect, useState } from "react";
import { snd, tone } from "@/lib/game/sound";
import { cn } from "@/lib/utils";
import { BigButton } from "./bits";

/* ---------- pratende emoji met tekstballon ---------- */

export function Spreker({
  emoji,
  naam,
  zinnen,
  knop,
  onKlaar,
}: {
  emoji: string;
  naam: string;
  zinnen: string[];
  knop: string;
  onKlaar: () => void;
}) {
  const [i, setI] = useState(0);
  const [n, setN] = useState(0);
  const zin = zinnen[i] ?? "";
  const typt = n < zin.length;

  useEffect(() => {
    setN(0);
    const id = window.setInterval(() => {
      setN((x) => Math.min(x + 1, zin.length));
    }, 24);
    return () => window.clearInterval(id);
  }, [zin]);

  // "bla-bla"-geluidje tijdens het typen
  useEffect(() => {
    if (n > 0 && n < zin.length && n % 3 === 0 && zin[n] !== " ")
      tone(420 + Math.random() * 180, 0.035, "triangle", 0.025);
  }, [n, zin]);

  const verder = () => {
    if (typt) {
      setN(zin.length);
      return;
    }
    snd.klik();
    if (i < zinnen.length - 1) setI(i + 1);
    else onKlaar();
  };

  return (
    <div className="animate-pop-in">
      <div className="flex items-end gap-3 sm:gap-4">
        <div className="flex shrink-0 flex-col items-center">
          <span
            className={cn(
              "flex h-20 w-20 items-center justify-center rounded-full bg-brand/10 text-5xl sm:h-24 sm:w-24 sm:text-6xl",
              typt ? "animate-praat" : "animate-float-slow",
            )}
            aria-hidden
          >
            {emoji}
          </span>
          <span className="mt-1 text-center text-[11px] font-bold text-muted-foreground">
            {naam}
          </span>
        </div>
        <button
          type="button"
          onClick={verder}
          className="relative mb-6 min-h-[7rem] flex-1 rounded-3xl border-2 border-brand/30 bg-card p-4 text-left text-[15px] font-semibold leading-relaxed shadow-lg"
          aria-live="polite"
        >
          <span className="absolute -left-2 bottom-5 h-4 w-4 rotate-45 border-b-2 border-l-2 border-brand/30 bg-card" />
          {zin.slice(0, n)}
          {typt ? <span className="ml-0.5 inline-block w-2 animate-pulse">▍</span> : null}
        </button>
      </div>
      <div className="mt-1 flex items-center justify-between gap-3">
        <div className="flex gap-1.5">
          {zinnen.map((_, k) => (
            <span
              key={k}
              className={cn(
                "h-2 rounded-full transition-all",
                k === i ? "w-6 bg-brand" : k < i ? "w-2 bg-brand/50" : "w-2 bg-secondary",
              )}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={onKlaar}
          className="text-xs font-semibold text-muted-foreground hover:underline"
        >
          Overslaan
        </button>
      </div>
      <BigButton className="mt-3" onClick={verder}>
        {typt ? "⏩ Sneller" : i < zinnen.length - 1 ? "Volgende ›" : knop}
      </BigButton>
    </div>
  );
}

/** Korte tekstballon voor feedback. */
export function Ballon({
  emoji,
  tekst,
  tone: t,
}: {
  emoji: string;
  tekst: string;
  tone: "goed" | "fout";
}) {
  return (
    <div key={tekst} className="flex animate-pop-in items-start gap-2">
      <span className="animate-praat text-3xl">{emoji}</span>
      <p
        className={cn(
          "rounded-2xl rounded-tl-sm px-3 py-2 text-sm font-semibold",
          t === "goed" ? "bg-mint/15 text-mint" : "bg-rose/12 text-rose",
        )}
      >
        {tekst}
      </p>
    </div>
  );
}
