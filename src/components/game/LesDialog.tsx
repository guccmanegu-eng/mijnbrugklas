import { useEffect, useMemo, useState } from "react";
import { SCHEDULE, SUBJECTS, type MiniGameDef } from "@/lib/game/data";
import type { MiniResult } from "@/lib/game/events";
import {
  LETTER_VAKKEN,
  LO_ZONDER_GYMTAS,
  LO_ZONDER_GYMTAS_MAX,
  cijferVan,
  docentReactie,
  fmtCijfer,
  lesOpdracht,
  letterVan,
} from "@/lib/game/lessen";
import { snd } from "@/lib/game/sound";
import { useGame } from "@/lib/game/state";
import { cn } from "@/lib/utils";
import { BigButton, Card } from "./bits";
import { Koppel, Snel, Sorteer, Volgorde } from "./MiniGame";
import { GameHost } from "./minigames";
import { Mediatheek } from "./minigames/Mediatheek";
import { Pionnen } from "./minigames/Pionnen";
import { Spreker } from "./Spreker";

/* ========================================================================
 * Lesopdracht: zodra je in het lokaal bent, begint de les.
 * De docent legt uit wat je gaat doen, jij doet de opdracht en je krijgt
 * een cijfer (zoals in Magister). Pas daarna kun je door naar de volgende les.
 * ===================================================================== */

type Fase = "uitleg" | "spel" | "klaar";

export function LesDialog() {
  const { state, dispatch } = useGame();
  const open = state.openLes;
  const opdracht = open ? lesOpdracht(open.dag, open.lesIndex, state.week) : null;
  const les = open ? SCHEDULE[open.dag]?.[open.lesIndex] : undefined;
  const geenGymtas = opdracht?.vak === "lo" && !state.backpack.includes(SUBJECTS.lo.item);
  const def = geenGymtas ? LO_ZONDER_GYMTAS : opdracht;
  const sleutel = open ? `${open.dag}-${open.lesIndex}` : "";

  // de docent reageert op hoe je binnenkwam (één keer per les bepalen)
  const reactie = useMemo(
    () => (def && def.uitleg.length > 0 ? docentReactie(state, def) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- alleen bij een nieuwe les
    [sleutel],
  );
  const [fase, setFase] = useState<Fase>("uitleg");
  const [res, setRes] = useState<MiniResult | null>(null);

  useEffect(() => {
    if (!sleutel) return;
    setFase(def && def.uitleg.length === 0 ? "spel" : "uitleg");
    setRes(null);
    snd.bel();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- alleen bij een nieuwe les
  }, [sleutel]);

  // tijdens het spel niet per ongeluk de pagina laten scrollen met pijltjes/spatie
  useEffect(() => {
    if (fase !== "spel") return;
    const h = (e: KeyboardEvent) => {
      if (
        ["ArrowUp", "ArrowDown", " "].includes(e.key) &&
        (e.target as HTMLElement)?.tagName !== "INPUT"
      )
        e.preventDefault();
    };
    window.addEventListener("keydown", h, { passive: false });
    return () => window.removeEventListener("keydown", h);
  }, [fase]);

  if (!open || !def || !les) return null;

  const vak = SUBJECTS[def.vak];
  const score = res ? (geenGymtas ? Math.min(res.score, LO_ZONDER_GYMTAS_MAX) : res.score) : 0;
  const letter = LETTER_VAKKEN.has(def.vak);
  const cijfer = cijferVan(score);
  const voldoende = letter ? letterVan(score) !== "o" : cijfer >= 5.5;

  const klaar = (r: MiniResult) => {
    setRes(r);
    setFase("klaar");
  };

  return (
    <div
      className="fixed inset-0 z-[55] flex items-end justify-center bg-ink/55 p-0 backdrop-blur-sm sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={`Les ${vak.naam}`}
    >
      <Card
        className={cn(
          "max-h-[96vh] w-full overflow-y-auto rounded-b-none sm:rounded-3xl",
          fase === "spel" ? "max-w-3xl" : "max-w-lg",
        )}
      >
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-3xl">
            {vak.icon}
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-muted-foreground">
              📖 {les.tijd} · {open.lesIndex + 1}e uur · {state.currentLokaal}
            </p>
            <h2 className="truncate text-xl font-extrabold">{vak.roosterNaam}</h2>
            <p className="text-sm font-semibold text-muted-foreground">{def.titel}</p>
          </div>
        </div>

        {geenGymtas && fase === "uitleg" ? (
          <p className="mb-3 rounded-2xl bg-rose/12 px-3 py-2 text-sm font-semibold text-rose">
            👟 Je gymtas zit niet in je rugzak!
          </p>
        ) : null}

        {fase === "uitleg" ? (
          <>
            <Spreker
              emoji={def.emoji}
              naam={def.docent}
              zinnen={[...reactie, ...def.uitleg]}
              knop="✏️ Aan de slag"
              onKlaar={() => setFase("spel")}
            />
            <button
              type="button"
              onClick={() => dispatch({ type: "LES_KLAAR", score: 0 })}
              className="mt-3 w-full text-center text-xs font-semibold text-muted-foreground hover:underline"
            >
              Niet meedoen (dan krijg je een {letter ? "o" : "1,0"})
            </button>
          </>
        ) : null}

        {fase === "spel" ? (
          def.soort === "mini" ? (
            <LesMini game={def.game} onKlaar={klaar} />
          ) : def.soort === "mediatheek" ? (
            <Mediatheek onKlaar={klaar} />
          ) : def.soort === "pionnen" ? (
            <Pionnen onKlaar={klaar} />
          ) : (
            <GameHost game="penalty" onKlaar={klaar} />
          )
        ) : null}

        {fase === "klaar" && res ? (
          <div className="animate-pop-in text-center">
            <p className="text-sm font-semibold text-muted-foreground">{res.tekst}</p>
            <div
              className={cn(
                "mx-auto mt-4 flex h-28 w-28 flex-col items-center justify-center rounded-3xl border-4",
                voldoende ? "border-mint bg-mint/10 text-mint" : "border-rose bg-rose/10 text-rose",
              )}
            >
              <span className="text-4xl font-extrabold tabular-nums">
                {letter ? letterVan(score) : fmtCijfer(cijfer)}
              </span>
              <span className="text-[11px] font-bold">x1.0</span>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              📊 {vak.afk} · {def.omschrijving}
            </p>
            {geenGymtas ? (
              <p className="mt-2 text-xs font-semibold text-rose">
                Zonder gymtas kon je niet hoger halen. Pak hem vanavond in!
              </p>
            ) : null}
            <BigButton className="mt-5" onClick={() => dispatch({ type: "LES_KLAAR", score })}>
              ✅ Les afronden
            </BigButton>
          </div>
        ) : null}
      </Card>
    </div>
  );
}

function LesMini({ game, onKlaar }: { game: MiniGameDef; onKlaar: (r: MiniResult) => void }) {
  return (
    <div>
      <h3 className="text-lg font-bold">🎮 {game.titel}</h3>
      <p className="mb-4 text-sm text-muted-foreground">{game.uitleg}</p>
      {game.type === "koppel" ? (
        <Koppel paren={game.paren} onKlaar={onKlaar} />
      ) : game.type === "snel" ? (
        <Snel sommen={game.sommen} seconden={game.seconden} onKlaar={onKlaar} />
      ) : game.type === "sorteer" ? (
        <Sorteer
          bakken={game.bakken}
          items={game.items}
          seconden={game.seconden}
          onKlaar={onKlaar}
        />
      ) : (
        <Volgorde items={game.items} onKlaar={onKlaar} />
      )}
    </div>
  );
}
