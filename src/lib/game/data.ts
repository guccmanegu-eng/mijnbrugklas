export type SubjectId =
  | "nederlands"
  | "wiskunde"
  | "engels"
  | "frans"
  | "biologie"
  | "geschiedenis"
  | "lo"
  | "coach";

export type Subject = {
  id: SubjectId;
  naam: string;
  icon: string;
  lokaal: string;
  item: string;
  itemNaam: string;
  /** afkorting zoals in Magister (netl, entl, fatl, …) */
  afk: string;
  /** volledige vaknaam zoals op het Martinus-rooster */
  roosterNaam: string;
};

/*
 * Lokalen zoals op het Martinuscollege: b + verdieping + nummer.
 * b026 = begane grond, b114 = 1e verdieping, b221 = 2e verdieping. gz1 = gymzaal 1.
 */
export const SUBJECTS: Record<SubjectId, Subject> = {
  nederlands: {
    id: "nederlands",
    naam: "Nederlands",
    roosterNaam: "Nederlandse taal en literatuur",
    afk: "netl",
    icon: "🇳🇱",
    lokaal: "b114",
    item: "nl-boek",
    itemNaam: "Nederlands boek",
  },
  wiskunde: {
    id: "wiskunde",
    naam: "Wiskunde",
    roosterNaam: "wiskunde",
    afk: "wis",
    icon: "➗",
    lokaal: "b221",
    item: "wi-boek",
    itemNaam: "Wiskundeboek",
  },
  engels: {
    id: "engels",
    naam: "Engels",
    roosterNaam: "Engelse taal en literatuur",
    afk: "entl",
    icon: "🇬🇧",
    lokaal: "b123",
    item: "en-boek",
    itemNaam: "Engels boek",
  },
  frans: {
    id: "frans",
    naam: "Frans",
    roosterNaam: "Franse taal en literatuur",
    afk: "fatl",
    icon: "🇫🇷",
    lokaal: "b154",
    item: "fr-boek",
    itemNaam: "Frans boek",
  },
  biologie: {
    id: "biologie",
    naam: "Biologie",
    roosterNaam: "biologie",
    afk: "bio",
    icon: "🧪",
    lokaal: "b230",
    item: "bio-boek",
    itemNaam: "Biologieboek",
  },
  geschiedenis: {
    id: "geschiedenis",
    naam: "Geschiedenis",
    roosterNaam: "geschiedenis",
    afk: "ges",
    icon: "🏛️",
    lokaal: "b026",
    item: "hw-boek",
    itemNaam: "Geschiedenisboek",
  },
  lo: {
    id: "lo",
    naam: "LO",
    roosterNaam: "lichamelijke opvoeding",
    afk: "lo",
    icon: "🏃",
    lokaal: "gz1",
    item: "gymtas",
    itemNaam: "Gymtas",
  },
  coach: {
    id: "coach",
    naam: "Coachuur",
    roosterNaam: "coach uur",
    afk: "coach",
    icon: "🧭",
    lokaal: "b154",
    item: "agenda",
    itemNaam: "Agenda",
  },
};

export type BackpackItem = { id: string; naam: string; icon: string };

export const BACKPACK_ITEMS: BackpackItem[] = [
  { id: "nl-boek", naam: "Nederlands boek", icon: "📕" },
  { id: "wi-boek", naam: "Wiskundeboek", icon: "📗" },
  { id: "en-boek", naam: "Engels boek", icon: "📘" },
  { id: "bio-boek", naam: "Biologieboek", icon: "🧪" },
  // id blijft "hw-boek" zodat oude opgeslagen rugzakken blijven werken
  { id: "hw-boek", naam: "Geschiedenisboek", icon: "📓" },
  { id: "fr-boek", naam: "Frans boek", icon: "📙" },
  { id: "gymtas", naam: "Gymtas", icon: "👟" },
  { id: "agenda", naam: "Agenda", icon: "📒" },
  { id: "etui", naam: "Etui", icon: "✏️" },
];

export type Lesson = { tijd: string; minuten: number; subject: SubjectId };

export const DAY_NAMES = ["Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrijdag"];
export const DAY_DATES = [
  "8 september",
  "9 september",
  "10 september",
  "11 september",
  "12 september",
];

const t = (tijd: string, subject: SubjectId): Lesson => {
  const [h = 0, m = 0] = tijd.split(":").map(Number);
  return { tijd, minuten: h * 60 + m, subject };
};

/*
 * Bel-tijden van het Martinuscollege: lessen van 45 minuten.
 * 1  08:20 · 2  09:05 · pauze 09:50–10:10 · 3  10:10 · 4  10:55 · 5  11:40
 * grote pauze 12:25–12:55 · 6  12:55 · 7  13:40 · 8  14:25
 */
export const LESUREN = ["08:20", "09:05", "10:10", "10:55", "11:40", "12:55", "13:40", "14:25"];
export const LESDUUR = 45;

const dag = (...vakken: SubjectId[]) => vakken.map((v, i) => t(LESUREN[i]!, v));

export const SCHEDULE: Lesson[][] = [
  // maandag
  dag("nederlands", "wiskunde", "engels", "frans", "biologie", "geschiedenis", "wiskunde"),
  // dinsdag: 6e uur Nederlands = boek halen in de mediatheek
  dag("frans", "engels", "wiskunde", "biologie", "geschiedenis", "nederlands", "wiskunde"),
  // woensdag
  dag("nederlands", "biologie", "engels", "wiskunde", "frans"),
  // donderdag: coachuur en een blokuur LO
  dag("wiskunde", "nederlands", "biologie", "engels", "geschiedenis", "coach", "lo", "lo"),
  // vrijdag
  dag("nederlands", "wiskunde", "engels", "frans", "biologie"),
];

/** Na welk lesuur (index) begint een pauze? Na het 2e uur en na het 5e uur. */
export const PAUZE_NA = [1, 4];

/** Lokalen per verdieping (3 boven de gang, 3 eronder). */
export const ALL_ROOMS = {
  "0": ["b012", "b018", "b023", "b025", "b026", "gz1"],
  "1": ["b108", "b114", "b123", "b131", "b140", "b154"],
  "2": ["b204", "b212", "b221", "b230", "b236", "b245"],
};
export type Verdieping = keyof typeof ALL_ROOMS;
export const VERDIEPING_NAAM: Record<Verdieping, string> = {
  "0": "Begane grond",
  "1": "1e verdieping",
  "2": "2e verdieping",
};

export const ROOM_LIST = [...ALL_ROOMS["0"], ...ALL_ROOMS["1"], ...ALL_ROOMS["2"]];

/** Hier begint je dag (de aula, bij de ingang). */
export const START_LOKAAL = "b012";
/** De mediatheek (daar komen geen roosterwijzigingen naartoe). */
export const MEDIATHEEK = "b018";
/** Lokalen met een naambordje op de deur. */
export const LOKAAL_NAAM: Record<string, string> = {
  b012: "AULA",
  b018: "MEDIATHEEK",
  gz1: "GYMZAAL",
};
/** Hier kan geen les naartoe verplaatst worden. */
export const GEEN_LESLOKAAL = new Set(["b012", "b018", "gz1"]);

export type HomeworkDef = {
  id: string;
  subject: SubjectId;
  titel: string;
  deadlineDag: number;
  gegevenOpDag: number;
  /** in welke week (standaard week 1) */
  week?: number;
};

export const AANTAL_WEKEN = 2;

/** Datum van een schooldag, bijv. "15 september" in week 2. */
export function datumVan(dag: number, week = 1): string {
  const [d = "0", m = ""] = (DAY_DATES[dag] ?? "").split(" ");
  return `${Number(d) + 7 * (week - 1)} ${m}`;
}

export const HOMEWORK: HomeworkDef[] = [
  {
    id: "nl-h3",
    subject: "nederlands",
    titel: "Lees hoofdstuk 3",
    deadlineDag: 1,
    gegevenOpDag: 0,
  },
  {
    id: "wi-opdr",
    subject: "wiskunde",
    titel: "Maak opdrachten 1–20",
    deadlineDag: 2,
    gegevenOpDag: 0,
  },
  {
    id: "en-woorden",
    subject: "engels",
    titel: "Leer 30 woorden",
    deadlineDag: 3,
    gegevenOpDag: 0,
  },
  {
    id: "gs-presentatie",
    subject: "geschiedenis",
    titel: "Maak een presentatie",
    deadlineDag: 4,
    gegevenOpDag: 1,
  },
  {
    id: "fr-woorden",
    subject: "frans",
    titel: "Leer de woordjes van unité 1",
    deadlineDag: 2,
    gegevenOpDag: 0,
  },
  {
    id: "bio-leven",
    subject: "biologie",
    titel: "Paragraaf 1.2: Kenmerken van leven",
    deadlineDag: 3,
    gegevenOpDag: 1,
  },
  // ---------- week 2 ----------
  {
    id: "nl-h4",
    subject: "nederlands",
    titel: "H4: werkwoorden in de verleden tijd",
    deadlineDag: 1,
    gegevenOpDag: 0,
    week: 2,
  },
  {
    id: "wi-h2",
    subject: "wiskunde",
    titel: "H2 Breuken: opdrachten 1–15",
    deadlineDag: 2,
    gegevenOpDag: 0,
    week: 2,
  },
  {
    id: "bio-cel",
    subject: "biologie",
    titel: "Paragraaf 2.1: de cel",
    deadlineDag: 2,
    gegevenOpDag: 0,
    week: 2,
  },
  {
    id: "gs-romeinen",
    subject: "geschiedenis",
    titel: "Paragraaf 2.1: de Romeinen in Nederland",
    deadlineDag: 3,
    gegevenOpDag: 0,
    week: 2,
  },
  {
    id: "en-unit2",
    subject: "engels",
    titel: "Unit 2: leer de woorden (hobbies)",
    deadlineDag: 3,
    gegevenOpDag: 1,
    week: 2,
  },
  {
    id: "fr-unite2",
    subject: "frans",
    titel: "Unité 2: avoir en être",
    deadlineDag: 4,
    gegevenOpDag: 1,
    week: 2,
  },
];

/* ---------- Opdrachten (huiswerk maken) ---------- */

export type Question = { vraag: string; tekst?: string; uitleg?: string } & (
  | { opties: string[]; juist: number; open?: undefined }
  | { open: true; antwoorden: string[]; hint?: string }
);

export type MiniGameDef = { titel: string; uitleg: string } & (
  | { type: "koppel"; paren: [string, string][] }
  | { type: "snel"; sommen: [string, string][]; seconden: number }
  | { type: "volgorde"; items: string[] }
  | { type: "sorteer"; bakken: [string, string]; items: [string, 0 | 1][]; seconden: number }
);

export const MINIGAMES: Record<string, MiniGameDef> = {
  // ---------- week 2 ----------
  "nl-h4": {
    type: "sorteer",
    titel: "-te of -de?",
    uitleg: "Krijgt dit werkwoord in de verleden tijd -te of -de? Denk aan 't kofschip.",
    bakken: ["-te(n)", "-de(n)"],
    items: [
      ["werken", 0],
      ["fietsen", 0],
      ["maken", 0],
      ["missen", 0],
      ["lachen", 0],
      ["horen", 1],
      ["leren", 1],
      ["spelen", 1],
      ["verhuizen", 1],
      ["leven", 1],
    ],
    seconden: 35,
  },
  "wi-h2": {
    type: "snel",
    titel: "Vereenvoudigen",
    uitleg: "Schrijf de breuk zo eenvoudig mogelijk (bijv. 2/4 → 1/2).",
    sommen: [
      ["2/4", "1/2"],
      ["3/9", "1/3"],
      ["6/8", "3/4"],
      ["5/10", "1/2"],
      ["10/15", "2/3"],
      ["8/12", "2/3"],
      ["9/12", "3/4"],
      ["4/20", "1/5"],
    ],
    seconden: 50,
  },
  "bio-cel": {
    type: "koppel",
    titel: "Onderdelen van de cel",
    uitleg: "Koppel elk celdeel aan wat het doet.",
    paren: [
      ["celkern", "regelt alles in de cel"],
      ["celmembraan", "laat stoffen door"],
      ["cytoplasma", "vloeistof in de cel"],
      ["celwand", "stevigheid (plant)"],
      ["bladgroenkorrel", "fotosynthese (plant)"],
      ["vacuole", "blaasje met vocht"],
    ],
  },
  "gs-romeinen": {
    type: "koppel",
    titel: "Romeinse woorden",
    uitleg: "Koppel het begrip aan de uitleg.",
    paren: [
      ["limes", "grens van het Romeinse Rijk"],
      ["castellum", "Romeins fort"],
      ["legioen", "groot Romeins leger"],
      ["aquaduct", "waterleiding"],
      ["Latijn", "taal van de Romeinen"],
      ["handel", "ruilen en verkopen"],
    ],
  },
  "en-unit2": {
    type: "koppel",
    titel: "Hobbies",
    uitleg: "Koppel de Engelse hobby aan de vertaling.",
    paren: [
      ["to swim", "zwemmen"],
      ["to draw", "tekenen"],
      ["to cook", "koken"],
      ["to read", "lezen"],
      ["to play the guitar", "gitaar spelen"],
      ["to dance", "dansen"],
    ],
  },
  "fr-unite2": {
    type: "koppel",
    titel: "Avoir et être",
    uitleg: "Koppel de Franse vorm aan de vertaling.",
    paren: [
      ["j'ai", "ik heb"],
      ["tu as", "jij hebt"],
      ["il a", "hij heeft"],
      ["je suis", "ik ben"],
      ["tu es", "jij bent"],
      ["elle est", "zij is"],
    ],
  },
  "wi-opdr": {
    type: "snel",
    titel: "Rekenrace",
    uitleg: "Warm je brein op! Hoeveel sommen los jij op binnen 45 seconden?",
    seconden: 45,
    sommen: [
      ["7 × 8", "56"],
      ["12 × 3", "36"],
      ["81 : 9", "9"],
      ["−4 + 10", "6"],
      ["15 − 22", "-7"],
      ["6 × 7", "42"],
      ["144 : 12", "12"],
      ["25% van 80", "20"],
      ["3²", "9"],
      ["−3 × 5", "-15"],
      ["100 − 37", "63"],
      ["9 × 9", "81"],
    ],
  },
  "en-woorden": {
    type: "koppel",
    titel: "Word Match",
    uitleg: "Koppel elk Engels woord aan de Nederlandse vertaling.",
    paren: [
      ["teacher", "docent"],
      ["classroom", "lokaal"],
      ["break", "pauze"],
      ["pencil case", "etui"],
      ["to forget", "vergeten"],
      ["test", "toets"],
    ],
  },
  "fr-woorden": {
    type: "koppel",
    titel: "Les mots",
    uitleg: "Koppel elk Frans woord aan de Nederlandse vertaling.",
    paren: [
      ["bonjour", "goedendag"],
      ["merci", "dank je"],
      ["au revoir", "tot ziens"],
      ["l'école", "de school"],
      ["le livre", "het boek"],
      ["la trousse", "het etui"],
    ],
  },
  "nl-h3": {
    type: "koppel",
    titel: "Zinsdelen-match",
    uitleg: "Koppel elk begrip aan de goede uitleg.",
    paren: [
      ["persoonsvorm", "verandert bij tijd/getal"],
      ["onderwerp", "wie of wat + pv"],
      ["signaalwoord", "toont verband"],
      ["hoofdgedachte", "belangrijkste zin"],
      ["'t kofschip", "regel voor -te/-de"],
    ],
  },
  "gs-presentatie": {
    type: "volgorde",
    titel: "Tijdlijn-uitdaging",
    uitleg: "Klik de gebeurtenissen aan van oud naar nieuw.",
    items: [
      "Romeinen in Nederland",
      "Monniken verspreiden het christendom",
      "Leenstelsel en ridders",
      "Handel en steden groeien",
      "Grootebroek krijgt stadsrechten (1364)",
    ],
  },
};

MINIGAMES["bio-leven"] = {
  type: "sorteer",
  titel: "Leeft het of niet?",
  uitleg:
    "Sleep of tik elk ding naar de goede kant. Let op: iets wat ooit leefde, maar nu niet meer, telt als niet levend!",
  bakken: ["🌱 Levend", "🪨 Niet levend"],
  seconden: 40,
  items: [
    ["🐌 Slak", 0],
    ["🍄 Paddenstoel", 0],
    ["🌳 Eik", 0],
    ["🦠 Bacterie", 0],
    ["🐟 Goudvis", 0],
    ["🌻 Zonnebloem", 0],
    ["🪨 Steen", 1],
    ["🔥 Vuur", 1],
    ["🤖 Robot", 1],
    ["🪵 Plank", 1],
    ["☁️ Wolk", 1],
    ["🚗 Auto", 1],
  ],
};

export const EXERCISES: Record<string, { intro?: string; vragen: Question[] }> = {
  // ---------- week 2 ----------
  "nl-h4": {
    intro:
      "Nederlands hoofdstuk 4 — Werkwoorden in de verleden tijd. Zoek de stam en kijk of de laatste letter in 't kofschip zit: dan -te(n), anders -de(n).",
    vragen: [
      { vraag: "Gisteren ___ (fietsen) ik naar school.", open: true, antwoorden: ["fietste"] },
      { vraag: "Wij ___ (spelen) gisteren voetbal.", open: true, antwoorden: ["speelden"] },
      {
        vraag: "Zij ___ (antwoorden) meteen.",
        open: true,
        antwoorden: ["antwoordde"],
        uitleg: "Stam antwoord + de = antwoordde (twee keer d!).",
      },
      {
        vraag: "Welk werkwoord krijgt -te in de verleden tijd?",
        opties: ["horen", "dansen", "bouwen"],
        juist: 1,
        uitleg: "Stam dans eindigt op s, die zit in 't kofschip: danste.",
      },
      {
        vraag: "Wat is het lijdend voorwerp in: 'Daan vergeet zijn gymtas.'",
        open: true,
        antwoorden: ["zijn gymtas", "gymtas"],
        uitleg: "Wat vergeet Daan? Zijn gymtas.",
      },
      {
        vraag: "Wat is de persoonsvorm in: 'Gisteren heeft Noor een boek geleend.'",
        opties: ["geleend", "Noor", "heeft"],
        juist: 2,
      },
    ],
  },
  "wi-h2": {
    intro: "Wiskunde H2 — Breuken. Geef je antwoord als breuk, zo eenvoudig mogelijk (bijv. 3/4).",
    vragen: [
      { vraag: "1/4 + 2/4 = ?", open: true, antwoorden: ["3/4"] },
      { vraag: "Vereenvoudig 6/9.", open: true, antwoorden: ["2/3"] },
      { vraag: "Welke breuk is het grootst?", opties: ["3/5", "1/2", "2/3"], juist: 2 },
      {
        vraag: "1/2 + 1/4 = ?",
        open: true,
        antwoorden: ["3/4"],
        uitleg: "1/2 = 2/4, dus 2/4 + 1/4 = 3/4.",
      },
      { vraag: "Hoeveel is 1/3 van 18?", open: true, antwoorden: ["6"] },
      { vraag: "Welke breuk is gelijk aan 0,75?", opties: ["7/5", "3/4", "1/75"], juist: 1 },
    ],
  },
  "bio-cel": {
    intro: "Biologie paragraaf 2.1 — De cel. Alle organismen zijn opgebouwd uit cellen.",
    vragen: [
      {
        vraag: "Wat heeft een plantencel wél en een dierlijke cel niet?",
        opties: ["Een celkern", "Een celwand", "Cytoplasma"],
        juist: 1,
      },
      {
        vraag: "Waar zit het erfelijk materiaal?",
        opties: ["In de celkern", "In de vacuole", "In de celwand"],
        juist: 0,
      },
      {
        vraag: "Met welk instrument bekijk je cellen?",
        open: true,
        antwoorden: ["microscoop", "een microscoop", "de microscoop"],
      },
      {
        vraag: "Waar vindt fotosynthese plaats?",
        opties: ["In de celkern", "In het celmembraan", "In de bladgroenkorrels"],
        juist: 2,
      },
      {
        vraag: "Zijn alle organismen opgebouwd uit cellen?",
        opties: ["Nee, alleen dieren", "Ja", "Nee, alleen planten"],
        juist: 1,
      },
      {
        vraag: "Hoe heet het dunne vliesje om elke cel?",
        open: true,
        antwoorden: ["celmembraan", "het celmembraan", "membraan"],
      },
    ],
  },
  "gs-romeinen": {
    intro:
      "Geschiedenis paragraaf 2.1 — De Romeinen in Nederland. Een deel van Nederland hoorde bij het Romeinse Rijk; de Rijn was de grens.",
    vragen: [
      {
        vraag: "Welke rivier was in Nederland de grens van het Romeinse Rijk?",
        opties: ["De Maas", "De Rijn", "De IJssel"],
        juist: 1,
      },
      {
        vraag: "Hoe noemen we die grens?",
        opties: ["Het castellum", "De terp", "De limes"],
        juist: 2,
      },
      {
        vraag: "Bij welk tijdvak hoort de Romeinse tijd?",
        opties: ["Grieken en Romeinen", "Monniken en ridders", "Jagers en boeren"],
        juist: 0,
      },
      {
        vraag: "Hoe heet een Romeins fort?",
        open: true,
        antwoorden: ["castellum", "een castellum"],
      },
      {
        vraag: "Welke stad was al een Romeinse nederzetting?",
        opties: ["Lelystad", "Nijmegen", "Almere"],
        juist: 1,
      },
      {
        vraag: "Wat brachten de Romeinen naar onze streken?",
        opties: ["Elektriciteit", "Treinen", "Wegen en stenen gebouwen"],
        juist: 2,
      },
    ],
  },
  "en-unit2": {
    intro:
      "Engels unit 2 — Hobbies. Let op: bij he, she en it komt er een -s achter het werkwoord (she plays).",
    vragen: [
      { vraag: "Vertaal naar het Engels: tekenen", open: true, antwoorden: ["to draw", "draw"] },
      { vraag: "Vertaal naar het Engels: koken", open: true, antwoorden: ["to cook", "cook"] },
      {
        vraag: "Vul in (to play): Mo ___ football every Saturday.",
        open: true,
        antwoorden: ["plays"],
        uitleg: "Mo = he → plays.",
      },
      { vraag: "Vul in (to like): My friends ___ gaming.", open: true, antwoorden: ["like"] },
      {
        vraag: "Welke zin is goed?",
        opties: ["She watch TV.", "She watchs TV.", "She watches TV."],
        juist: 2,
        uitleg: "Na -ch komt -es: watches.",
      },
      {
        vraag: "Vertaal naar het Nederlands: I am good at swimming.",
        open: true,
        antwoorden: ["ik ben goed in zwemmen"],
      },
    ],
  },
  "fr-unite2": {
    intro: "Frans unité 2 — Avoir (hebben) en être (zijn). Die twee heb je in elke zin nodig!",
    vragen: [
      { vraag: "Vul in: J'___ douze ans.", opties: ["suis", "ai", "as"], juist: 1 },
      { vraag: "Vul in: Tu ___ très sympa.", opties: ["es", "as", "est"], juist: 0 },
      { vraag: "Vul in: Elle ___ un chat.", opties: ["est", "ai", "a"], juist: 2 },
      { vraag: "Vertaal naar het Frans: ik ben", open: true, antwoorden: ["je suis"] },
      { vraag: "Vertaal naar het Frans: hij heeft", open: true, antwoorden: ["il a"] },
      {
        vraag: "Wat betekent: Nous avons un test demain.",
        opties: [
          "Wij hadden gisteren een toets.",
          "Wij hebben morgen een toets.",
          "Wij zijn morgen een toets.",
        ],
        juist: 1,
      },
    ],
  },
  "wi-opdr": {
    intro:
      "Wiskunde brugklas — hoofdstuk Getallen & Verbanden. Typ je antwoord zelf in (geen rekenmachine!). Kommagetallen mag je met een komma of punt schrijven.",
    vragen: [
      {
        vraag: "Bereken: 3 + 4 × 5 − 2",
        open: true,
        antwoorden: ["21"],
        hint: "Eerst vermenigvuldigen, dan optellen en aftrekken.",
        uitleg: "4 × 5 = 20, dus 3 + 20 − 2 = 21.",
      },
      {
        vraag: "Bereken: (−6) + 14 − (−3)",
        open: true,
        antwoorden: ["11"],
        hint: "Min een negatief getal is hetzelfde als plus.",
        uitleg: "−6 + 14 = 8, en 8 + 3 = 11.",
      },
      {
        vraag: "Vereenvoudig de breuk 18/24.",
        open: true,
        antwoorden: ["3/4"],
        hint: "Deel teller en noemer door hetzelfde getal.",
        uitleg: "Deel beide door 6: 18/24 = 3/4.",
      },
      {
        vraag: "Bereken: 1/2 + 1/3 (schrijf als breuk)",
        open: true,
        antwoorden: ["5/6"],
        hint: "Maak de noemers gelijk.",
        uitleg: "3/6 + 2/6 = 5/6.",
      },
      {
        vraag: "Een jas kost €60. Je krijgt 15% korting. Hoeveel euro betaal je?",
        open: true,
        antwoorden: ["51", "51,00", "€51", "51 euro"],
        uitleg: "15% van 60 = 9. 60 − 9 = €51.",
      },
      {
        vraag: "Los op: 3x + 7 = 25. x = ?",
        open: true,
        antwoorden: ["6", "x=6"],
        uitleg: "3x = 18, dus x = 6.",
      },
      {
        vraag: "Een rechthoek is 8 cm lang en 5 cm breed. Wat is de omtrek in cm?",
        open: true,
        antwoorden: ["26", "26cm"],
        uitleg: "2 × 8 + 2 × 5 = 26 cm.",
      },
      {
        vraag: "Formule: kosten = 4 × aantal + 3. Wat zijn de kosten bij aantal = 7?",
        open: true,
        antwoorden: ["31"],
        uitleg: "4 × 7 + 3 = 31.",
      },
      {
        vraag: "Bereken: −2 × (5 − 9) + 3²",
        open: true,
        antwoorden: ["17"],
        hint: "Haakjes eerst, dan machten, dan vermenigvuldigen.",
        uitleg: "5 − 9 = −4, −2 × −4 = 8, 3² = 9, dus 8 + 9 = 17.",
      },
      {
        vraag: "Bereken: 2/3 × 9/4 (zo eenvoudig mogelijk)",
        open: true,
        antwoorden: ["3/2", "1 1/2", "1,5", "1.5"],
        uitleg: "18/12 = 3/2.",
      },
      {
        vraag: "Los op: 5x − 4 = 2x + 11. x = ?",
        open: true,
        antwoorden: ["5", "x=5"],
        hint: "Breng alle x naar één kant.",
        uitleg: "3x = 15, dus x = 5.",
      },
      {
        vraag: "Een fiets kost €480 en wordt 25% duurder. Nieuwe prijs in euro?",
        open: true,
        antwoorden: ["600", "€600", "600 euro"],
        uitleg: "25% van 480 = 120. 480 + 120 = 600.",
      },
      {
        vraag: "Een vierkant heeft een oppervlakte van 49 cm². Hoe groot is de omtrek in cm?",
        open: true,
        antwoorden: ["28", "28cm"],
        uitleg: "Zijde = √49 = 7, omtrek = 4 × 7 = 28.",
      },
      {
        vraag: "Rond 3,4567 af op twee decimalen.",
        open: true,
        antwoorden: ["3,46", "3.46"],
        uitleg: "Derde decimaal is 6 → naar boven.",
      },
      {
        vraag: "Je fietst 18 km in 45 minuten. Hoeveel km/u is dat?",
        open: true,
        antwoorden: ["24", "24km/u", "24 km/u"],
        uitleg: "45 min = 0,75 uur. 18 : 0,75 = 24 km/u.",
      },
    ],
  },
  "fr-woorden": {
    intro:
      "Frans unité 1 — Bonjour! Vertaal de woordjes. Accenten mag je weglaten, maar het is netter als je ze typt.",
    vragen: [
      { vraag: "Vertaal naar het Frans: dank je", open: true, antwoorden: ["merci"] },
      {
        vraag: "Vertaal naar het Frans: tot ziens",
        open: true,
        antwoorden: ["au revoir"],
      },
      {
        vraag: "Vertaal naar het Nederlands: le cahier",
        open: true,
        antwoorden: ["het schrift", "schrift", "het schrijfboek"],
      },
      {
        vraag: "Vertaal naar het Frans: de school",
        open: true,
        antwoorden: ["l'école", "l'ecole", "lécole", "l ecole"],
      },
      {
        vraag: "Wat is het lidwoord? ___ table (de tafel)",
        opties: ["le", "la", "les"],
        juist: 1,
        uitleg: "Table is vrouwelijk: la table.",
      },
      {
        vraag: "Hoe zeg je 'Ik heet Sem'?",
        opties: ["Je m'appelle Sem.", "Je suis appelle Sem.", "Moi nom Sem."],
        juist: 0,
      },
    ],
  },
  "en-woorden": {
    intro:
      "Engels unit 1 — School life. Vertaal de woorden en vul de zinnen aan. Let op je spelling!",
    vragen: [
      { vraag: "Vertaal naar het Engels: huiswerk", open: true, antwoorden: ["homework"] },
      {
        vraag: "Vertaal naar het Engels: rooster",
        open: true,
        antwoorden: ["timetable", "schedule"],
      },
      {
        vraag: "Vertaal naar het Engels: vriendelijk",
        open: true,
        antwoorden: ["friendly", "kind"],
      },
      {
        vraag: "Vertaal naar het Nederlands: to borrow",
        open: true,
        antwoorden: ["lenen", "te lenen"],
      },
      {
        vraag: "Vul in met am / is / are: My friends ___ in class 1B.",
        open: true,
        antwoorden: ["are"],
        uitleg: "Meervoud (my friends) → are.",
      },
      {
        vraag: "Vul in met de juiste vorm van 'to have': She ___ a new bike.",
        open: true,
        antwoorden: ["has"],
        uitleg: "He/she/it → has.",
      },
      {
        vraag: "Present simple: He ___ (play) football every Saturday.",
        open: true,
        antwoorden: ["plays"],
        uitleg: "He/she/it krijgt een -s.",
      },
      {
        vraag: "Welke zin is goed?",
        opties: ["She don't like maths.", "She doesn't like maths.", "She not likes maths."],
        juist: 1,
        uitleg: "Ontkenning bij he/she/it: doesn't + hele werkwoord.",
      },
      {
        vraag: "Maak meervoud: one child, two ___",
        open: true,
        antwoorden: ["children"],
        uitleg: "Onregelmatig meervoud.",
      },
      {
        vraag: "Vertaal naar het Engels: Ik ben twaalf jaar oud.",
        open: true,
        antwoorden: [
          "i am twelve years old",
          "i'm twelve years old",
          "i am 12 years old",
          "i'm 12 years old",
          "i am twelve",
          "i'm twelve",
        ],
      },
      {
        vraag: "Past simple: Yesterday we ___ (go) to the beach.",
        open: true,
        antwoorden: ["went"],
        uitleg: "Go is onregelmatig: go – went – gone.",
      },
      {
        vraag: "Maak een vraag: ___ you like pizza? (do/does)",
        open: true,
        antwoorden: ["do"],
        uitleg: "You → do.",
      },
      {
        vraag: "Present continuous: Look! The dog ___ (run) in the garden.",
        open: true,
        antwoorden: ["is running"],
        uitleg: "Is + ww-ing, en bij run verdubbel je de n.",
      },
      {
        vraag: "Welke zin is goed?",
        opties: [
          "There is three books on the table.",
          "There are three books on the table.",
          "There be three books on the table.",
        ],
        juist: 1,
        uitleg: "Meervoud → there are.",
      },
      {
        vraag: "Vertaal naar het Engels: Mag ik naar de wc?",
        open: true,
        antwoorden: [
          "may i go to the toilet",
          "can i go to the toilet",
          "may i go to the bathroom",
          "can i go to the bathroom",
          "may i go to the toilet?",
          "can i go to the toilet?",
        ],
      },
      {
        vraag: "Vertaal naar het Engels: Mijn telefoon ligt in mijn kluisje.",
        open: true,
        antwoorden: ["my phone is in my locker", "my phone is in my locker."],
      },
    ],
  },
  "nl-h3": {
    intro:
      "Nederlands hoofdstuk 3 — Lezen & taalverzorging.\n\nTekst: 'De eerste week'\nNoor (12) begon deze maand in de brugklas van het Martinuscollege. De eerste dagen verdwaalde ze twee keer: ze stond in b141 terwijl haar les in b114 was. 'Ik had de cijfers omgedraaid,' lacht ze. Inmiddels weet ze dat het eerste cijfer de verdieping is en de rest het lokaal. Toch vindt Noor plannen nog het lastigst. Daarom schrijft ze sinds vorige week elke avond in haar agenda wat ze de volgende dag moet meenemen.",
    vragen: [
      {
        vraag: "In welk lokaal had Noor les toen ze verdwaalde?",
        open: true,
        antwoorden: ["b1.14", "b114"],
      },
      {
        vraag: "Wat betekent het eerste cijfer in een lokaalnummer volgens de tekst?",
        open: true,
        antwoorden: ["verdieping", "de verdieping"],
      },
      {
        vraag: "Wat is de hoofdgedachte van de tekst?",
        opties: [
          "Het Martinuscollege is een groot gebouw.",
          "Noor went aan de middelbare school en leert plannen.",
          "Noor vindt de brugklas niet leuk.",
        ],
        juist: 1,
      },
      {
        vraag: "Zoek in de tekst een signaalwoord dat een tegenstelling aangeeft.",
        open: true,
        antwoorden: ["toch", "terwijl"],
        uitleg: "'Toch' en 'terwijl' geven een tegenstelling aan.",
      },
      {
        vraag: "Werkwoordspelling: Gisteren ___ (verhuizen) mijn buren.",
        open: true,
        antwoorden: ["verhuisden"],
        uitleg:
          "Kijk naar het hele werkwoord: verhuizen heeft een z. De z zit niet in 't kofschip → -de(n): verhuisden.",
      },
      {
        vraag: "Werkwoordspelling: Hij ___ (worden) morgen dertien.",
        open: true,
        antwoorden: ["wordt"],
        uitleg: "Hij → stam + t: wordt.",
      },
      {
        vraag: "Wat is het onderwerp in de zin: 'Na school fietsen Sem en Lotte naar huis.'",
        open: true,
        antwoorden: ["sem en lotte"],
        uitleg: "Wie fietsen? Sem en Lotte.",
      },
      {
        vraag: "Wat is de persoonsvorm in: 'Morgen heb ik een toets aardrijkskunde.'",
        open: true,
        antwoorden: ["heb"],
        uitleg: "Maak de zin vragend: heb ik…? → heb.",
      },
      {
        vraag: "Werkwoordspelling: Ik ___ (antwoorden) de docent gisteren meteen.",
        open: true,
        antwoorden: ["antwoordde"],
        uitleg: "Stam antwoord eindigt op d → +de: antwoordde.",
      },
      {
        vraag: "Werkwoordspelling: ___ jij morgen ook mee? (gaan)",
        open: true,
        antwoorden: ["ga"],
        uitleg: "Jij achter de pv → geen t: ga jij.",
      },
      {
        vraag: "Werkwoordspelling: Het pakket werd ___ (bezorgen) bij de buren.",
        open: true,
        antwoorden: ["bezorgd"],
        uitleg:
          "Voltooid deelwoord: stam bezorg eindigt op een g. Die zit niet in 't kofschip → -d: bezorgd.",
      },
      {
        vraag: "Welk verband geeft het signaalwoord 'daarom' in de tekst aan?",
        opties: ["Tegenstelling", "Oorzaak/gevolg", "Opsomming", "Tijd"],
        juist: 1,
        uitleg: "Ze vindt plannen lastig → daarom (gevolg) schrijft ze in haar agenda.",
      },
      {
        vraag: "Wat is het lijdend voorwerp in: 'Noor schrijft haar huiswerk in haar agenda.'",
        open: true,
        antwoorden: ["haar huiswerk"],
        uitleg: "Wat schrijft Noor? Haar huiswerk.",
      },
    ],
  },
  "gs-presentatie": {
    intro:
      "Geschiedenis — Tijdvak 3 & 4: Monniken, ridders en steden (500–1500).\n\nIn de vroege middeleeuwen leefden de meeste mensen als boer op het platteland. Het leenstelsel bepaalde wie de macht had: de koning gaf land in leen aan edelen, en zij gaven een deel door aan ridders. In ruil moesten ze trouw zijn en meevechten. Horigen werkten op het land van de heer en mochten niet zomaar vertrekken. Vanaf ongeveer 1000 groeide de handel. Steden kregen stadsrechten, zoals het recht om een muur te bouwen en markt te houden. Ook in West-Friesland ontstonden steden: Grootebroek kreeg in 1364 stadsrechten.",
    vragen: [
      {
        vraag: "Hoe heet het systeem waarbij land werd uitgeleend in ruil voor trouw?",
        open: true,
        antwoorden: ["leenstelsel", "het leenstelsel"],
      },
      {
        vraag: "Hoe noem je boeren die op het land van de heer werkten en niet zomaar weg mochten?",
        open: true,
        antwoorden: ["horigen", "horige"],
      },
      {
        vraag: "Noem één stadsrecht uit de tekst.",
        open: true,
        antwoorden: [
          "muur",
          "muur bouwen",
          "markt",
          "markt houden",
          "marktrecht",
          "een muur bouwen",
          "markt houden",
        ],
      },
      { vraag: "In welk jaar kreeg Grootebroek stadsrechten?", open: true, antwoorden: ["1364"] },
      {
        vraag: "Waarom groeiden steden vanaf ongeveer het jaar 1000?",
        opties: [
          "Door de groei van de handel",
          "Omdat ridders er gingen wonen",
          "Omdat boeren geen land meer hadden",
        ],
        juist: 0,
      },
      {
        vraag: "In welke eeuw valt het jaar 1364?",
        open: true,
        antwoorden: ["14", "14e", "14de", "veertiende", "14e eeuw", "veertiende eeuw"],
        uitleg: "1301–1400 is de 14e eeuw.",
      },
      {
        vraag: "Welk tijdvak hoort bij 'monniken en ridders' (500–1000)? Typ het nummer.",
        open: true,
        antwoorden: ["3", "tijdvak 3"],
      },
      {
        vraag: "Wat kregen horigen van de heer in ruil voor hun werk?",
        opties: ["Bescherming en een stuk grond", "Een salaris in geld", "Stadsrechten"],
        juist: 0,
      },
      {
        vraag: "Hoe heet het gebied rond Grootebroek, waar ook het Martinuscollege staat?",
        open: true,
        antwoorden: ["west-friesland", "westfriesland", "west friesland"],
      },
      {
        vraag: "Hoeveel jaar geleden kreeg Grootebroek stadsrechten (reken vanaf 2026)?",
        open: true,
        antwoorden: ["662"],
        uitleg: "2026 − 1364 = 662.",
      },
    ],
  },
};

EXERCISES["bio-leven"] = {
  intro:
    "Biologie hoofdstuk 1 — Organismen.\n\nAlles wat leeft noemen we een organisme. Organismen hebben levenskenmerken: ze groeien, planten zich voort, nemen voedsel op, scheiden afvalstoffen uit, reageren op prikkels, bewegen en ademen. Alle organismen zijn opgebouwd uit cellen. Een plantencel heeft, anders dan een dierlijke cel, een celwand, bladgroenkorrels en een grote vacuole.",
  vragen: [
    {
      vraag: "Hoe noem je alles wat leeft?",
      open: true,
      antwoorden: ["organisme", "organismen", "een organisme"],
    },
    {
      vraag: "Waaruit zijn alle organismen opgebouwd?",
      open: true,
      antwoorden: ["cellen", "cel", "uit cellen"],
    },
    {
      vraag: "Welke is géén levenskenmerk?",
      opties: ["Groeien", "Reageren op prikkels", "Kunnen praten", "Voortplanten"],
      juist: 2,
      uitleg: "Praten kunnen alleen mensen. Planten leven ook, maar praten niet.",
    },
    {
      vraag: "Wat heeft een plantencel wél en een dierlijke cel niet?",
      opties: ["Celkern", "Celwand", "Celmembraan", "Cytoplasma"],
      juist: 1,
      uitleg: "Celwand, bladgroenkorrels en een grote vacuole zijn typisch voor planten.",
    },
    {
      vraag: "Een plant groeit naar het licht toe. Welk levenskenmerk is dat?",
      open: true,
      antwoorden: ["reageren op prikkels", "reageren op een prikkel", "reageren", "prikkels"],
      uitleg: "Licht is een prikkel; de plant reageert erop.",
    },
    {
      vraag: "In welke delen van een plantencel wordt bladgroen gemaakt? (bladgroen...)",
      open: true,
      antwoorden: ["bladgroenkorrels", "bladgroenkorrel", "chloroplasten"],
    },
    {
      vraag: "Is een dood blad op de grond een organisme?",
      opties: ["Ja, het was ooit levend", "Nee, het leeft niet meer", "Alleen in de zomer"],
      juist: 1,
      uitleg: "Het blad was deel van een organisme, maar leeft nu niet meer.",
    },
    {
      vraag: "Welk instrument gebruik je om cellen te bekijken?",
      open: true,
      antwoorden: ["microscoop", "een microscoop", "de microscoop"],
    },
    {
      vraag: "Welk deel van de cel bestuurt alles wat er in de cel gebeurt?",
      opties: ["Vacuole", "Celkern", "Celwand"],
      juist: 1,
    },
    {
      vraag: "Hoeveel levenskenmerken staan er in de tekst?",
      open: true,
      antwoorden: ["7", "zeven"],
    },
  ],
};

/* ---------- Onverwachte situaties ---------- */

export type SkillId =
  | "planning"
  | "tijdmanagement"
  | "organisatie"
  | "leren"
  | "zelfstandigheid"
  | "verantwoordelijkheid";

export const SKILL_META: Record<SkillId, { naam: string; icon: string; kleur: string }> = {
  planning: { naam: "Planning", icon: "📅", kleur: "bg-brand" },
  tijdmanagement: { naam: "Tijdmanagement", icon: "⏰", kleur: "bg-rose" },
  organisatie: { naam: "Organisatie", icon: "🎒", kleur: "bg-mint" },
  leren: { naam: "Leren", icon: "🧠", kleur: "bg-amber" },
  zelfstandigheid: { naam: "Zelfstandigheid", icon: "💪", kleur: "bg-brand-deep" },
  verantwoordelijkheid: { naam: "Verantwoordelijkheid", icon: "🤝", kleur: "bg-mint" },
};

export type Situation = {
  id: string;
  icon: string;
  titel: string;
  vraag: string;
  opties: {
    label: string;
    feedback: string;
    goed: boolean;
    effect: Partial<Record<SkillId, number>>;
  }[];
};

export const SITUATIONS: Situation[] = [
  {
    id: "s1",
    icon: "😰",
    titel: "Je hebt je huiswerk niet af",
    vraag: "De docent vraagt om je huiswerk. Wat doe je?",
    opties: [
      {
        label: "Ik doe alsof ik het vergeten ben.",
        feedback: "Een uitvlucht helpt je niet. De docent merkt het toch en jij loopt achter.",
        goed: false,
        effect: { verantwoordelijkheid: -8, zelfstandigheid: -3 },
      },
      {
        label: "Ik vertel de docent eerlijk wat er is gebeurd.",
        feedback:
          "Goed! Eerlijk zijn levert bijna altijd hulp op en je kunt een nieuwe afspraak maken.",
        goed: true,
        effect: { verantwoordelijkheid: 8, zelfstandigheid: 4 },
      },
      {
        label: "Ik kopieer snel van iemand.",
        feedback: "Overschrijven levert niets op: jij leert het niet en het kan als fraude gelden.",
        goed: false,
        effect: { verantwoordelijkheid: -10, leren: -5 },
      },
    ],
  },
  {
    id: "s2",
    icon: "🕐",
    titel: "Nog 4 minuten",
    vraag: "Je volgende lokaal is aan de andere kant van de school. Wat doe je?",
    opties: [
      {
        label: "Rustig blijven en de snelste route zoeken.",
        feedback: "Precies. Even je rooster checken en doorlopen: dan haal je het bijna altijd.",
        goed: true,
        effect: { tijdmanagement: 8, planning: 3 },
      },
      {
        label: "Naar een verkeerd lokaal gaan omdat het dichterbij is.",
        feedback: "Dan ben je alsnog te laat én in de verkeerde les.",
        goed: false,
        effect: { tijdmanagement: -7, organisatie: -3 },
      },
      {
        label: "Te laat komen en dat maar accepteren.",
        feedback: "Te laat komen kost lestijd en telt mee op je rapport.",
        goed: false,
        effect: { tijdmanagement: -9 },
      },
    ],
  },
  {
    id: "s3",
    icon: "📚",
    titel: "Toets én huiswerk",
    vraag: "Morgen heb je een toets, maar je hebt ook nog huiswerk. Wat doe je?",
    opties: [
      {
        label: "Alles bewaren tot vanavond laat.",
        feedback: "Uitstellen maakt de stapel groter en je wordt er moe van.",
        goed: false,
        effect: { planning: -8, leren: -4 },
      },
      {
        label: "Eerst een planning maken.",
        feedback: "Sterk! Als je opschrijft wat wanneer moet, valt het meestal mee.",
        goed: true,
        effect: { planning: 9, leren: 4 },
      },
      {
        label: "Alleen het huiswerk doen en niet leren.",
        feedback: "Je huiswerk is dan af, maar je toets gaat je verrassen.",
        goed: false,
        effect: { leren: -8 },
      },
    ],
  },
  {
    id: "s4",
    icon: "🤔",
    titel: "Je begrijpt de uitleg niet",
    vraag: "De docent legt iets uit en je snapt het niet. Wat doe je?",
    opties: [
      {
        label: "Niets doen en hopen dat je het later begrijpt.",
        feedback: "Je vraag blijft dan staan en bij de toets wordt het lastig.",
        goed: false,
        effect: { zelfstandigheid: -6, leren: -4 },
      },
      {
        label: "Je hand opsteken en om uitleg vragen.",
        feedback: "Top. Vragen stellen is geen zwakte, het is de snelste manier om iets te leren.",
        goed: true,
        effect: { zelfstandigheid: 8, leren: 6 },
      },
      {
        label: "Een klasgenoot vragen het uit te leggen.",
        feedback: "Ook slim! Samen leren werkt goed — check daarna wel of het echt klopt.",
        goed: true,
        effect: { zelfstandigheid: 5, leren: 3 },
      },
    ],
  },
  {
    id: "s5",
    icon: "🎒",
    titel: "Verkeerde boeken mee",
    vraag: "Je hebt de boeken van gisteren in je rugzak. Wat doe je?",
    opties: [
      {
        label: "Vanaf nu 's ochtends mijn rooster checken.",
        feedback: "Dat is de gewoonte die alles makkelijker maakt.",
        goed: true,
        effect: { organisatie: 9, planning: 3 },
      },
      {
        label: "Steeds alle boeken meenemen.",
        feedback: "Werkt wel, maar je rugzak wordt loodzwaar en je verliest overzicht.",
        goed: false,
        effect: { organisatie: 1 },
      },
      {
        label: "Elke les een boek lenen van iemand.",
        feedback: "Dat gaat een keer goed, daarna niet meer.",
        goed: false,
        effect: { organisatie: -7, verantwoordelijkheid: -4 },
      },
    ],
  },
  {
    id: "s6",
    icon: "💬",
    titel: "Groepsopdracht",
    vraag: "Je groepje doet niets aan de opdracht. Wat doe je?",
    opties: [
      {
        label: "Alles zelf maken en niets zeggen.",
        feedback: "Je redt de opdracht, maar het is niet eerlijk en je leert niet samenwerken.",
        goed: false,
        effect: { zelfstandigheid: 3, verantwoordelijkheid: -3 },
      },
      {
        label: "Taken verdelen en een deadline afspreken.",
        feedback: "Precies zoals het werkt: verdelen en afspreken wanneer het klaar is.",
        goed: true,
        effect: { planning: 7, verantwoordelijkheid: 6 },
      },
      {
        label: "Niets doen, want zij doen ook niets.",
        feedback: "Dan levert niemand iets in en jij krijgt ook een lage beoordeling.",
        goed: false,
        effect: { verantwoordelijkheid: -9 },
      },
    ],
  },
  {
    id: "s7",
    icon: "😴",
    titel: "Laat opgebleven",
    vraag: "Je hebt tot laat gegamed en bent moe. Wat doe je?",
    opties: [
      {
        label: "In de les bijslapen.",
        feedback: "Je mist de uitleg en moet het thuis alsnog leren.",
        goed: false,
        effect: { leren: -7, verantwoordelijkheid: -4 },
      },
      {
        label: "Vandaag eerder stoppen met gamen en op tijd naar bed.",
        feedback: "Slim. Uitgerust naar school is het halve werk.",
        goed: true,
        effect: { verantwoordelijkheid: 7, leren: 4 },
      },
      {
        label: "Extra energiedrank nemen.",
        feedback: "Kort een boost, daarna nog vermoeider. Geen oplossing.",
        goed: false,
        effect: { verantwoordelijkheid: -5 },
      },
    ],
  },
  {
    id: "s8",
    icon: "🗺️",
    titel: "Je bent verdwaald",
    vraag: "Je vindt lokaal b230 niet. Wat doe je?",
    opties: [
      {
        label: "Rondlopen tot ik het vind.",
        feedback: "Kost veel tijd. De plattegrond of iemand vragen is sneller.",
        goed: false,
        effect: { tijdmanagement: -5 },
      },
      {
        label: "De plattegrond bekijken en het eerste cijfer van de code volgen.",
        feedback:
          "Goed! Op het Martinuscollege zegt de code alles: b230 is de 2e verdieping (het eerste cijfer), lokaal 30.",
        goed: true,
        effect: { zelfstandigheid: 7, tijdmanagement: 5 },
      },
      {
        label: "Naar huis gaan.",
        feedback: "Dat is spijbelen — en het probleem is morgen nog steeds hetzelfde.",
        goed: false,
        effect: { verantwoordelijkheid: -10, tijdmanagement: -5 },
      },
    ],
  },
  {
    id: "s9",
    icon: "📵",
    titel: "Telefoonvrije school",
    vraag:
      "Het Martinuscollege is telefoonvrij. Je krijgt in de pauze een appje binnen. Wat doe je?",
    opties: [
      {
        label: "Even stiekem kijken op de wc.",
        feedback:
          "Wordt je gesnapt, dan ben je je telefoon kwijt tot het eind van de dag. En je pauze was ook niet echt pauze.",
        goed: false,
        effect: { verantwoordelijkheid: -8 },
      },
      {
        label: "Telefoon uit laten in mijn kluisje en na school pas kijken.",
        feedback: "Top! Het appje kan wachten. Je pauze is voor kletsen, eten en even bijkomen.",
        goed: true,
        effect: { verantwoordelijkheid: 8, zelfstandigheid: 4 },
      },
      {
        label: "Een klasgenoot vragen of ik zijn telefoon even mag lenen.",
        feedback: "Dan breek je samen de regel. Ook voor hem gaat dat mis.",
        goed: false,
        effect: { verantwoordelijkheid: -6, organisatie: -2 },
      },
    ],
  },
  {
    id: "s10",
    icon: "🪧",
    titel: "Roosterwijziging",
    vraag: "Je loopt naar wiskunde, maar op de roosterpaal in de hal staat iets rood. Wat doe je?",
    opties: [
      {
        label: "Negeren, ik weet mijn rooster toch al.",
        feedback:
          "Juist rode meldingen zijn wijzigingen: ander lokaal of uitval. Nu sta je voor een lege deur.",
        goed: false,
        effect: { organisatie: -6, tijdmanagement: -4 },
      },
      {
        label: "Bij de roosterpaal checken wat er veranderd is.",
        feedback:
          "Goed zo! Omdat er geen telefoons zijn, zijn de roosterpalen je beste vriend. Elke ochtend en elke pauze even kijken.",
        goed: true,
        effect: { organisatie: 8, zelfstandigheid: 5 },
      },
      {
        label: "Mijn telefoon pakken om het rooster te checken.",
        feedback: "Telefoon blijft weg op school. Daarvoor staan juist de roosterpalen in de hal.",
        goed: false,
        effect: { verantwoordelijkheid: -5 },
      },
    ],
  },
  {
    id: "s11",
    icon: "🕳️",
    titel: "Tussenuur",
    vraag: "Je les valt uit en je hebt een tussenuur. Wat doe je?",
    opties: [
      {
        label: "In de aula of mediatheek alvast huiswerk maken.",
        feedback: "Slim! Dan heb je vanavond meer vrije tijd.",
        goed: true,
        effect: { planning: 7, tijdmanagement: 5 },
      },
      {
        label: "Rondhangen en wachten tot het voorbij is.",
        feedback: "Kan, maar zonde van een gratis uur.",
        goed: false,
        effect: { tijdmanagement: -3 },
      },
      {
        label: "Naar het winkelcentrum lopen en te laat terugkomen.",
        feedback:
          "Brugklassers mogen meestal niet zomaar van het terrein. En te laat komen telt mee.",
        goed: false,
        effect: { verantwoordelijkheid: -8, tijdmanagement: -5 },
      },
    ],
  },
  {
    id: "s12",
    icon: "🔐",
    titel: "Kluisje-code vergeten",
    vraag: "Je kluisje gaat niet open en je boeken liggen erin. Wat doe je?",
    opties: [
      {
        label: "Naar de conciërge gaan.",
        feedback:
          "Precies. De conciërge helpt je hier elke dag mee. Schrijf de code daarna in je agenda.",
        goed: true,
        effect: { zelfstandigheid: 6, organisatie: 4 },
      },
      {
        label: "Er net zo lang aan trekken tot hij opengaat.",
        feedback: "Dan maak je hem kapot, en dat moet je zelf betalen.",
        goed: false,
        effect: { verantwoordelijkheid: -6 },
      },
      {
        label: "Zonder boeken naar de les gaan en niets zeggen.",
        feedback: "Even melden bij de docent is beter. Dan weet hij waarom.",
        goed: false,
        effect: { organisatie: -5 },
      },
    ],
  },
  {
    id: "s13",
    icon: "📉",
    titel: "Een onvoldoende",
    vraag: "Je ziet in Magister een 4,8 voor je eerste toets. Wat doe je?",
    opties: [
      {
        label: "Kijken welke vragen fout gingen en het vragen aan de docent.",
        feedback:
          "Sterk! Van fouten leer je het meest. Volgende keer weet je waar je op moet letten.",
        goed: true,
        effect: { leren: 8, zelfstandigheid: 5 },
      },
      {
        label: "Het verstoppen voor mijn ouders.",
        feedback: "Ze zien het toch in Magister. En samen een plan maken helpt juist.",
        goed: false,
        effect: { verantwoordelijkheid: -7 },
      },
      {
        label: "Denken: ik ben gewoon slecht in dit vak.",
        feedback: "Eén cijfer zegt weinig. Andere leermethode proberen werkt beter dan opgeven.",
        goed: false,
        effect: { leren: -5, zelfstandigheid: -3 },
      },
    ],
  },
  {
    id: "s14",
    icon: "🚲",
    titel: "Lekke band",
    vraag: "Je band is lek en je bent al laat. Wat doe je?",
    opties: [
      {
        label: "Een ouder bellen of de school laten weten dat je later komt.",
        feedback: "Netjes. Als je het meldt, is te laat komen geen probleem.",
        goed: true,
        effect: { verantwoordelijkheid: 7, zelfstandigheid: 3 },
      },
      {
        label: "Lekker thuisblijven.",
        feedback: "Zonder melding is dat ongeoorloofd verzuim.",
        goed: false,
        effect: { verantwoordelijkheid: -10 },
      },
      {
        label: "Lopen en niets melden.",
        feedback: "Je komt wel, maar je moet je wel melden bij de receptie.",
        goed: false,
        effect: { tijdmanagement: -4, organisatie: -2 },
      },
    ],
  },
  {
    id: "s15",
    icon: "👟",
    titel: "Gymspullen vergeten",
    vraag: "Je hebt vandaag gym, maar je gymtas staat nog thuis. Wat doe je?",
    opties: [
      {
        label: "Eerlijk melden en vragen wat ik wél kan doen.",
        feedback:
          "Goed. Vaak mag je helpen of een vervangende opdracht doen. Zet je gymtas vanavond alvast bij de deur.",
        goed: true,
        effect: { verantwoordelijkheid: 6, organisatie: 3 },
      },
      {
        label: "Zeggen dat ik ziek ben.",
        feedback: "Liegen komt meestal uit. En je mist de les toch.",
        goed: false,
        effect: { verantwoordelijkheid: -8 },
      },
      {
        label: "Op sokken meedoen en niks zeggen.",
        feedback: "Glad en gevaarlijk. Gewoon even melden is beter.",
        goed: false,
        effect: { organisatie: -4 },
      },
    ],
  },
  {
    id: "s16",
    icon: "😟",
    titel: "Iemand wordt gepest",
    vraag: "In de pauze zie je dat een klasgenoot steeds wordt uitgelachen. Wat doe je?",
    opties: [
      {
        label: "Het aan je coach vertellen.",
        feedback:
          "Heel goed. Dat is geen klikken, dat is helpen. Je coach kan er echt iets aan doen.",
        goed: true,
        effect: { verantwoordelijkheid: 9 },
      },
      {
        label: "Meelachen, anders ben ik straks de volgende.",
        feedback: "Begrijpelijk gevoel, maar zo wordt het erger voor die klasgenoot.",
        goed: false,
        effect: { verantwoordelijkheid: -9 },
      },
      {
        label: "Bij die klasgenoot gaan zitten.",
        feedback: "Mooi! Een beetje steun helpt al heel veel. Vertel het ook even aan je coach.",
        goed: true,
        effect: { verantwoordelijkheid: 7, zelfstandigheid: 3 },
      },
    ],
  },
  {
    id: "s17",
    icon: "🎮",
    titel: "Nieuwe game uit",
    vraag: "Vanavond komt een nieuwe game uit, maar morgen heb je een SO. Wat doe je?",
    opties: [
      {
        label: "Eerst leren, dan als beloning een uurtje spelen.",
        feedback: "Perfect! Eerst werk, dan plezier. Zo voelt gamen ook nog beter.",
        goed: true,
        effect: { planning: 8, verantwoordelijkheid: 4 },
      },
      {
        label: "De hele avond spelen, leren doe ik in de bus.",
        feedback: "Tien minuten in de bus is echt te weinig voor een SO.",
        goed: false,
        effect: { planning: -7, leren: -4 },
      },
      {
        label: "Gamen en tegelijk leren.",
        feedback: "Multitasken werkt niet: je onthoudt bijna niks.",
        goed: false,
        effect: { leren: -5 },
      },
    ],
  },
  {
    id: "s18",
    icon: "🧑‍🏫",
    titel: "Invaldocent",
    vraag: "Er staat een invaldocent voor de klas en de klas wordt onrustig. Wat doe je?",
    opties: [
      {
        label: "Gewoon aan de opdracht werken.",
        feedback: "Goed bezig! Zo heb je het werk af en blijf je uit de problemen.",
        goed: true,
        effect: { zelfstandigheid: 8 },
      },
      {
        label: "Meedoen met de chaos.",
        feedback: "De invaldocent geeft je naam door, en de opdracht moet alsnog af.",
        goed: false,
        effect: { verantwoordelijkheid: -7 },
      },
      {
        label: "Vragen of ik met koptelefoon mag werken.",
        feedback:
          "Hm, koptelefoon valt ook onder telefoonvrij. Liever gewoon geconcentreerd werken.",
        goed: false,
        effect: { zelfstandigheid: 1 },
      },
    ],
  },
];

/* ---------- Toets ---------- */

export const TEST_QUESTIONS: Question[] = [
  { vraag: "7 × 9 = ?", opties: ["63", "56", "72"], juist: 0 },
  { vraag: "Hoeveel is 30% van 60?", opties: ["18", "20", "24"], juist: 0 },
  { vraag: "Vertaal: 'timetable'", opties: ["rooster", "tafel", "tijdschrift"], juist: 0 },
  {
    vraag: "Vertaal: 'to remember'",
    opties: ["vergeten", "onthouden", "herinneren aan"],
    juist: 1,
  },
  {
    vraag: "Wat schrijf je in je agenda?",
    opties: ["Wanneer huiswerk af moet zijn", "Je lievelingsvak", "Je pauzes"],
    juist: 0,
  },
  {
    vraag: "Wat moest een ridder doen in ruil voor zijn stuk land (leen)?",
    opties: [
      "Handel drijven voor de koning",
      "Trouw zijn en meevechten",
      "Belasting betalen aan de stad",
    ],
    juist: 1,
  },
  {
    vraag: "Waardoor groeiden steden in de middeleeuwen?",
    opties: ["Handel en ambachten", "Oorlog", "Kerken"],
    juist: 0,
  },
  {
    vraag: "Op welke verdieping zit lokaal b123?",
    opties: ["Begane grond", "Eerste verdieping", "Tweede verdieping"],
    juist: 1,
  },
  {
    vraag: "Wat doe je als je de uitleg niet snapt?",
    opties: ["Vragen stellen", "Wachten", "Overschrijven"],
    juist: 0,
  },
  { vraag: "Los op: 4x + 6 = 30. x = ?", opties: ["6", "9", "4"], juist: 0 },
  { vraag: "Wat is 3/4 − 1/6?", opties: ["7/12", "2/10", "1/2"], juist: 0 },
  { vraag: "Past simple van 'to buy'?", opties: ["buyed", "bought", "brought"], juist: 1 },
  {
    vraag: "Welke is goed gespeld?",
    opties: ["Hij word morgen dertien.", "Hij wordt morgen dertien.", "Hij wort morgen dertien."],
    juist: 1,
  },
  {
    vraag: "In welke eeuw kreeg Grootebroek stadsrechten?",
    opties: ["13e eeuw", "14e eeuw", "15e eeuw"],
    juist: 1,
  },
  {
    vraag: "Waar check je roosterwijzigingen op het Martinuscollege?",
    opties: ["Op je telefoon in de les", "Op de roosterpalen in de hal", "Nergens, dat hoeft niet"],
    juist: 1,
  },
  {
    vraag: "Waar blijft je telefoon tijdens schooltijd?",
    opties: ["In je zak, op stil", "Uit, in je kluisje", "Op tafel, omgedraaid"],
    juist: 1,
  },
  {
    vraag: "Het brandalarm gaat af. Wat doe je?",
    opties: [
      "Snel je jas uit je kluisje halen",
      "Alles laten liggen en de vluchtroute volgen",
      "Met de lift naar beneden",
    ],
    juist: 1,
  },
  {
    vraag: "Wat heeft een plantencel wél en een dierlijke cel niet?",
    opties: ["Celkern", "Celwand", "Cytoplasma"],
    juist: 1,
  },
  {
    vraag: "Je kluis gaat niet open. Wie helpt je?",
    opties: ["De conciërge", "Niemand, gewoon harder trekken", "De directeur"],
    juist: 0,
  },
  {
    vraag: "Je hebt drie opdrachten deze week. Wat doe je eerst?",
    opties: ["De laatste dag alles doen", "Ze verdelen over de week", "Alleen de makkelijkste"],
    juist: 1,
  },
];

export const BADGES: Record<string, { naam: string; icon: string; uitleg: string }> = {
  optijd: { naam: "Altijd op tijd", icon: "⏰", uitleg: "5 lessen op tijd bereikt." },
  voorbereid: {
    naam: "Goed voorbereid",
    icon: "🎒",
    uitleg: "Nooit een benodigd schoolitem vergeten.",
  },
  planner: { naam: "Planner", icon: "📅", uitleg: "Alle huiswerkopdrachten op tijd gepland." },
  slim: { naam: "Slim geleerd", icon: "🧠", uitleg: "Goede voorbereiding voor de toets." },
  combo: { naam: "On fire", icon: "⚡", uitleg: "4 lessen achter elkaar op tijd." },
  wijs: { naam: "Wijze keuzes", icon: "🦉", uitleg: "8 goede keuzes bij onverwachte situaties." },
  doorzetter: { naam: "Doorzetter", icon: "🔥", uitleg: "Alle huiswerk van de week afgemaakt." },
  brandweer: {
    naam: "Brandweerheld",
    icon: "🚒",
    uitleg: "De school snel en veilig verlaten bij het brandalarm.",
  },
  kluiskraker: { naam: "Kluiskraker", icon: "🔓", uitleg: "Je kluiscode slim teruggevonden." },
  held: { naam: "Alles overleefd", icon: "🦸", uitleg: "Elk live event van de week meegemaakt." },
  arcade: {
    naam: "Speelhal-kampioen",
    icon: "🕹️",
    uitleg: "5 verschillende spellen gespeeld in de speelhal.",
  },
  perfect: { naam: "Foutloos", icon: "💯", uitleg: "Een huiswerk-minigame met 3 sterren gehaald." },
  snelheid: { naam: "Gangenraket", icon: "🚀", uitleg: "Een lokaal gevonden binnen 6 seconden." },
  vriendenclub: {
    naam: "Vriendenclub",
    icon: "👫",
    uitleg: "Met drie klasgenoten echt vrienden geworden.",
  },
  boekenwurm: {
    naam: "Boekenwurm",
    icon: "🐛",
    uitleg: "Snel en foutloos een leesboek gevonden in de mediatheek.",
  },
};

/** Toetsvragen van week 2. */
export const TEST_QUESTIONS_WEEK2: Question[] = [
  {
    vraag: "Wat is de verleden tijd van 'horen' (hij)?",
    opties: ["hoorte", "hoorde", "hoord"],
    juist: 1,
  },
  { vraag: "Vereenvoudig 8/12.", opties: ["3/4", "1/2", "2/3"], juist: 2 },
  {
    vraag: "Welke rivier was de grens van het Romeinse Rijk in Nederland?",
    opties: ["De Rijn", "De Maas", "De Schelde"],
    juist: 0,
  },
  {
    vraag: "Wat heeft een plantencel wél?",
    opties: ["Botten", "Een celwand", "Een hart"],
    juist: 1,
  },
  { vraag: "She ___ (to play) tennis.", opties: ["play", "playing", "plays"], juist: 2 },
  { vraag: "J'___ un frère.", opties: ["ai", "suis", "es"], juist: 0 },
  {
    vraag: "Op welke verdieping zit lokaal b230?",
    opties: ["Begane grond", "1e verdieping", "2e verdieping"],
    juist: 2,
  },
  {
    vraag: "Je 3e uur valt uit. Wat is het slimst?",
    opties: ["Zonder te vragen van school af", "Huiswerk maken in de mediatheek", "Naar huis gaan"],
    juist: 1,
  },
  {
    vraag: "Wat doe je met je kluiscode?",
    opties: [
      "Onthouden en aan niemand vertellen",
      "Op je kluisdeur schrijven",
      "Aan je klas vertellen",
    ],
    juist: 0,
  },
  { vraag: "1/2 + 1/4 = ?", opties: ["2/6", "3/4", "1/6"], juist: 1 },
  {
    vraag: "Wat is het lijdend voorwerp in: 'Sem leent een boek.'",
    opties: ["Sem", "leent", "een boek"],
    juist: 2,
  },
  {
    vraag: "Je telefoon trilt in de les. Wat doe je op het Martinus?",
    opties: ["Even snel kijken", "Laten zitten tot na schooltijd", "Opnemen"],
    juist: 1,
  },
];
