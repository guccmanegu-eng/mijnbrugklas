import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/game/AppShell";
import { LesDialog } from "@/components/game/LesDialog";
import { LiveEventDialog } from "@/components/game/LiveEventDialog";
import { BigButton, Card } from "@/components/game/bits";
import { useGame } from "@/lib/game/state";
import { KLASGENOTEN, vindSituatie } from "@/lib/game/klas";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/spel")({
  head: () => ({
    meta: [
      { title: "Simulatie — Brugklas" },
      {
        name: "description",
        content: "Speel je eerste schoolweek: lessen, huiswerk, planning en toets.",
      },
      { property: "og:title", content: "Simulatie — Brugklas" },
      {
        property: "og:description",
        content: "Speel je eerste schoolweek in de Brugklas-simulator.",
      },
    ],
  }),
  component: SpelLayout,
});

function SpelLayout() {
  const { state, geladen } = useGame();

  // Wacht tot een opgeslagen spel is ingeladen, anders flitst "Maak eerst je profiel" voorbij.
  if (!geladen) {
    return (
      <div
        className="flex min-h-screen items-center justify-center px-5"
        role="status"
        aria-live="polite"
      >
        <p className="animate-pulse text-sm font-semibold text-muted-foreground">
          🎒 Je rugzak wordt gepakt…
        </p>
      </div>
    );
  }

  if (!state.playerName) {
    return (
      <div className="flex min-h-screen items-center justify-center px-5">
        <Card className="max-w-sm text-center">
          <p className="text-4xl">🎒</p>
          <h1 className="mt-3 text-xl font-bold">Maak eerst je profiel</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Vul je naam in en kies je klas, dan begint je schoolweek.
          </p>
          <Link to="/profiel" className="mt-5 block">
            <BigButton>Naar profiel →</BigButton>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <AppShell>
      {/* eerst een live event, dan de lesopdracht, dan pas een keuzesituatie */}
      {state.pendingEvent ? (
        <LiveEventDialog />
      ) : state.openLes ? (
        <LesDialog />
      ) : (
        <SituationDialog />
      )}
      <Outlet />
    </AppShell>
  );
}

function SituationDialog() {
  const { state, dispatch } = useGame();
  const [gekozen, setGekozen] = useState<number | null>(null);
  const situatie = vindSituatie(state.pendingSituation);
  const klasgenoot = situatie?.klasgenoot ? KLASGENOTEN[situatie.klasgenoot] : null;
  if (!situatie) return null;

  const optie = gekozen === null ? null : situatie.opties[gekozen];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 p-0 backdrop-blur-sm sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="situatie-titel"
    >
      <Card className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-b-none sm:rounded-3xl">
        <div className="flex items-center gap-3">
          <p className="text-4xl" aria-hidden="true">
            {situatie.icon}
          </p>
          {klasgenoot ? (
            <span className="flex items-center gap-2 rounded-full bg-brand/10 py-1 pl-1 pr-3 text-sm font-bold text-brand">
              <span className="flex h-8 w-8 animate-float-slow items-center justify-center rounded-full bg-card text-xl">
                {klasgenoot.emoji}
              </span>
              {klasgenoot.naam}
            </span>
          ) : null}
        </div>
        <h2 id="situatie-titel" className="mt-2 text-xl font-bold">
          {situatie.titel}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{situatie.vraag}</p>

        <div className="mt-4 space-y-2.5">
          {situatie.opties.map((o, i) => (
            <button
              key={o.label}
              type="button"
              disabled={gekozen !== null}
              onClick={() => setGekozen(i)}
              className={cn(
                "w-full rounded-2xl border-2 px-4 py-3.5 text-left text-sm font-semibold transition-all",
                gekozen === i
                  ? o.goed
                    ? "border-mint bg-mint/12 text-mint"
                    : "border-rose bg-rose/10 text-rose"
                  : gekozen !== null
                    ? "border-border opacity-50"
                    : "border-border hover:border-brand hover:bg-brand/5",
              )}
            >
              {o.label}
            </button>
          ))}
        </div>

        {optie ? (
          <>
            <div
              className={cn(
                "mt-4 rounded-2xl p-4 text-sm",
                optie.goed ? "bg-mint/12 text-mint" : "bg-amber/15 text-amber",
              )}
            >
              <p className="font-bold">
                {optie.goed ? "✅ Goede keuze" : "💡 Denk hier eens over na"}
              </p>
              <p className="mt-1 text-foreground/80">{optie.feedback}</p>
              {klasgenoot && optie.vriendschap ? (
                <p className="mt-2 font-bold">
                  {optie.vriendschap > 0
                    ? `💚 ${klasgenoot.naam} vindt je aardiger (+${optie.vriendschap})`
                    : `💔 ${klasgenoot.naam} vindt dit niet leuk (${optie.vriendschap})`}
                </p>
              ) : null}
            </div>
            <BigButton
              className="mt-4"
              onClick={() => {
                dispatch({ type: "SITUATIE_ANTWOORD", id: situatie.id, optie: gekozen! });
                setGekozen(null);
              }}
            >
              Verder →
            </BigButton>
          </>
        ) : null}
      </Card>
    </div>
  );
}
