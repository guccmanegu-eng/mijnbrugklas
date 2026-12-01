import { useState } from "react";
import { MEDIATHEEK, SCHEDULE, SUBJECTS } from "@/lib/game/data";
import { snd } from "@/lib/game/sound";
import { useGame, type TussenuurKeuze } from "@/lib/game/state";
import { cn } from "@/lib/utils";
import { BigButton, Card } from "./bits";

/* ========================================================================
 * Dingen die bij een schooldag horen: je kluisje 's ochtends en tussenuren.
 * ===================================================================== */

/** Moet je nog naar je kluisje (eerste ding van de dag)? */
export function kluisNodig(s: ReturnType<typeof useGame>["state"]) {
  return s.phase === "les" && s.lessonIndex === 0 && !!s.kluis && s.kluisDag !== s.currentDag;
}

/** Is het volgende uur een tussenuur? */
export function isTussenuur(s: ReturnType<typeof useGame>["state"]) {
  return s.phase === "les" && s.uitval?.lesIndex === s.lessonIndex;
}

/* ---------- kluisje ---------- */

export function KluisKaart() {
  const { state, dispatch } = useGame();
  const [invoer, setInvoer] = useState("");
  const [fouten, setFouten] = useState(0);
  const [schud, setSchud] = useState(false);
  const [open, setOpen] = useState<null | "geen" | "agenda" | "concierge">(null);
  const [hint, setHint] = useState(false);
  if (!state.kluis) return null;
  const { nummer, code } = state.kluis;
  const heeftAgenda = state.backpack.includes("agenda");

  const druk = (c: string) => {
    if (open) return;
    snd.klik();
    if (c === "⌫") return setInvoer((x) => x.slice(0, -1));
    const nieuw = (invoer + c).slice(0, 4);
    setInvoer(nieuw);
    if (nieuw.length === 4) {
      if (nieuw === code) {
        snd.goed();
        setOpen(hint ? "agenda" : "geen");
      } else {
        snd.fout();
        setFouten((f) => f + 1);
        setSchud(true);
        window.setTimeout(() => {
          setSchud(false);
          setInvoer("");
        }, 450);
      }
    }
  };

  return (
    <Card className="border-2 border-brand/30">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        Eerst naar je kluisje
      </p>
      <h2 className="mt-1 text-xl font-bold">🔐 Kluis {nummer}</h2>
      <p className="text-sm text-muted-foreground">
        Jas en tas in je kluis, dan pas naar de les. Weet je je code nog?
      </p>

      <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        {/* het kluisdeurtje */}
        <div
          className={cn(
            "relative flex h-40 w-32 shrink-0 flex-col items-center justify-between rounded-lg border-4 border-[#34509f] p-2 shadow-lg transition-transform duration-500",
            open ? "bg-[#1f2a4d]" : "bg-[#4f6fd0]",
            schud && "animate-shake",
          )}
          style={
            open ? { transform: "perspective(400px) rotateY(-55deg)", transformOrigin: "left" } : {}
          }
        >
          <span className="rounded bg-white/90 px-2 text-xs font-extrabold text-ink">{nummer}</span>
          {open ? (
            <span className="text-3xl">🧥🎒</span>
          ) : (
            <div className="flex w-full flex-col gap-1">
              {[0, 1, 2].map((i) => (
                <span key={i} className="h-1 rounded bg-white/25" />
              ))}
            </div>
          )}
          <span className="font-mono text-lg font-bold tracking-[0.3em] text-white">
            {open ? "OPEN" : invoer.padEnd(4, "•")}
          </span>
        </div>

        {!open ? (
          <div className="w-full max-w-[13rem]">
            <div className="grid grid-cols-3 gap-1.5">
              {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].map((c) =>
                c ? (
                  <button
                    key={c}
                    type="button"
                    onClick={() => druk(c)}
                    className="rounded-xl border border-border bg-secondary py-2.5 text-lg font-bold transition-colors hover:bg-accent active:scale-95"
                  >
                    {c}
                  </button>
                ) : (
                  <span key="leeg" />
                ),
              )}
            </div>
            {fouten > 0 ? (
              <p className="mt-2 text-xs font-semibold text-rose">
                ❌ {fouten}× fout. {fouten >= 2 ? "Hulp nodig?" : ""}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>

      {!open && fouten >= 2 ? (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <BigButton
            variant="soft"
            disabled={!heeftAgenda || hint}
            onClick={() => {
              snd.pop();
              setHint(true);
            }}
          >
            {hint
              ? `📒 Code: ${code}`
              : heeftAgenda
                ? "📒 In je agenda kijken (+1 min)"
                : "📒 Agenda niet bij je…"}
          </BigButton>
          <BigButton
            variant="ghost"
            onClick={() => {
              snd.klik();
              setOpen("concierge");
            }}
          >
            🧑‍🔧 Naar de conciërge (+5 min)
          </BigButton>
        </div>
      ) : null}

      {open ? (
        <div className="mt-4 animate-pop-in">
          <p className="text-sm font-semibold">
            {open === "geen"
              ? fouten === 0
                ? "✅ Meteen goed! Jij onthoudt je code."
                : "✅ Gelukt, na even proberen."
              : open === "agenda"
                ? "📒 Goed dat je je code in je agenda had staan."
                : "🧑‍🔧 De conciërge maakt je kluis open. Kost wel tijd… Schrijf je code ergens op!"}
          </p>
          <BigButton
            className="mt-3"
            onClick={() => dispatch({ type: "KLUIS_OPEN", fouten, hulp: open })}
          >
            Naar de eerste les →
          </BigButton>
        </div>
      ) : null}
    </Card>
  );
}

/** Op de eerste ochtend krijg je je kluisje. */
export function KluisUitreiking() {
  const { state } = useGame();
  if (!state.kluis || state.currentDag !== 0 || state.kluisDag >= 0) return null;
  return (
    <div className="mt-4 rounded-2xl border-2 border-dashed border-brand/40 bg-brand/5 p-4">
      <p className="text-sm font-bold">🔐 Je hebt een kluisje gekregen!</p>
      <p className="mt-1 text-sm">
        Kluis <b>{state.kluis.nummer}</b>, code{" "}
        <b className="font-mono text-lg tracking-widest text-brand">{state.kluis.code}</b>
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        Onthoud hem goed: je hebt hem elke ochtend nodig. De code staat ook in je agenda, als je die
        bij je hebt. Deel hem met niemand!
      </p>
    </div>
  );
}

/* ---------- tussenuur ---------- */

const KEUZES: { id: TussenuurKeuze; titel: string; uitleg: string; icon: string }[] = [
  {
    id: "mediatheek",
    icon: "📚",
    titel: `Huiswerk maken in de mediatheek (${MEDIATHEEK})`,
    uitleg: "Rustig werken: dan heb je vanavond meer vrije tijd.",
  },
  {
    id: "aula",
    icon: "😎",
    titel: "Chillen in de aula",
    uitleg: "Even bijkletsen met je klasgenoten.",
  },
  {
    id: "weg",
    icon: "🚪",
    titel: "Even van school af, naar de supermarkt",
    uitleg: "Zonder het te vragen…",
  },
];

export function TussenuurKaart() {
  const { state, dispatch } = useGame();
  const les = SCHEDULE[state.currentDag]?.[state.lessonIndex];
  if (!les) return null;
  const vak = SUBJECTS[les.subject];
  const laatste = state.lessonIndex === (SCHEDULE[state.currentDag]?.length ?? 0) - 1;
  return (
    <Card className="border-2 border-mint/40 bg-mint/5">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {les.tijd} · {state.lessonIndex + 1}e uur
      </p>
      <h2 className="mt-1 text-2xl font-bold">🎉 {vak.naam} valt uit!</h2>
      <p className="text-sm text-muted-foreground">
        {laatste
          ? "Het is je laatste uur, dus je mag eerder naar huis. Wat doe je eerst?"
          : "Je hebt een tussenuur. Wat ga je doen?"}
      </p>
      <div className="mt-4 space-y-2">
        {KEUZES.map((k) => (
          <button
            key={k.id}
            type="button"
            onClick={() => {
              if (k.id === "weg") snd.fout();
              else snd.pop();
              dispatch({ type: "TUSSENUUR", keuze: k.id });
            }}
            className="flex w-full items-center gap-3 rounded-2xl border-2 border-border bg-card px-4 py-3 text-left transition-all hover:-translate-y-0.5 hover:border-brand"
          >
            <span className="text-2xl">{k.icon}</span>
            <span>
              <span className="block text-sm font-bold">{k.titel}</span>
              <span className="block text-xs text-muted-foreground">{k.uitleg}</span>
            </span>
          </button>
        ))}
      </div>
    </Card>
  );
}

/** Melding bovenaan de dag: welk uur valt uit (zoals een melding in Magister). */
export function UitvalMelding() {
  const { state } = useGame();
  if (state.phase !== "les" || !state.uitval || state.lessonIndex > state.uitval.lesIndex)
    return null;
  const les = SCHEDULE[state.currentDag]?.[state.uitval.lesIndex];
  if (!les) return null;
  return (
    <p className="rounded-2xl bg-mint/12 px-4 py-2.5 text-sm font-semibold text-mint">
      📢 Roosterwijziging: het {state.uitval.lesIndex + 1}e uur {SUBJECTS[les.subject].naam} valt
      vandaag uit.
    </p>
  );
}
