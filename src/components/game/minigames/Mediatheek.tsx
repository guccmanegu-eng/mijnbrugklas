import { useEffect, useMemo, useState, type ReactNode } from "react";
import { MEDIATHEEK, SUBJECTS } from "@/lib/game/data";
import { snd, tone } from "@/lib/game/sound";
import { cn } from "@/lib/utils";
import { BigButton } from "../bits";
import type { Aankomst } from "../SchoolMap";
import { SchoolMap3D } from "../SchoolMap3D";
import { clamp01, shuffle, type GameProps } from "./kit";

/* ========================================================================
 * Boekenjacht — tijdens Nederlands een leesboek uitzoeken en ophalen.
 *
 * 1. Je docent legt Lezen voor de Lijst uit (pratende emoji + tekstballon).
 * 2. Op je laptop doe je de leestest, kies je een genre en zoek je een boek
 *    op jouw niveau dat aanwezig is. De plaatscode schrijf je in je agenda.
 * 3. Je loopt in 3D naar de mediatheek (A0.05).
 * 4. Je zoekt de juiste kast (genre) en het boek (achternaam schrijver, op
 *    alfabet) en leent het bij de balie.
 *
 * De boeken hieronder zijn verzonnen voor het spel.
 * ===================================================================== */

type GenreId = "spanning" | "humor" | "fantasy" | "sport" | "dieren" | "echt";

const GENRES: Record<GenreId, { naam: string; icon: string; code: string; kleur: string }> = {
  spanning: { naam: "Spanning", icon: "🕵️", code: "SPA", kleur: "#3b3f8f" },
  humor: { naam: "Humor", icon: "😂", code: "HUM", kleur: "#d4901c" },
  fantasy: { naam: "Fantasy", icon: "🐉", code: "FAN", kleur: "#7a4fc0" },
  sport: { naam: "Sport", icon: "⚽", code: "SPO", kleur: "#2f9e6a" },
  dieren: { naam: "Dieren", icon: "🐾", code: "DIE", kleur: "#b8652f" },
  echt: { naam: "Echt gebeurd", icon: "📰", code: "ECH", kleur: "#c92e5c" },
};
const GENRE_IDS = Object.keys(GENRES) as GenreId[];

type Niveau = 1 | 2 | 3;

type Boek = {
  id: string;
  titel: string;
  schrijver: string;
  /** achternaam zonder tussenvoegsel: daarop staat het boek in de kast */
  sorteer: string;
  niveau: Niveau;
  genre: GenreId;
  aanwezig: boolean;
  emoji: string;
  flap: string;
};

const BOEKEN: Boek[] = [
  // spanning
  {
    id: "b1",
    titel: "Het geheim van de vuurtoren",
    schrijver: "Sanne de Wit",
    sorteer: "Wit",
    niveau: 1,
    genre: "spanning",
    aanwezig: true,
    emoji: "🗝️",
    flap: "Elke nacht knippert het licht van de oude vuurtoren drie keer. Maar die is al jaren buiten gebruik…",
  },
  {
    id: "b2",
    titel: "Code Rood op de dijk",
    schrijver: "Bram Kuipers",
    sorteer: "Kuipers",
    niveau: 2,
    genre: "spanning",
    aanwezig: true,
    emoji: "🚨",
    flap: "Tijdens een storm verdwijnt de sleutel van het gemaal. Mats heeft één nacht om hem terug te vinden.",
  },
  {
    id: "b3",
    titel: "Schaduwjacht",
    schrijver: "Lotte Verbeek",
    sorteer: "Verbeek",
    niveau: 3,
    genre: "spanning",
    aanwezig: true,
    emoji: "🌑",
    flap: "Een thriller in drie verhaallijnen die pas op de laatste bladzijde samenkomen.",
  },
  {
    id: "b4",
    titel: "Wie belt er om middernacht?",
    schrijver: "Ilias Yilmaz",
    sorteer: "Yilmaz",
    niveau: 1,
    genre: "spanning",
    aanwezig: false,
    emoji: "📞",
    flap: "Elke nacht om 00:00 gaat de telefoon. Niemand aan de lijn. Tot vannacht.",
  },
  // humor
  {
    id: "b5",
    titel: "Mijn opa is een influencer",
    schrijver: "Fenna Jansen",
    sorteer: "Jansen",
    niveau: 1,
    genre: "humor",
    aanwezig: true,
    emoji: "👴",
    flap: "Opa heeft ineens 80.000 volgers. En hij filmt alles. Ook jóú.",
  },
  {
    id: "b6",
    titel: "Help, mijn hamster is slimmer dan ik",
    schrijver: "Daan Mulder",
    sorteer: "Mulder",
    niveau: 1,
    genre: "humor",
    aanwezig: false,
    emoji: "🐹",
    flap: "Pluis kan rekenen, typen en wint elke ruzie. Hoe overleef je dat?",
  },
  {
    id: "b7",
    titel: "De slechtste vakantie ooit",
    schrijver: "Yara Smit",
    sorteer: "Smit",
    niveau: 2,
    genre: "humor",
    aanwezig: true,
    emoji: "🏕️",
    flap: "Een tent die lekt, een broertje dat snurkt en een camping vol rare types. Lachen gegarandeerd.",
  },
  {
    id: "b8",
    titel: "De grote grappenroof",
    schrijver: "Timo de Groot",
    sorteer: "Groot",
    niveau: 3,
    genre: "humor",
    aanwezig: true,
    emoji: "🎭",
    flap: "Een satirische roman over een dorp waar humor ineens verboden is.",
  },
  // fantasy
  {
    id: "b9",
    titel: "De draak in de schoolkelder",
    schrijver: "Mila Hendriks",
    sorteer: "Hendriks",
    niveau: 1,
    genre: "fantasy",
    aanwezig: true,
    emoji: "🐉",
    flap: "Achter de verwarmingsketel woont een draakje. En hij heeft honger naar huiswerk.",
  },
  {
    id: "b10",
    titel: "Het zevende portaal",
    schrijver: "Sem van Dijk",
    sorteer: "Dijk",
    niveau: 2,
    genre: "fantasy",
    aanwezig: true,
    emoji: "🌀",
    flap: "Zes portalen zijn bekend. Het zevende zit in de kast van Noor. Waar leidt het naartoe?",
  },
  {
    id: "b11",
    titel: "Kroniek van het Nevelrijk",
    schrijver: "Eva Dekker",
    sorteer: "Dekker",
    niveau: 3,
    genre: "fantasy",
    aanwezig: true,
    emoji: "🏰",
    flap: "Een dik epos met kaarten, stambomen en een wereld vol oude talen.",
  },
  {
    id: "b12",
    titel: "Toverijs",
    schrijver: "Luuk Peters",
    sorteer: "Peters",
    niveau: 2,
    genre: "fantasy",
    aanwezig: false,
    emoji: "🍦",
    flap: "Wie een hapje van het ijs van meneer Bolle neemt, krijgt één wens. Maar wel een rare.",
  },
  // sport
  {
    id: "b13",
    titel: "Strafschop in blessuretijd",
    schrijver: "Jesse Bos",
    sorteer: "Bos",
    niveau: 1,
    genre: "sport",
    aanwezig: true,
    emoji: "⚽",
    flap: "Het hele team rekent op Liam. Eén schot. Eén kans.",
  },
  {
    id: "b14",
    titel: "Schaatsen tegen de wind",
    schrijver: "Noa Meijer",
    sorteer: "Meijer",
    niveau: 2,
    genre: "sport",
    aanwezig: true,
    emoji: "⛸️",
    flap: "Fleur wil de toertocht uitrijden die haar opa ooit won. Maar het ijs is dun en de wind is fel.",
  },
  {
    id: "b15",
    titel: "Laatste ronde",
    schrijver: "Ruben Koster",
    sorteer: "Koster",
    niveau: 2,
    genre: "sport",
    aanwezig: false,
    emoji: "🏁",
    flap: "Karten, rivaliteit en een geheim in de pitstraat.",
  },
  {
    id: "b16",
    titel: "De marathon van Mo",
    schrijver: "Sara Brouwer",
    sorteer: "Brouwer",
    niveau: 3,
    genre: "sport",
    aanwezig: true,
    emoji: "🏃",
    flap: "42 kilometer, verteld van kilometer tot kilometer, met flashbacks naar Mo's jeugd.",
  },
  // dieren
  {
    id: "b17",
    titel: "Pip en de verdwenen pony",
    schrijver: "Lisa de Boer",
    sorteer: "Boer",
    niveau: 1,
    genre: "dieren",
    aanwezig: true,
    emoji: "🐴",
    flap: "Op een ochtend staat de wei leeg. Pip volgt de hoefsporen tot ver buiten het dorp.",
  },
  {
    id: "b18",
    titel: "Wolf op de dijk",
    schrijver: "Finn Willems",
    sorteer: "Willems",
    niveau: 2,
    genre: "dieren",
    aanwezig: true,
    emoji: "🐺",
    flap: "Iedereen in het dorp is bang voor de wolf. Behalve Jip, die hem wil beschermen.",
  },
  {
    id: "b19",
    titel: "Het hondenhotel",
    schrijver: "Julia Kok",
    sorteer: "Kok",
    niveau: 1,
    genre: "dieren",
    aanwezig: false,
    emoji: "🐶",
    flap: "Twaalf honden, één zomer en een hotel dat bijna failliet is.",
  },
  {
    id: "b20",
    titel: "Zout water",
    schrijver: "Anouk Visser",
    sorteer: "Visser",
    niveau: 3,
    genre: "dieren",
    aanwezig: true,
    emoji: "🦭",
    flap: "Een stille, poëtische roman over een zeehondencrèche en een meisje dat niet meer praat.",
  },
  // echt gebeurd
  {
    id: "b21",
    titel: "Mijn eerste jaar in de brugklas",
    schrijver: "Tess van Leeuwen",
    sorteer: "Leeuwen",
    niveau: 1,
    genre: "echt",
    aanwezig: true,
    emoji: "🎒",
    flap: "Het dagboek van een echte brugklasser: verdwalen, vrienden maken en de eerste toets.",
  },
  {
    id: "b22",
    titel: "Ik vluchtte met mijn zusje",
    schrijver: "Amira Haddad",
    sorteer: "Haddad",
    niveau: 2,
    genre: "echt",
    aanwezig: true,
    emoji: "🧳",
    flap: "Het waargebeurde verhaal van een reis van duizenden kilometers naar een nieuw thuis.",
  },
  {
    id: "b23",
    titel: "Dagboek van een keeper",
    schrijver: "Milan Vos",
    sorteer: "Vos",
    niveau: 1,
    genre: "echt",
    aanwezig: false,
    emoji: "🧤",
    flap: "Een jeugdkeeper vertelt over zijn weg naar de selectie van een profclub.",
  },
  {
    id: "b24",
    titel: "Toen het water kwam",
    schrijver: "Kees Schouten",
    sorteer: "Schouten",
    niveau: 3,
    genre: "echt",
    aanwezig: true,
    emoji: "🌊",
    flap: "Ooggetuigen vertellen over de watersnood van 1953. Veel bronnen, veel diepgang.",
  },
];

/** Extra (verzonnen) ruggen in de kasten, zodat je echt moet zoeken. */
const VULLING = [
  { titel: "Zomer op Texel", schrijver: "Ruth Aalders", sorteer: "Aalders" },
  { titel: "Het laatste kwartier", schrijver: "Bas Claes", sorteer: "Claes" },
  { titel: "Onder de brug", schrijver: "Ilse Evers", sorteer: "Evers" },
  { titel: "Nachtvlucht", schrijver: "Koen Gerrits", sorteer: "Gerrits" },
  { titel: "Wie durft?", schrijver: "Femke Hoekstra", sorteer: "Hoekstra" },
  { titel: "Storm", schrijver: "Jop Nijhuis", sorteer: "Nijhuis" },
  { titel: "Het blauwe huis", schrijver: "Roos Oosting", sorteer: "Oosting" },
  { titel: "Vrienden voor altijd", schrijver: "Sven Prins", sorteer: "Prins" },
  { titel: "De tweeling", schrijver: "Lieke Terpstra", sorteer: "Terpstra" },
  { titel: "Kompas", schrijver: "Gijs Zwart", sorteer: "Zwart" },
  { titel: "Vlieger", schrijver: "Elif Lammers", sorteer: "Lammers" },
  { titel: "Grens", schrijver: "Bart Fokkema", sorteer: "Fokkema" },
  { titel: "Spiegelbeeld", schrijver: "Nina Ruiter", sorteer: "Ruiter" },
  { titel: "Zandkasteel", schrijver: "Ward Uiterwijk", sorteer: "Uiterwijk" },
];

const RUG_KLEUREN = [
  "#3540b0",
  "#3fae6a",
  "#e0a32e",
  "#d33363",
  "#6d4fc0",
  "#2b8a9e",
  "#b8652f",
  "#56607a",
];

const auteurCode = (sorteer: string) => sorteer.slice(0, 3).toUpperCase();
const plaatscode = (b: Boek) => `${GENRES[b.genre].code} ${auteurCode(b.sorteer)}`;

const NIVEAU_UITLEG: Record<Niveau, string> = {
  1: "Je ontdekt dat lezen leuk kan zijn. Kies een boek dat lekker leest, met een vlot verhaal.",
  2: "Je leest al wat vaker. Je kunt een iets dikker boek aan, met personages die je beter leert kennen.",
  3: "Je bent een ervaren lezer en houdt van boeken waar je over moet nadenken.",
};

const LEESTEST: { vraag: string; opties: string[] }[] = [
  {
    vraag: "Hoeveel boeken heb je vorig jaar voor je plezier gelezen?",
    opties: ["Eh… nul 😅", "Eén of twee", "Drie of meer"],
  },
  {
    vraag: "Wat doe je als een boek moeilijke woorden heeft?",
    opties: ["Ik stop met lezen", "Ik lees gewoon door", "Ik zoek ze op, leuk!"],
  },
  {
    vraag: "Welk boek lijkt je het leukst?",
    opties: [
      "Kort, met veel actie",
      "Een spannend verhaal van gewone lengte",
      "Een dik boek waar je over moet nadenken",
    ],
  },
];

const LOOP_MIN = 6;

/* ---------- pratende emoji met tekstballon ---------- */

function Spreker({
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
function Ballon({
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

function Omslag({ b, klein }: { b: Boek; klein?: boolean }) {
  const kleur = GENRES[b.genre].kleur;
  return (
    <div
      className={cn(
        "relative flex aspect-[3/4] flex-col items-center justify-center overflow-hidden rounded-md text-white shadow-md",
        klein ? "p-1.5" : "p-3",
      )}
      style={{
        background: `linear-gradient(140deg, ${kleur}, color-mix(in oklab, ${kleur} 55%, black))`,
      }}
    >
      <span className="absolute inset-y-0 left-0 w-1.5 bg-black/20" />
      <span className={klein ? "text-3xl" : "text-5xl"}>{b.emoji}</span>
      <span
        className={cn(
          "mt-1 line-clamp-3 text-center font-extrabold leading-tight",
          klein ? "text-[10px]" : "text-sm",
        )}
      >
        {b.titel}
      </span>
      {!klein ? <span className="mt-1 text-[11px] opacity-80">{b.schrijver}</span> : null}
    </div>
  );
}

/* ---------- het spel ---------- */

type Fase =
  | "uitleg"
  | "test"
  | "genre"
  | "zoeken"
  | "code"
  | "lopen"
  | "uitlegMedia"
  | "kast"
  | "balie";

export function Mediatheek({ onKlaar }: GameProps) {
  const [fase, setFase] = useState<Fase>("uitleg");
  const [antwoorden, setAntwoorden] = useState<number[]>([]);
  const [genre, setGenre] = useState<GenreId | null>(null);
  const [gekozen, setGekozen] = useState<Boek | null>(null);
  const [laptopFout, setLaptopFout] = useState(0);
  const [kastFout, setKastFout] = useState(0);
  const [loop, setLoop] = useState<Aankomst | null>(null);
  const [opgeschreven, setOpgeschreven] = useState(false);

  const punten = antwoorden.reduce((s, a) => s + a, 0);
  const niveau: Niveau = punten <= 2 ? 1 : 2;

  const eindig = () => {
    const laptopAftrek = Math.min(0.3, laptopFout * 0.1);
    const loopAftrek = loop
      ? Math.min(0.3, loop.fouten * 0.1 + Math.max(0, loop.minutenOnderweg - LOOP_MIN) * 0.05)
      : 0.3;
    const kastAftrek = Math.min(0.25, kastFout * 0.08);
    const score = clamp01(1 - laptopAftrek - loopAftrek - kastAftrek);
    const totaalFout = laptopFout + kastFout + (loop?.fouten ?? 0);
    onKlaar({
      score,
      punten: Math.round(score * 100),
      tekst: `Je leent "${gekozen?.titel ?? "een boek"}". ${
        totaalFout === 0 ? "Helemaal foutloos, boekenwurm!" : `${totaalFout}× iets mis onderweg.`
      }`,
    });
  };

  return (
    <div className="mx-auto max-w-2xl">
      <Stappen fase={fase} />

      {fase === "uitleg" ? (
        <Spreker
          emoji="👩‍🏫"
          naam="Mevr. De Vries · Nederlands"
          knop="💻 Laptop openklappen"
          onKlaar={() => setFase("test")}
          zinnen={[
            "Oké jongens, laptops open! 💻 Vandaag kiest iedereen een leesboek voor je leesdossier.",
            "Dat doen we met Lezen voor de Lijst. Die website deelt boeken in op niveau: er zijn zes niveaus.",
            "Niveau 1 betekent: je ontdekt dat lezen leuk kan zijn. Hoe hoger het niveau, hoe uitdagender het boek.",
            "In de brugklas zit je meestal op niveau 1 of 2. Met een korte leestest zie je wat bij jou past.",
            "Kies daarna een genre dat jíj leuk vindt, en zoek een boek op jouw niveau dat nu aanwezig is in de mediatheek.",
            "Schrijf de plaatscode op, dan vind je het boek zo in de kast. De mediatheek is lokaal A0.05. Succes!",
          ]}
        />
      ) : null}

      {fase === "test" || fase === "genre" || fase === "zoeken" || fase === "code" ? (
        <Laptop>
          {fase === "test" ? (
            <Leestest
              antwoorden={antwoorden}
              onAntwoord={(a) => {
                snd.klik();
                const nieuw = [...antwoorden, a];
                setAntwoorden(nieuw);
                if (nieuw.length === LEESTEST.length)
                  window.setTimeout(() => setFase("genre"), 350);
              }}
            />
          ) : null}

          {fase === "genre" ? (
            <div className="animate-pop-in">
              <div className="rounded-2xl bg-brand/8 p-4 text-center">
                <p className="text-xs font-bold uppercase tracking-wider text-brand">
                  Jouw uitslag
                </p>
                <p className="mt-1 text-3xl font-extrabold">Niveau {niveau}</p>
                <p className="mt-1 text-sm text-muted-foreground">{NIVEAU_UITLEG[niveau]}</p>
              </div>
              <p className="mt-4 text-center font-bold">Wat lees jij het liefst?</p>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {GENRE_IDS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      snd.pop();
                      setGenre(g);
                      setFase("zoeken");
                    }}
                    className="flex flex-col items-center gap-1 rounded-2xl border-2 border-border p-3 font-bold transition-all hover:-translate-y-0.5 hover:border-brand hover:bg-brand/5"
                  >
                    <span className="text-3xl">{GENRES[g].icon}</span>
                    {GENRES[g].naam}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {fase === "zoeken" && genre ? (
            <Catalogus
              niveau={niveau}
              genre={genre}
              onFout={() => setLaptopFout((x) => x + 1)}
              onGekozen={(b) => {
                setGekozen(b);
                setFase("code");
              }}
            />
          ) : null}

          {fase === "code" && gekozen ? (
            <div className="animate-pop-in">
              <div className="flex gap-4">
                <div className="w-28 shrink-0">
                  <Omslag b={gekozen} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wider text-mint">
                    ✅ Goede keuze!
                  </p>
                  <p className="text-lg font-extrabold leading-tight">{gekozen.titel}</p>
                  <p className="text-sm text-muted-foreground">{gekozen.schrijver}</p>
                  <p className="mt-2 text-sm">
                    📍 Plaatscode in de mediatheek:{" "}
                    <span className="rounded-md bg-ink px-2 py-0.5 font-mono font-bold tracking-widest text-white">
                      {plaatscode(gekozen)}
                    </span>
                  </p>
                </div>
              </div>
              <Agenda code={opgeschreven ? plaatscode(gekozen) : ""} titel={gekozen.titel} />
              {!opgeschreven ? (
                <BigButton
                  className="mt-3"
                  onClick={() => {
                    snd.klik();
                    setOpgeschreven(true);
                  }}
                >
                  ✏️ Plaatscode in mijn agenda schrijven
                </BigButton>
              ) : (
                <BigButton className="mt-3" onClick={() => setFase("lopen")}>
                  🚶 Laptop dicht, naar de mediatheek!
                </BigButton>
              )}
            </div>
          ) : null}
        </Laptop>
      ) : null}

      {fase === "lopen" && gekozen ? (
        <div className="animate-pop-in">
          <p className="mb-2 rounded-2xl bg-amber/12 px-3 py-2 text-sm font-semibold">
            📝 In je agenda: <b className="font-mono">{plaatscode(gekozen)}</b> · De mediatheek is{" "}
            <b>{MEDIATHEEK}</b>: vleugel A, de gang met de blauwe kluisjes.
          </p>
          <SchoolMap3D
            target={MEDIATHEEK}
            vakNaam="Mediatheek"
            vakIcon="📚"
            minutenOver={LOOP_MIN}
            startLokaal={SUBJECTS.nederlands.lokaal}
            doelNaam="de mediatheek"
            hint={`Zoek de deur met het bordje ${MEDIATHEEK} · MEDIATHEEK. Vleugel A = blauwe kluisjes.`}
            belTekst="⏰ Je bent al lang weg uit de les… schiet op!"
            onStar={() => snd.ster()}
            onArrive={(_, info) => {
              setLoop(info);
              setFase("uitlegMedia");
            }}
          />
        </div>
      ) : null}

      {fase === "uitlegMedia" && gekozen ? (
        <Spreker
          emoji="🧑‍💼"
          naam="Mediathecaris"
          knop="🔎 Op zoek naar mijn boek"
          onKlaar={() => setFase("kast")}
          zinnen={[
            "Hoi, welkom in de mediatheek! 📚 Je komt een boek lenen? Laat je plaatscode eens zien…",
            `${plaatscode(gekozen)}, top! De eerste letters (${GENRES[gekozen.genre].code}) zijn het genre. Elke kast hier heeft een eigen genre.`,
            "De laatste drie letters zijn het begin van de achternaam van de schrijver. In de kast staat alles op alfabet. Succes met zoeken!",
          ]}
        />
      ) : null}

      {fase === "kast" && gekozen ? (
        <Kasten
          doel={gekozen}
          onFout={() => setKastFout((x) => x + 1)}
          onGevonden={() => setFase("balie")}
        />
      ) : null}

      {fase === "balie" && gekozen ? <Balie boek={gekozen} onKlaar={eindig} /> : null}
    </div>
  );
}

/* ---------- onderdelen ---------- */

const STAPPEN: { label: string; fases: Fase[] }[] = [
  { label: "👩‍🏫 Uitleg", fases: ["uitleg"] },
  { label: "💻 Laptop", fases: ["test", "genre", "zoeken", "code"] },
  { label: "🚶 Lopen", fases: ["lopen"] },
  { label: "📚 Mediatheek", fases: ["uitlegMedia", "kast", "balie"] },
];

function Stappen({ fase }: { fase: Fase }) {
  const actief = STAPPEN.findIndex((s) => s.fases.includes(fase));
  return (
    <ol className="mb-4 flex gap-1.5 text-[11px] font-bold sm:text-xs">
      {STAPPEN.map((s, i) => (
        <li
          key={s.label}
          className={cn(
            "flex-1 rounded-full px-2 py-1 text-center transition-colors",
            i === actief
              ? "bg-brand text-primary-foreground"
              : i < actief
                ? "bg-mint/15 text-mint"
                : "bg-secondary text-muted-foreground",
          )}
        >
          {i < actief ? "✓ " : ""}
          {s.label}
        </li>
      ))}
    </ol>
  );
}

function Laptop({ children }: { children: ReactNode }) {
  return (
    <div className="animate-pop-in">
      <div className="rounded-t-2xl bg-ink p-2 pt-3 shadow-xl">
        <div className="mx-auto mb-1.5 h-1.5 w-1.5 rounded-full bg-white/30" />
        <div className="overflow-hidden rounded-lg bg-card">
          <div className="flex items-center gap-2 border-b border-border bg-secondary px-3 py-1.5">
            <span className="flex gap-1">
              <span className="h-2.5 w-2.5 rounded-full bg-rose/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-mint/70" />
            </span>
            <span className="flex-1 truncate rounded-full bg-card px-3 py-0.5 text-xs text-muted-foreground">
              🔒 lezenvoordelijst.nl · onderbouw
            </span>
          </div>
          <div data-scherm className="h-[430px] overflow-y-auto p-3 sm:p-4">
            {children}
          </div>
        </div>
      </div>
      <div className="mx-[-3%] h-3.5 rounded-b-2xl bg-linear-to-b from-[#9aa0b4] to-[#6f7590] shadow-md" />
      <div className="mx-auto h-1 w-24 rounded-b-md bg-[#5c6178]" />
    </div>
  );
}

function Leestest({
  antwoorden,
  onAntwoord,
}: {
  antwoorden: number[];
  onAntwoord: (a: number) => void;
}) {
  const k = antwoorden.length;
  const v = LEESTEST[Math.min(k, LEESTEST.length - 1)]!;
  return (
    <div key={k} className="animate-pop-in">
      <p className="text-xs font-bold uppercase tracking-wider text-brand">
        📋 Leestest · vraag {Math.min(k + 1, LEESTEST.length)} van {LEESTEST.length}
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full rounded-full bg-brand transition-all"
          style={{ width: `${(k / LEESTEST.length) * 100}%` }}
        />
      </div>
      <p className="mt-5 text-xl font-extrabold">{v.vraag}</p>
      <p className="mt-1 text-sm text-muted-foreground">
        Er is geen goed of fout: wees eerlijk, dan krijg je boeken die bij je passen.
      </p>
      <div className="mt-4 grid gap-2">
        {v.opties.map((o, i) => (
          <button
            key={o}
            type="button"
            disabled={k >= LEESTEST.length}
            onClick={() => onAntwoord(i)}
            className="rounded-2xl border-2 border-border px-4 py-3 text-left font-semibold transition-all hover:border-brand hover:bg-brand/5"
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

function Catalogus({
  niveau,
  genre,
  onFout,
  onGekozen,
}: {
  niveau: Niveau;
  genre: GenreId;
  onFout: () => void;
  onGekozen: (b: Boek) => void;
}) {
  const [fNiveau, setFNiveau] = useState<Niveau | null>(null);
  const [fGenre, setFGenre] = useState<GenreId | null>(null);
  const [alleenAanwezig, setAlleenAanwezig] = useState(false);
  const [zoek, setZoek] = useState("");
  const [open, setOpen] = useState<Boek | null>(null);
  const [feedback, setFeedback] = useState<{ tekst: string; tone: "goed" | "fout" } | null>({
    tekst: `Zoek een ${GENRES[genre].naam.toLowerCase()}-boek op niveau ${niveau} dat aanwezig is. Tip: gebruik de filters!`,
    tone: "goed",
  });
  const volgorde = useMemo(() => shuffle(BOEKEN), []);

  const lijst = volgorde.filter(
    (b) =>
      (fNiveau === null || b.niveau === fNiveau) &&
      (fGenre === null || b.genre === fGenre) &&
      (!alleenAanwezig || b.aanwezig) &&
      (zoek.trim() === "" ||
        `${b.titel} ${b.schrijver}`.toLowerCase().includes(zoek.trim().toLowerCase())),
  );

  const kies = (b: Boek) => {
    let fout: string | null = null;
    if (!b.aanwezig)
      fout = "Die is uitgeleend, dus hij staat niet in de kast. Zet het filter 'Aanwezig' aan!";
    else if (b.niveau > niveau)
      fout = `Niveau ${b.niveau} is nog best pittig. Kies een boek op niveau ${niveau}.`;
    else if (b.niveau < niveau)
      fout = `Dat is makkelijker dan jij aankunt. Daag jezelf uit: niveau ${niveau}!`;
    else if (b.genre !== genre)
      fout = `Leuk boek, maar je zei dat je graag ${GENRES[genre].naam.toLowerCase()} leest. Kies iets wat jij leuk vindt!`;
    if (fout) {
      snd.fout();
      onFout();
      setFeedback({ tekst: fout, tone: "fout" });
      setOpen(null);
      return;
    }
    snd.goed();
    onGekozen(b);
  };

  const Chip = ({
    actief,
    onClick,
    children,
  }: {
    actief: boolean;
    onClick: () => void;
    children: ReactNode;
  }) => (
    <button
      type="button"
      aria-pressed={actief}
      onClick={() => {
        snd.klik();
        onClick();
      }}
      className={cn(
        "rounded-full border px-2.5 py-1 text-xs font-bold transition-colors",
        actief ? "border-brand bg-brand text-primary-foreground" : "border-border hover:bg-accent",
      )}
    >
      {children}
    </button>
  );

  return (
    <div className="relative">
      <div className="flex items-center justify-between gap-2">
        <p className="font-extrabold">📚 Boeken zoeken</p>
        <span className="rounded-full bg-brand/10 px-2.5 py-1 text-[11px] font-bold text-brand">
          Jij: niveau {niveau} · {GENRES[genre].icon} {GENRES[genre].naam}
        </span>
      </div>

      <input
        value={zoek}
        onChange={(e) => setZoek(e.target.value)}
        placeholder="🔍 Zoek op titel of schrijver…"
        aria-label="Zoek op titel of schrijver"
        autoComplete="off"
        className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-brand"
      />

      <div className="mt-2 space-y-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="w-12 text-[11px] font-bold text-muted-foreground">Niveau</span>
          {([1, 2, 3] as Niveau[]).map((n) => (
            <Chip
              key={n}
              actief={fNiveau === n}
              onClick={() => setFNiveau(fNiveau === n ? null : n)}
            >
              {n}
            </Chip>
          ))}
          <Chip actief={alleenAanwezig} onClick={() => setAlleenAanwezig(!alleenAanwezig)}>
            📍 Aanwezig
          </Chip>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="w-12 text-[11px] font-bold text-muted-foreground">Genre</span>
          {GENRE_IDS.map((g) => (
            <Chip key={g} actief={fGenre === g} onClick={() => setFGenre(fGenre === g ? null : g)}>
              {GENRES[g].icon} {GENRES[g].naam}
            </Chip>
          ))}
        </div>
      </div>

      {feedback ? (
        <div className="mt-3">
          <Ballon emoji="👩‍🏫" tekst={feedback.tekst} tone={feedback.tone} />
        </div>
      ) : null}

      <p className="mt-3 text-[11px] font-semibold text-muted-foreground">
        {lijst.length} {lijst.length === 1 ? "boek" : "boeken"} gevonden
      </p>
      <div className="mt-1.5 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
        {lijst.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={(e) => {
              snd.pop();
              setOpen(b);
              e.currentTarget.closest("[data-scherm]")?.scrollTo({ top: 0 });
            }}
            className="group text-left"
          >
            <div className="transition-transform group-hover:-translate-y-1 group-hover:rotate-[-1.5deg]">
              <Omslag b={b} klein />
            </div>
            <div className="mt-1 flex items-center gap-1 text-[10px] font-bold">
              <span className="rounded bg-brand/12 px-1 text-brand">N{b.niveau}</span>
              <span className={b.aanwezig ? "text-mint" : "text-rose"}>
                {b.aanwezig ? "● aanwezig" : "● uitgeleend"}
              </span>
            </div>
          </button>
        ))}
        {lijst.length === 0 ? (
          <p className="col-span-full py-6 text-center text-sm text-muted-foreground">
            Geen boeken met deze filters. Zet er eentje uit!
          </p>
        ) : null}
      </div>

      {open ? (
        <div className="absolute inset-0 z-10 bg-card">
          <div className="mx-auto w-full max-w-sm animate-pop-in rounded-2xl border border-border bg-card p-4 shadow-xl">
            <div className="flex gap-3">
              <div className="w-24 shrink-0">
                <Omslag b={open} klein />
              </div>
              <div className="min-w-0">
                <p className="font-extrabold leading-tight">{open.titel}</p>
                <p className="text-xs text-muted-foreground">{open.schrijver}</p>
                <div className="mt-2 flex flex-wrap gap-1 text-[11px] font-bold">
                  <span className="rounded-full bg-brand/12 px-2 py-0.5 text-brand">
                    Niveau {open.niveau}
                  </span>
                  <span className="rounded-full bg-secondary px-2 py-0.5">
                    {GENRES[open.genre].icon} {GENRES[open.genre].naam}
                  </span>
                </div>
                <p
                  className={cn(
                    "mt-2 text-xs font-bold",
                    open.aanwezig ? "text-mint" : "text-rose",
                  )}
                >
                  {open.aanwezig
                    ? `✅ Aanwezig · plaats ${plaatscode(open)}`
                    : "❌ Uitgeleend (terug over 2 weken)"}
                </p>
              </div>
            </div>
            <p className="mt-3 text-sm leading-relaxed">{open.flap}</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <BigButton variant="soft" className="py-2.5 text-sm" onClick={() => setOpen(null)}>
                ← Terug
              </BigButton>
              <BigButton className="py-2.5 text-sm" onClick={() => kies(open)}>
                📖 Deze kies ik
              </BigButton>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Agenda({ code, titel }: { code: string; titel: string }) {
  return (
    <div
      className="mt-4 rotate-[-1deg] rounded-xl border border-amber/40 bg-amber/8 p-3 shadow-sm"
      style={{
        backgroundImage:
          "repeating-linear-gradient(transparent, transparent 23px, color-mix(in oklab, var(--brand) 18%, transparent) 24px)",
      }}
    >
      <p className="text-[11px] font-bold uppercase tracking-wider text-amber">📒 Mijn agenda</p>
      <p className="mt-1 font-mono text-sm leading-6">
        Ned: leesboek halen → {titel}
        <br />
        Plaatscode:{" "}
        {code ? (
          <b className="animate-pop-in inline-block text-base text-brand">{code}</b>
        ) : (
          <span className="text-muted-foreground">__________</span>
        )}
      </p>
    </div>
  );
}

type Rug = {
  id: string;
  titel: string;
  schrijver: string;
  sorteer: string;
  doel: boolean;
  kleur: string;
  hoogte: number;
};

function Kasten({
  doel,
  onFout,
  onGevonden,
}: {
  doel: Boek;
  onFout: () => void;
  onGevonden: () => void;
}) {
  const [kast, setKast] = useState<GenreId | null>(null);
  const [gepakt, setGepakt] = useState<string | null>(null);
  const [melding, setMelding] = useState<{ tekst: string; tone: "goed" | "fout" } | null>(null);

  // Per genre: de aanwezige boeken + wat vulling, op alfabet van achternaam.
  const ruggen = useMemo(() => {
    const uit = {} as Record<GenreId, Rug[]>;
    const vulling = shuffle(VULLING);
    GENRE_IDS.forEach((g, gi) => {
      const echte = BOEKEN.filter((b) => b.genre === g && b.aanwezig);
      const extra = [0, 1, 2, 3, 4].map((k) => vulling[(gi * 2 + k) % vulling.length]!);
      const alle = [
        ...echte.map((b) => ({ ...b, doel: b.id === doel.id })),
        ...extra.map((v, k) => ({ ...v, id: `${g}-v${k}`, doel: false })),
      ];
      uit[g] = alle
        .sort((a, b) => a.sorteer.localeCompare(b.sorteer, "nl"))
        .map((r, k) => ({
          id: r.id,
          titel: r.titel,
          schrijver: r.schrijver,
          sorteer: r.sorteer,
          doel: r.doel,
          kleur: RUG_KLEUREN[(k * 3 + gi) % RUG_KLEUREN.length]!,
          hoogte: 128 + ((k * 37 + gi * 11) % 44),
        }));
    });
    return uit;
  }, [doel.id]);

  const pak = (r: Rug) => {
    if (gepakt) return;
    if (r.doel) {
      snd.goed();
      setGepakt(r.id);
      setMelding({ tekst: "Yes, gevonden! Breng hem maar naar de balie.", tone: "goed" });
      window.setTimeout(onGevonden, 1300);
      return;
    }
    snd.fout();
    onFout();
    setMelding({
      tekst: `Dat is "${r.titel}" van ${r.schrijver} (${auteurCode(r.sorteer)}). Niet jouw boek!`,
      tone: "fout",
    });
  };

  return (
    <div className="animate-pop-in">
      <div className="mb-3 flex items-center justify-between gap-2 rounded-2xl bg-amber/12 px-3 py-2 text-sm font-semibold">
        <span>
          📒 Plaatscode: <b className="font-mono text-base text-brand">{plaatscode(doel)}</b>
        </span>
        <span className="text-xs text-muted-foreground">
          {GENRES[doel.genre].code} = kast · {auteurCode(doel.sorteer)} = schrijver
        </span>
      </div>

      {kast === null ? (
        <>
          <p className="mb-2 font-bold">Welke kast? 🤔</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {GENRE_IDS.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => {
                  snd.deur();
                  setMelding(null);
                  setKast(g);
                }}
                className="group overflow-hidden rounded-xl border-2 border-[#8a5a32] bg-[#b98552] text-left shadow-md transition-transform hover:-translate-y-1"
              >
                <div className="bg-[#7a4c27] px-2 py-1 text-center text-xs font-extrabold tracking-widest text-white">
                  {GENRES[g].code}
                </div>
                <div className="space-y-1.5 p-2">
                  {[0, 1].map((plank) => (
                    <div
                      key={plank}
                      className="flex h-8 items-end gap-0.5 border-b-4 border-[#7a4c27]"
                    >
                      {[0, 1, 2, 3, 4, 5, 6].map((k) => (
                        <span
                          key={k}
                          className="w-2 rounded-t-sm"
                          style={{
                            height: `${60 + ((k * 23 + plank * 17) % 40)}%`,
                            background: RUG_KLEUREN[(k + plank * 3) % RUG_KLEUREN.length],
                          }}
                        />
                      ))}
                    </div>
                  ))}
                </div>
                <div className="bg-card px-2 py-1.5 text-center text-sm font-bold">
                  {GENRES[g].icon} {GENRES[g].naam}
                </div>
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="font-bold">
              {GENRES[kast].icon} Kast {GENRES[kast].code} · {GENRES[kast].naam}
            </p>
            <button
              type="button"
              disabled={!!gepakt}
              onClick={() => {
                snd.klik();
                setMelding(null);
                setKast(null);
              }}
              className="text-sm font-semibold text-brand hover:underline disabled:opacity-40"
            >
              ← Andere kast
            </button>
          </div>
          <div className="overflow-x-auto rounded-xl border-4 border-[#7a4c27] bg-[#c99a66] p-3 pb-0">
            <div className="flex min-w-max items-end gap-1 border-b-8 border-[#7a4c27] px-1">
              {ruggen[kast].map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => pak(r)}
                  title={r.titel}
                  className={cn(
                    "relative flex w-11 flex-col items-center justify-between rounded-t-md px-0.5 pt-2 pb-1.5 text-white shadow-[inset_-3px_0_0_rgba(0,0,0,0.18)] transition-transform hover:-translate-y-2 focus-visible:-translate-y-2",
                    gepakt === r.id && "animate-boek-uit ring-4 ring-mint",
                  )}
                  style={{ height: r.hoogte, background: r.kleur }}
                >
                  <span
                    className="line-clamp-1 max-h-24 overflow-hidden text-[10px] font-bold leading-none"
                    style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
                  >
                    {r.titel}
                  </span>
                  <span className="rounded-sm bg-white px-0.5 font-mono text-[9px] font-extrabold leading-tight text-ink">
                    {GENRES[kast].code}
                    <br />
                    {auteurCode(r.sorteer)}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Tip: de boeken staan op alfabet van de achternaam van de schrijver (A → Z).
          </p>
        </>
      )}

      {melding ? (
        <div className="mt-3">
          <Ballon emoji="🧑‍💼" tekst={melding.tekst} tone={melding.tone} />
        </div>
      ) : null}
    </div>
  );
}

function Balie({ boek, onKlaar }: { boek: Boek; onKlaar: () => void }) {
  const [stap, setStap] = useState<"klaar" | "scannen" | "geleend">("klaar");

  const scan = () => {
    setStap("scannen");
    [0, 0.25, 0.5].forEach((d) => tone(1500, 0.06, "square", 0.03, d));
    window.setTimeout(() => {
      tone(1900, 0.18, "sine", 0.05);
      snd.juich();
      setStap("geleend");
    }, 1300);
  };

  return (
    <div className="animate-pop-in text-center">
      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
        🧾 Uitleenbalie
      </p>
      <div className="relative mx-auto mt-3 w-36 overflow-hidden rounded-md">
        <Omslag b={boek} />
        {stap === "scannen" ? (
          <span className="absolute inset-x-0 h-1 animate-scan bg-rose shadow-[0_0_12px_4px_var(--rose)]" />
        ) : null}
      </div>
      {stap === "klaar" ? (
        <>
          <p className="mt-4 text-sm">Scan je schoolpas en het boek om het te lenen.</p>
          <BigButton className="mt-3" onClick={scan}>
            📲 Schoolpas scannen
          </BigButton>
        </>
      ) : null}
      {stap === "scannen" ? (
        <p className="mt-4 animate-pulse text-sm font-bold text-brand">Piep… piep… scannen…</p>
      ) : null}
      {stap === "geleend" ? (
        <>
          <p className="mt-4 text-lg font-extrabold text-mint">✅ Geleend!</p>
          <p className="text-sm text-muted-foreground">
            Je mag &ldquo;{boek.titel}&rdquo; drie weken houden. Veel leesplezier!
          </p>
          <BigButton className="mt-4" onClick={onKlaar}>
            Terug naar de les →
          </BigButton>
        </>
      ) : null}
    </div>
  );
}
