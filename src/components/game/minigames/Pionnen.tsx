import { useEffect, useMemo, useRef, useState } from "react";
import { snd } from "@/lib/game/sound";
import { cn } from "@/lib/utils";
import { Hud, HudPill, clamp01, type GameProps } from "./kit";

/* ========================================================================
 * Pionnenrace (LO): tik de pionnen aan van 1 t/m 10, zo snel mogelijk.
 * Een verkeerde pion kost 2 seconden straftijd.
 * ===================================================================== */

const AANTAL = 10;
const STRAF = 2;

type Pion = { n: number; x: number; y: number };

function maakPionnen(): Pion[] {
  const uit: Pion[] = [];
  let poging = 0;
  while (uit.length < AANTAL && poging < 2000) {
    poging++;
    const x = 8 + Math.random() * 84;
    const y = 12 + Math.random() * 76;
    // niet te dicht op elkaar
    if (uit.some((p) => Math.hypot(p.x - x, (p.y - y) * 0.6) < 13)) continue;
    uit.push({ n: uit.length + 1, x, y });
  }
  return uit;
}

export function Pionnen({ onKlaar }: GameProps) {
  const pionnen = useMemo(maakPionnen, []);
  const [volgende, setVolgende] = useState(1);
  const [fout, setFout] = useState<number | null>(null);
  const [straf, setStraf] = useState(0);
  const [tijd, setTijd] = useState(0);
  const start = useRef<number | null>(null);
  const klaar = volgende > AANTAL;
  const gemeld = useRef(false);

  useEffect(() => {
    if (klaar) return;
    const id = window.setInterval(() => {
      if (start.current !== null) setTijd((performance.now() - start.current) / 1000);
    }, 100);
    return () => window.clearInterval(id);
  }, [klaar]);

  useEffect(() => {
    if (!klaar || gemeld.current) return;
    gemeld.current = true;
    const totaal = tijd + straf;
    // 10 s of sneller = 100%, 30 s of langzamer = 20%
    const score = clamp01(1 - (Math.max(0, totaal - 10) / 20) * 0.8);
    snd.juich();
    window.setTimeout(
      () =>
        onKlaar({
          score,
          punten: Math.round(score * 100),
          tekst: `Alle pionnen in ${totaal.toFixed(1).replace(".", ",")} seconden${straf ? ` (incl. ${straf} s straf)` : ""}.`,
        }),
      700,
    );
  }, [klaar, tijd, straf, onKlaar]);

  const tik = (p: Pion) => {
    if (klaar) return;
    if (start.current === null) start.current = performance.now();
    if (p.n === volgende) {
      snd.combo(p.n);
      setVolgende(volgende + 1);
      if (p.n === AANTAL && start.current !== null)
        setTijd((performance.now() - start.current) / 1000);
    } else if (p.n > volgende) {
      snd.fout();
      setStraf((s) => s + STRAF);
      setFout(p.n);
      window.setTimeout(() => setFout(null), 400);
    }
  };

  return (
    <div>
      <Hud>
        <HudPill>
          🎯 Pion {Math.min(volgende, AANTAL)}/{AANTAL}
        </HudPill>
        <HudPill>⏱ {(tijd + straf).toFixed(1).replace(".", ",")} s</HudPill>
        {straf ? <HudPill>⚠️ +{straf} s straf</HudPill> : null}
      </Hud>
      <div
        className="relative mt-2 aspect-[16/10] w-full select-none overflow-hidden rounded-2xl border-4 border-[#a8763e] shadow-inner"
        style={{
          background:
            "repeating-linear-gradient(90deg, #d9a866 0 38px, #cf9c5a 38px 40px), #d9a866",
        }}
      >
        {/* lijnen van de gymzaal */}
        <div className="pointer-events-none absolute inset-3 rounded-sm border-2 border-white/70" />
        <div className="pointer-events-none absolute inset-y-3 left-1/2 w-0.5 bg-white/70" />
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/70" />
        {start.current === null && !klaar ? (
          <p className="pointer-events-none absolute inset-x-0 top-2 text-center text-sm font-extrabold text-white drop-shadow">
            Tik op pion 1 om te starten!
          </p>
        ) : null}
        {pionnen.map((p) => {
          const gehad = p.n < volgende;
          return (
            <button
              key={p.n}
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                tik(p);
              }}
              aria-label={`Pion ${p.n}`}
              className={cn(
                "absolute flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-end transition-all sm:h-14 sm:w-14",
                gehad && "scale-75 opacity-30",
                p.n === volgende && "z-10 scale-110",
                fout === p.n && "animate-shake",
              )}
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
            >
              <span
                className={cn(
                  "h-0 w-0 border-x-[16px] border-b-[30px] border-x-transparent drop-shadow sm:border-x-[18px] sm:border-b-[34px]",
                  gehad ? "border-b-mint" : "border-b-[#f07a1a]",
                )}
              />
              <span
                className={cn(
                  "absolute bottom-1 rounded-full bg-white px-1.5 text-xs font-extrabold text-ink",
                  p.n === volgende && !klaar && "ring-2 ring-brand",
                )}
              >
                {p.n}
              </span>
            </button>
          );
        })}
        {klaar ? (
          <div className="absolute inset-0 flex items-center justify-center bg-ink/30">
            <span className="animate-pop-in rounded-2xl bg-card px-5 py-3 text-xl font-extrabold">
              🏁 Klaar!
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
