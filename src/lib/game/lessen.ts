import { SCHEDULE, type MiniGameDef, type SubjectId } from "./data";
import type { GameState } from "./state";

/* ========================================================================
 * Lesopdrachten: in elke les moet je echt iets doen.
 *
 * Elke les krijgt een opdracht van het vak. Heeft een vak meer lessen in de
 * week dan opdrachten, dan beginnen de opdrachten weer van voren (herhaling).
 * Het 6e uur Nederlands op dinsdag is altijd: een leesboek halen in de
 * mediatheek (Lezen voor de Lijst).
 *
 * De docentnamen zijn verzonnen.
 * ===================================================================== */

export type LesOpdracht = {
  id: string;
  vak: SubjectId;
  titel: string;
  /** omschrijving zoals in de cijferlijst van Magister */
  omschrijving: string;
  docent: string;
  emoji: string;
  /** wat de docent zegt voordat je begint (leeg = de opdracht heeft een eigen intro) */
  uitleg: string[];
} & (
  | { soort: "mini"; game: MiniGameDef }
  | { soort: "mediatheek" }
  | { soort: "pionnen" }
  | { soort: "penalty" }
);

const DOCENT: Record<SubjectId, { naam: string; emoji: string }> = {
  nederlands: { naam: "Mevr. De Vries", emoji: "👩‍🏫" },
  engels: { naam: "Mr. Peterson", emoji: "👨‍🏫" },
  frans: { naam: "Madame Dubois", emoji: "👩‍🏫" },
  wiskunde: { naam: "Meneer Hoogland", emoji: "🧑‍🏫" },
  geschiedenis: { naam: "Meneer Van Rijn", emoji: "👨‍🏫" },
  biologie: { naam: "Mevr. Zwaan", emoji: "👩‍🔬" },
  lo: { naam: "Meneer Akkerman", emoji: "🧑‍🦱" },
  coach: { naam: "Mevr. Brink (coach)", emoji: "🧑‍🏫" },
};

// Omit dat per variant van de union werkt (gewone Omit gooit soort-specifieke velden weg)
type VerdeelOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
type Def = VerdeelOmit<LesOpdracht, "vak" | "docent" | "emoji">;

const mini = (
  id: string,
  titel: string,
  omschrijving: string,
  uitleg: string[],
  game: MiniGameDef,
): Def => ({ id, titel, omschrijving, uitleg, soort: "mini", game });

const OPDRACHTEN: Record<SubjectId, Def[]> = {
  nederlands: [
    mini(
      "ne-woordsoort",
      "Woordsoorten",
      "Woordsoorten: zelfstandig naamwoord en werkwoord",
      [
        "Goedemorgen! We beginnen met woordsoorten.",
        "Is het een ding of persoon (zelfstandig naamwoord), of iets wat je doet (werkwoord)? Sorteer zo snel als je kunt.",
      ],
      {
        type: "sorteer",
        titel: "Ding of doen?",
        uitleg: "Kies voor elk woord de goede bak.",
        bakken: ["Zelfstandig naamwoord", "Werkwoord"],
        items: [
          ["kluisje", 0],
          ["rooster", 0],
          ["fiets", 0],
          ["docent", 0],
          ["agenda", 0],
          ["schrijven", 1],
          ["vergeten", 1],
          ["rennen", 1],
          ["zoeken", 1],
          ["praten", 1],
        ],
        seconden: 30,
      },
    ),
    mini(
      "ne-dt",
      "d, t of dt?",
      "Werkwoordspelling: d, t of dt",
      [
        "Vandaag: werkwoordspelling! Daar worden de meeste fouten mee gemaakt.",
        "Tip: zoek de persoonsvorm en kijk wie het onderwerp is. Staat 'jij' áchter de persoonsvorm? Dan geen t!",
      ],
      {
        type: "snel",
        titel: "d, t of dt?",
        uitleg: "Typ wat er op de streep moet: d, t of dt.",
        sommen: [
          ["Hij vin_ de toets makkelijk.", "dt"],
          ["Ik wor_ morgen dertien.", "d"],
          ["Wor_ jij ook dertien?", "d"],
          ["Zij zoek_ haar kluisje.", "t"],
          ["Het boek lig_ op tafel.", "t"],
          ["Ik hou_ van lezen.", "d"],
          ["Jij beantwoor_ de vraag.", "dt"],
          ["Mijn vriend antwoor_ snel.", "dt"],
        ],
        seconden: 50,
      },
    ),
    mini(
      "ne-synoniem",
      "Synoniemen",
      "Woordenschat: synoniemen",
      [
        "Een goede schrijver gebruikt niet steeds hetzelfde woord.",
        "Koppel elk woord aan een woord dat (bijna) hetzelfde betekent: een synoniem.",
      ],
      {
        type: "koppel",
        titel: "Synoniemen",
        uitleg: "Kies links een woord en rechts het synoniem.",
        paren: [
          ["blij", "vrolijk"],
          ["snel", "vlug"],
          ["beginnen", "starten"],
          ["eng", "griezelig"],
          ["moe", "uitgeput"],
          ["slim", "intelligent"],
        ],
      },
    ),
  ],
  engels: [
    mini(
      "en-school",
      "School words",
      "Vocabulary unit 1: school",
      [
        "Good morning class! Today we practise our school words.",
        "Match every English word with the Dutch translation. Ready? Let's go!",
      ],
      {
        type: "koppel",
        titel: "School words",
        uitleg: "Koppel het Engelse woord aan de vertaling.",
        paren: [
          ["timetable", "rooster"],
          ["homework", "huiswerk"],
          ["locker", "kluisje"],
          ["canteen", "kantine"],
          ["gym", "gymzaal"],
          ["to be late", "te laat zijn"],
        ],
      },
    ),
    mini(
      "en-dodoes",
      "Do or does?",
      "Grammar: questions with do/does",
      [
        "Questions in English often start with do or does.",
        "He, she and it get does. I, you, we and they get do. Sort them quickly!",
      ],
      {
        type: "sorteer",
        titel: "Do or does?",
        uitleg: "Kies do of does voor elke vraag.",
        bakken: ["do", "does"],
        items: [
          ["___ you like football?", 0],
          ["___ she play tennis?", 1],
          ["___ they live in Grootebroek?", 0],
          ["___ he have a dog?", 1],
          ["___ we have homework?", 0],
          ["___ it rain a lot here?", 1],
          ["___ I need my book?", 0],
          ["___ your sister go to Martinus?", 1],
        ],
        seconden: 35,
      },
    ),
    mini(
      "en-zin",
      "Sentence builder",
      "Grammar: word order",
      [
        "In English the word order is very strict: who, does what, where, when.",
        "Click the words in the right order to make a correct sentence.",
      ],
      {
        type: "volgorde",
        titel: "Sentence builder",
        uitleg: "Klik de woorden in de goede volgorde.",
        items: ["We", "have", "English", "in", "room", "b123", "today"],
      },
    ),
  ],
  frans: [
    mini(
      "fa-getallen",
      "Les nombres",
      "Unité 1: les nombres",
      [
        "Bonjour la classe! Vandaag oefenen we de getallen.",
        "Koppel het Franse getal aan het cijfer. Allez, on y va!",
      ],
      {
        type: "koppel",
        titel: "Les nombres",
        uitleg: "Koppel het Franse woord aan het getal.",
        paren: [
          ["sept", "7"],
          ["huit", "8"],
          ["dix", "10"],
          ["douze", "12"],
          ["quinze", "15"],
          ["vingt", "20"],
        ],
      },
    ),
    mini(
      "fa-lela",
      "Le ou la?",
      "Unité 1: lidwoorden le/la",
      [
        "In het Frans is elk woord mannelijk of vrouwelijk.",
        "Mannelijk krijgt le, vrouwelijk krijgt la. Dat moet je gewoon leren, dus: sorteren maar!",
      ],
      {
        type: "sorteer",
        titel: "Le ou la?",
        uitleg: "Kies het goede lidwoord.",
        bakken: ["le", "la"],
        items: [
          ["livre (boek)", 0],
          ["cahier (schrift)", 0],
          ["stylo (pen)", 0],
          ["tableau (bord)", 0],
          ["table (tafel)", 1],
          ["classe (klas)", 1],
          ["porte (deur)", 1],
          ["trousse (etui)", 1],
          ["fenêtre (raam)", 1],
          ["crayon (potlood)", 0],
        ],
        seconden: 35,
      },
    ),
    mini(
      "fa-zinnen",
      "Se présenter",
      "Unité 1: jezelf voorstellen",
      [
        "Stel je voor: je bent op schoolreis in Parijs en iemand spreekt je aan.",
        "Koppel de Franse zinnen aan de Nederlandse betekenis.",
      ],
      {
        type: "koppel",
        titel: "Se présenter",
        uitleg: "Koppel de Franse zin aan de vertaling.",
        paren: [
          ["Comment tu t'appelles ?", "Hoe heet je?"],
          ["J'ai douze ans.", "Ik ben twaalf."],
          ["Ça va ?", "Hoe gaat het?"],
          ["À demain !", "Tot morgen!"],
          ["Je ne sais pas.", "Ik weet het niet."],
          ["Tu habites où ?", "Waar woon je?"],
        ],
      },
    ),
  ],
  wiskunde: [
    mini(
      "wi-negatief",
      "Negatieve getallen",
      "H1 Getallen: rekenen met negatieve getallen",
      [
        "Pak je schrift. We rekenen met negatieve getallen.",
        "Denk aan een thermometer: onder nul ga je de min in. Typ het antwoord, zo snel als je kunt!",
      ],
      {
        type: "snel",
        titel: "Onder nul",
        uitleg: "Typ het antwoord (gebruik - voor min).",
        sommen: [
          ["-3 + 5", "2"],
          ["4 - 9", "-5"],
          ["-2 × 6", "-12"],
          ["-8 + -4", "-12"],
          ["-15 ÷ 3", "-5"],
          ["7 - -3", "10"],
          ["-6 × -2", "12"],
          ["0 - 8", "-8"],
        ],
        seconden: 50,
      },
    ),
    mini(
      "wi-volgorde",
      "Volgorde van bewerkingen",
      "H1 Getallen: volgorde van bewerkingen",
      [
        "Meneer Van Dalen Wacht Op Antwoord: machtsverheffen, vermenigvuldigen en delen, dan optellen en aftrekken.",
        "Haakjes gaan altijd eerst. Reken de sommen uit!",
      ],
      {
        type: "snel",
        titel: "Wat gaat eerst?",
        uitleg: "Reken uit en typ het antwoord.",
        sommen: [
          ["2 + 3 × 4", "14"],
          ["(2 + 3) × 4", "20"],
          ["10 - 6 ÷ 2", "7"],
          ["3² + 1", "10"],
          ["18 ÷ (4 + 2)", "3"],
          ["5 × 2 - 3 × 2", "4"],
          ["2 × 3²", "18"],
          ["20 - 2 × 5 + 1", "11"],
        ],
        seconden: 55,
      },
    ),
    mini(
      "wi-breuk",
      "Breuken en kommagetallen",
      "H2 Breuken: breuk naar kommagetal",
      [
        "Breuken en kommagetallen zijn twee manieren om hetzelfde te zeggen.",
        "Schrijf elke breuk als kommagetal. Bijvoorbeeld 1/2 = 0,5.",
      ],
      {
        type: "snel",
        titel: "Breuk → kommagetal",
        uitleg: "Typ het kommagetal (met een komma).",
        sommen: [
          ["1/4", "0,25"],
          ["3/4", "0,75"],
          ["1/5", "0,2"],
          ["2/5", "0,4"],
          ["1/10", "0,1"],
          ["3/2", "1,5"],
          ["7/10", "0,7"],
          ["1/2", "0,5"],
        ],
        seconden: 50,
      },
    ),
    mini(
      "wi-deelbaar",
      "Deelbaar door 3",
      "H1 Getallen: deelbaarheid",
      [
        "Handige truc: tel de cijfers van een getal op. Is dat deelbaar door 3? Dan het hele getal ook!",
        "Bijvoorbeeld 102: 1 + 0 + 2 = 3. Sorteer de getallen.",
      ],
      {
        type: "sorteer",
        titel: "Deelbaar door 3?",
        uitleg: "Kies de goede bak.",
        bakken: ["Deelbaar door 3", "Niet deelbaar door 3"],
        items: [
          ["12", 0],
          ["27", 0],
          ["45", 0],
          ["81", 0],
          ["102", 0],
          ["14", 1],
          ["25", 1],
          ["58", 1],
          ["100", 1],
          ["71", 1],
        ],
        seconden: 35,
      },
    ),
  ],
  geschiedenis: [
    mini(
      "ges-tijdvakken",
      "De tijdvakken",
      "Tijdvakken 1 t/m 6 op volgorde",
      [
        "Geschiedenis delen we op in tien tijdvakken. Vandaag de eerste zes.",
        "Klik ze aan van oud naar nieuw. Wie ze foutloos heeft, is een echte historicus!",
      ],
      {
        type: "volgorde",
        titel: "Tijdlijn",
        uitleg: "Klik de tijdvakken aan van oud naar nieuw.",
        items: [
          "Jagers en boeren",
          "Grieken en Romeinen",
          "Monniken en ridders",
          "Steden en staten",
          "Ontdekkers en hervormers",
          "Regenten en vorsten",
        ],
      },
    ),
    mini(
      "ges-kenmerk",
      "Kenmerkende aspecten",
      "Tijdvakken en hun kenmerken",
      [
        "Elk tijdvak heeft dingen die er typisch voor zijn: de kenmerkende aspecten.",
        "Koppel elk tijdvak aan iets wat in die tijd gebeurde.",
      ],
      {
        type: "koppel",
        titel: "Wat hoort waarbij?",
        uitleg: "Koppel het tijdvak aan het kenmerk.",
        paren: [
          ["Jagers en boeren", "landbouw ontstaat"],
          ["Grieken en Romeinen", "het Romeinse Rijk"],
          ["Monniken en ridders", "kloosters en leenstelsel"],
          ["Steden en staten", "handel en steden groeien"],
          ["Ontdekkers en hervormers", "ontdekkingsreizen"],
          ["Regenten en vorsten", "Gouden Eeuw"],
        ],
      },
    ),
    mini(
      "ges-bronnen",
      "Bronnen",
      "Vaardigheden: primaire en secundaire bronnen",
      [
        "Hoe weten we eigenlijk wat er vroeger gebeurde? Door bronnen!",
        "Een primaire bron komt uit die tijd zelf. Een secundaire bron is later gemaakt. Sorteer ze.",
      ],
      {
        type: "sorteer",
        titel: "Uit die tijd of later?",
        uitleg: "Is het een primaire of een secundaire bron?",
        bakken: ["Primair (uit die tijd)", "Secundair (later gemaakt)"],
        items: [
          ["Een Romeinse munt", 0],
          ["Je geschiedenisboek", 1],
          ["Een brief van een soldaat uit 1944", 0],
          ["Een documentaire uit 2020 over de Gouden Eeuw", 1],
          ["Een schilderij uit 1642", 0],
          ["Een website over ridders", 1],
          ["Een middeleeuws zwaard", 0],
          ["Een strip over de Grieken uit 2010", 1],
        ],
        seconden: 40,
      },
    ),
  ],
  biologie: [
    mini(
      "bio-organisme",
      "Leeft het?",
      "Thema 1: organismen",
      [
        "Welkom in het biologielokaal! Niet aan de preparaten zitten, hè.",
        "Alles wat leeft noemen we een organisme. Sorteer: organisme of niet?",
      ],
      {
        type: "sorteer",
        titel: "Organisme of niet?",
        uitleg: "Kies de goede bak.",
        bakken: ["Organisme", "Geen organisme"],
        items: [
          ["paddenstoel", 0],
          ["bacterie", 0],
          ["eikenboom", 0],
          ["regenworm", 0],
          ["gist", 0],
          ["steen", 1],
          ["robot", 1],
          ["zand", 1],
          ["plastic fles", 1],
          ["water", 1],
        ],
        seconden: 30,
      },
    ),
    mini(
      "bio-kenmerken",
      "Levenskenmerken",
      "Thema 1: kenmerken van leven",
      [
        "Hoe weet je of iets leeft? Daarvoor hebben we de levenskenmerken.",
        "Koppel elk kenmerk aan wat het betekent.",
      ],
      {
        type: "koppel",
        titel: "Levenskenmerken",
        uitleg: "Koppel het kenmerk aan de uitleg.",
        paren: [
          ["voeding", "energie en stoffen opnemen"],
          ["groei", "groter worden"],
          ["voortplanting", "nakomelingen krijgen"],
          ["ademhaling", "zuurstof gebruiken"],
          ["uitscheiding", "afvalstoffen kwijtraken"],
          ["reageren op prikkels", "merken wat er gebeurt"],
        ],
      },
    ),
    mini(
      "bio-niveaus",
      "Van cel tot organisme",
      "Thema 2: organisatieniveaus",
      [
        "Een organisme is opgebouwd uit steeds grotere onderdelen.",
        "Klik ze aan van klein naar groot.",
      ],
      {
        type: "volgorde",
        titel: "Van klein naar groot",
        uitleg: "Klik de niveaus aan van klein naar groot.",
        items: ["cel", "weefsel", "orgaan", "orgaanstelsel", "organisme"],
      },
    ),
  ],
  lo: [
    {
      id: "lo-pionnen",
      titel: "Pionnenrace",
      omschrijving: "Warming-up en wendbaarheid: pionnenrace",
      uitleg: [
        "Omkleden en dan op de bank! Vandaag beginnen we met een pionnenrace.",
        "Tik de pionnen aan van 1 tot en met 10, zo snel als je kunt. Een verkeerde pion kost je tijd!",
      ],
      soort: "pionnen",
    },
    {
      id: "lo-penalty",
      titel: "Penalty's",
      omschrijving: "Spel: penalty's schieten",
      uitleg: [
        "Tweede uur! We sluiten af met voetbal: wie scoort de meeste penalty's?",
        "Kijk goed waar de keeper staat en schiet in de andere hoek.",
      ],
      soort: "penalty",
    },
  ],
  coach: [
    mini(
      "coach-plannen",
      "Slim plannen",
      "Coachuur: plannen en organiseren",
      [
        "Hoi! In het coachuur kijken we hoe het gaat en hoe je slim kunt werken.",
        "Ik noem wat dingen die brugklassers doen. Is dat slim of niet zo handig?",
      ],
      {
        type: "sorteer",
        titel: "Slim of niet handig?",
        uitleg: "Kies voor elke gewoonte de goede bak.",
        bakken: ["Slim 👍", "Niet handig 👎"],
        items: [
          ["Elke avond je rugzak inpakken voor morgen", 0],
          ["Huiswerk plannen in je agenda", 0],
          ["Een grote taak opknippen in stukjes", 0],
          ["Bij een wijziging de roosterpaal checken", 0],
          ["Om hulp vragen als je iets niet snapt", 0],
          ["Alles op de laatste avond leren", 1],
          ["Je gymtas pas 's ochtends zoeken", 1],
          ["Je agenda thuis laten liggen", 1],
          ["Gamen tot laat voor een toets", 1],
          ["Huiswerk overschrijven in de pauze", 1],
        ],
        seconden: 40,
      },
    ),
  ],
};

/** Vervangende opdracht voor LO als je je gymtas vergeten bent. */
export const LO_ZONDER_GYMTAS: LesOpdracht = {
  id: "lo-scheidsrechter",
  vak: "lo",
  titel: "Aan de kant",
  omschrijving: "Zonder gymkleren: scheidsrechter",
  docent: DOCENT.lo.naam,
  emoji: DOCENT.lo.emoji,
  uitleg: [
    "Geen gymtas bij je? Dan kun je niet meedoen. Jammer!",
    "Je bent vandaag scheidsrechter. Let op: wat is sportief en wat niet? (Je haalt hiermee hooguit een voldoende.)",
  ],
  soort: "mini",
  game: {
    type: "sorteer",
    titel: "Sportief of niet?",
    uitleg: "Kies de goede bak.",
    bakken: ["Sportief 👍", "Niet sportief 👎"],
    items: [
      ["Een hand geven na de wedstrijd", 0],
      ["De scheidsrechter uitschelden", 1],
      ["Iemand helpen die valt", 0],
      ["Vals spelen als niemand kijkt", 1],
      ["Je teamgenoot aanmoedigen", 0],
      ["Boos de bal wegschoppen", 1],
      ["Toegeven dat je geraakt bent", 0],
      ["Lachen om iemand die mist", 1],
    ],
    seconden: 35,
  },
};
/** Zonder gymtas is je score nooit hoger dan dit. */
export const LO_ZONDER_GYMTAS_MAX = 0.6;

const MEDIATHEEK_LES: Def = {
  id: "ne-mediatheek",
  titel: "Leesboek halen",
  omschrijving: "Lezen voor de Lijst: leesboek kiezen en lenen",
  uitleg: [],
  soort: "mediatheek",
};

/** Dag en lesuur-index van de les Nederlands waarin je naar de mediatheek gaat. */
export const MEDIATHEEK_LES_PLEK = { dag: 1, lesIndex: 5 } as const;

/** Welke opdracht hoort bij deze les? */
export function lesOpdracht(dag: number, lesIndex: number, week = 1): LesOpdracht | null {
  const les = SCHEDULE[dag]?.[lesIndex];
  if (!les) return null;
  const vak = les.subject;
  const docent = DOCENT[vak];
  const maak = (d: Def): LesOpdracht =>
    ({ ...d, vak, docent: docent.naam, emoji: docent.emoji }) as LesOpdracht;

  const isMediatheekPlek = (d: number, i: number) =>
    d === MEDIATHEEK_LES_PLEK.dag && i === MEDIATHEEK_LES_PLEK.lesIndex;
  // de mediatheek is alleen in week 1; daarna is het een gewone les Nederlands
  if (week === 1 && isMediatheekPlek(dag, lesIndex)) return maak(MEDIATHEEK_LES);

  // hoeveelste les van dit vak is dit? (in week 2 gaan de opdrachten verder waar week 1 stopte)
  let n = 0;
  if (week > 1)
    for (const lessen of SCHEDULE.map((l, d) => ({ l, d })))
      lessen.l.forEach((les, i) => {
        if (les.subject === vak && !isMediatheekPlek(lessen.d, i)) n += week - 1;
      });
  for (let d = 0; d <= dag; d++) {
    const lessen = SCHEDULE[d] ?? [];
    const tot = d === dag ? lesIndex : lessen.length;
    for (let i = 0; i < tot; i++) {
      if (week === 1 && isMediatheekPlek(d, i)) continue;
      if (lessen[i]?.subject === vak) n++;
    }
  }
  const lijst = OPDRACHTEN[vak];
  return maak(lijst[n % lijst.length]!);
}

/** Vakken die in Magister een letter krijgen (g/v/o) in plaats van een cijfer. */
export const LETTER_VAKKEN = new Set<SubjectId>(["lo", "coach"]);

/** Score 0..1 → cijfer 1,0 t/m 10,0 (één decimaal). */
export function cijferVan(score: number): number {
  const s = Math.max(0, Math.min(1, score));
  return Math.round((1 + 9 * s) * 10) / 10;
}

/** Score 0..1 → g (goed), v (voldoende) of o (onvoldoende). */
export function letterVan(score: number): "g" | "v" | "o" {
  return score >= 0.8 ? "g" : score >= 0.5 ? "v" : "o";
}

/** "7,4" — Nederlandse notatie. */
export const fmtCijfer = (c: number) => c.toFixed(1).replace(".", ",");

/** Omschrijving per opdracht-id (voor de cijferlijst). */
export const OMSCHRIJVING: Record<string, string> = Object.fromEntries([
  ...Object.values(OPDRACHTEN)
    .flat()
    .map((d) => [d.id, d.omschrijving] as const),
  [LO_ZONDER_GYMTAS.id, LO_ZONDER_GYMTAS.omschrijving] as const,
  [MEDIATHEEK_LES.id, MEDIATHEEK_LES.omschrijving] as const,
]);

/**
 * Docenten onthouden dingen: te laat (en vaker te laat), je boek vergeten,
 * en hoe het de vorige les bij hen ging.
 */
export function docentReactie(state: GameState, def: LesOpdracht): string[] {
  const naam = state.playerName || "jij";
  const r = state.lastResult;
  const engels = def.vak === "engels";
  const zinnen: string[] = [];
  const keerTeLaat = state.telaatBij.filter((v) => v === def.vak).length;

  if (r && r.telaat > 0) {
    if (keerTeLaat >= 2)
      zinnen.push(
        engels
          ? `Late again, ${naam}? That's ${keerTeLaat} times now. Next time I'll write it down!`
          : `Alweer te laat, ${naam}? Dat is al de ${keerTeLaat}e keer bij mij. Volgende keer schrijf ik het op!`,
      );
    else
      zinnen.push(
        engels
          ? `Ah, there you are. You're ${r.telaat} minutes late. Sit down quickly, please.`
          : `Zo, ook binnen? Je bent ${r.telaat} minuten te laat. Ga maar snel zitten.`,
      );
  } else if (r && r.goed && state.streak >= 4) {
    zinnen.push(
      engels
        ? `Right on time again, ${naam}. Well done!`
        : `Netjes op tijd, ${naam}. Zo zie ik het graag!`,
    );
  }

  if (r && !r.itemOk && def.vak !== "lo")
    zinnen.push(
      engels
        ? "Where is your book? Share with your neighbour today, and bring it next time!"
        : `Waar is je ${r.itemNaam.toLowerCase()}? Kijk vandaag maar mee bij je buurman. Volgende keer meenemen!`,
    );

  const vorige = [...state.lesResultaten].reverse().find((x) => x.vak === def.vak);
  if (vorige && vorige.score >= 0.85)
    zinnen.push(
      engels
        ? "Last lesson you did a great job. Show me you can do it again!"
        : "Vorige les deed je het super. Laat maar zien dat je dat nog steeds kunt!",
    );
  else if (vorige && vorige.score < 0.5)
    zinnen.push(
      engels
        ? "Last time was a bit difficult. Pay extra attention today, you can do it."
        : "Vorige les ging het nog niet zo goed. Let vandaag extra goed op, dan lukt het vast.",
    );
  return zinnen;
}
