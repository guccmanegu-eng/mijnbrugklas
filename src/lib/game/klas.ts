import { SITUATIONS, type Situation } from "./data";

/* ========================================================================
 * Je klasgenoten in 1B: vaste personages die steeds terugkomen.
 * Wat je kiest, bepaalt of ze je vrienden worden.
 * ===================================================================== */

export type KlasgenootId = "daan" | "sem" | "fleur" | "noor" | "mo";

export const KLASGENOTEN: Record<KlasgenootId, { naam: string; emoji: string; kort: string }> = {
  daan: { naam: "Daan", emoji: "🧢", kort: "grappig, maar altijd te laat" },
  sem: { naam: "Sem", emoji: "😎", kort: "wil overal de makkelijke weg" },
  fleur: { naam: "Fleur", emoji: "🙈", kort: "verlegen en verdwaalt snel" },
  noor: { naam: "Noor", emoji: "📚", kort: "slim en behulpzaam" },
  mo: { naam: "Mo", emoji: "⚽", kort: "sportief en kent iedereen" },
};
export const KLASGENOOT_IDS = Object.keys(KLASGENOTEN) as KlasgenootId[];

export const START_VRIENDSCHAP = 50;

export type KlasSituatie = Situation & {
  klasgenoot: KlasgenootId;
  opties: (Situation["opties"][number] & { vriendschap: number })[];
};

export const KLAS_SITUATIES: KlasSituatie[] = [
  {
    id: "k-fleur-kwijt",
    klasgenoot: "fleur",
    icon: "🗺️",
    titel: "Fleur is de weg kwijt",
    vraag:
      "Fleur staat te twijfelen in de gang: 'Weet jij waar b230 is?' Je eigen les begint over 3 minuten.",
    opties: [
      {
        label: "Even meelopen: 'Het is de 2e verdieping, kom maar.'",
        feedback:
          "Fleur is je echt dankbaar. Je bent net op tijd, maar je hebt een vriendin gemaakt.",
        goed: true,
        effect: { verantwoordelijkheid: 4, tijdmanagement: -1 },
        vriendschap: 15,
      },
      {
        label: "Kort uitleggen: 'Het eerste cijfer is de verdieping, dus de 2e!'",
        feedback: "Slim: nu kan ze het de volgende keer zelf. En jij bent ook op tijd.",
        goed: true,
        effect: { zelfstandigheid: 3 },
        vriendschap: 8,
      },
      {
        label: "'Sorry, geen tijd!' en doorlopen.",
        feedback: "Je bent op tijd, maar Fleur kwam tien minuten te laat. Dat onthoudt ze.",
        goed: false,
        effect: { verantwoordelijkheid: -3 },
        vriendschap: -10,
      },
    ],
  },
  {
    id: "k-sem-overschrijven",
    klasgenoot: "sem",
    icon: "📄",
    titel: "Mag ik even overschrijven?",
    vraag: "Sem komt naar je toe: 'Mag ik even je huiswerk overschrijven? Ik had echt geen tijd.'",
    opties: [
      {
        label: "'Nee, maar ik kan het je in de pauze uitleggen.'",
        feedback: "Sem moppert even, maar na de uitleg snapt hij het. Zo help je hem écht.",
        goed: true,
        effect: { verantwoordelijkheid: 4, leren: 2 },
        vriendschap: 5,
      },
      {
        label: "'Oké, hier.'",
        feedback:
          "Sem is blij, maar als de docent het ziet hebben jullie allebei een probleem. En hij leert er niks van.",
        goed: false,
        effect: { verantwoordelijkheid: -6 },
        vriendschap: 10,
      },
      {
        label: "'Zoek het zelf maar uit.'",
        feedback: "Eerlijk, maar wel erg bot. Je kunt nee zeggen en toch aardig blijven.",
        goed: false,
        effect: {},
        vriendschap: -10,
      },
    ],
  },
  {
    id: "k-daan-telaat",
    klasgenoot: "daan",
    icon: "⏰",
    titel: "Daan is weer te laat",
    vraag:
      "Daan komt hijgend binnen, alweer te laat. In de pauze vraagt hij: 'Hoe krijg jij het voor elkaar om altijd op tijd te zijn?'",
    opties: [
      {
        label: "'Ik pak elke avond mijn tas in en kijk 's ochtends meteen op mijn rooster.'",
        feedback: "Daan gaat het proberen. Een goede tip delen is een cadeautje.",
        goed: true,
        effect: { planning: 3 },
        vriendschap: 10,
      },
      {
        label: "'Haha, geluk denk ik.'",
        feedback: "Hij lacht mee, maar heeft er niks aan.",
        goed: false,
        effect: {},
        vriendschap: 3,
      },
      {
        label: "'Misschien moet je gewoon niet zo sloom zijn.'",
        feedback: "Au. Daan loopt weg. Grappig bedoeld komt niet altijd grappig aan.",
        goed: false,
        effect: {},
        vriendschap: -15,
      },
    ],
  },
  {
    id: "k-daan-telefoon",
    klasgenoot: "daan",
    icon: "📵",
    titel: "Je telefoon trilt in de les",
    vraag:
      "Midden in de les trilt je telefoon in je tas. Daan zit naar je te grijnzen: hij heeft je net een filmpje gestuurd. Het Martinus is telefoonvrij…",
    opties: [
      {
        label: "Laten zitten. Na school kijk ik wel.",
        feedback: "Precies goed. Telefoonvrij betekent: tijdens schooltijd blijft hij weg.",
        goed: true,
        effect: { verantwoordelijkheid: 4 },
        vriendschap: 0,
      },
      {
        label: "Stiekem onder tafel kijken.",
        feedback:
          "Betrapt! Je moet je telefoon inleveren bij de teamleider en mag hem pas na het laatste uur ophalen. Daan vindt het wel grappig.",
        goed: false,
        effect: { verantwoordelijkheid: -6, tijdmanagement: -2 },
        vriendschap: 5,
      },
      {
        label: "Na de les tegen Daan zeggen dat hij dat niet meer moet doen.",
        feedback: "Duidelijk en eerlijk. Daan snapt het, al vindt hij je een beetje streng.",
        goed: true,
        effect: { zelfstandigheid: 3 },
        vriendschap: -3,
      },
    ],
  },
  {
    id: "k-noor-uitleg",
    klasgenoot: "noor",
    icon: "🧮",
    titel: "Noor wil helpen",
    vraag:
      "Je snapt de uitleg van wiskunde niet. Noor ziet het en fluistert: 'Zal ik het even uitleggen?'",
    opties: [
      {
        label: "'Graag, dankjewel!'",
        feedback: "Na twee minuten snap je het. Hulp vragen (en aannemen) is slim.",
        goed: true,
        effect: { leren: 4 },
        vriendschap: 10,
      },
      {
        label: "'Nee hoor, ik red me wel.' (al red je je niet)",
        feedback: "Jammer: je blijft ermee zitten. Hulp aannemen is geen zwakte.",
        goed: false,
        effect: { leren: -2 },
        vriendschap: -3,
      },
      {
        label: "'Kun je het niet gewoon voor me maken?'",
        feedback: "Noor kijkt je raar aan. Zij wil helpen, niet jouw werk doen.",
        goed: false,
        effect: { leren: -3 },
        vriendschap: -8,
      },
    ],
  },
  {
    id: "k-mo-toernooi",
    klasgenoot: "mo",
    icon: "⚽",
    titel: "Doe je mee?",
    vraag:
      "Mo stelt een team samen voor het pauzetoernooi: 'We missen er nog één. Doe je mee?' Je kent nog bijna niemand.",
    opties: [
      {
        label: "'Ja, leuk!'",
        feedback: "Je leert in één pauze vijf nieuwe mensen kennen. Zo snel gaat dat!",
        goed: true,
        effect: { zelfstandigheid: 3 },
        vriendschap: 15,
      },
      {
        label: "'Ik kom wel kijken en aanmoedigen.'",
        feedback: "Ook prima: Mo vindt het leuk dat je er bent.",
        goed: true,
        effect: {},
        vriendschap: 6,
      },
      {
        label: "'Nee, ik blijf liever in de aula.'",
        feedback: "Mag natuurlijk, maar zo leer je je klas minder snel kennen.",
        goed: false,
        effect: {},
        vriendschap: -5,
      },
    ],
  },
  {
    id: "k-fleur-alleen",
    klasgenoot: "fleur",
    icon: "🪑",
    titel: "Alleen in de aula",
    vraag: "In de grote pauze zit Fleur in haar eentje aan een tafel in de aula.",
    opties: [
      {
        label: "Bij haar gaan zitten en vragen hoe haar week gaat.",
        feedback: "Ze vertelt dat ze het spannend vond. Nu heeft ze iemand om mee te praten.",
        goed: true,
        effect: { verantwoordelijkheid: 2, zelfstandigheid: 2 },
        vriendschap: 15,
      },
      {
        label: "Vragen of ze bij jouw groepje komt zitten.",
        feedback: "Fleur glimlacht en schuift aan. Super aardig van je.",
        goed: true,
        effect: { verantwoordelijkheid: 2 },
        vriendschap: 12,
      },
      {
        label: "Niks doen, ze vindt het vast prima.",
        feedback: "Misschien wel, misschien niet. Even vragen kost niks.",
        goed: false,
        effect: {},
        vriendschap: -5,
      },
    ],
  },
  {
    id: "k-sem-groep",
    klasgenoot: "sem",
    icon: "👥",
    titel: "Groepsopdracht met Sem",
    vraag: "Bij geschiedenis maak je een groepsopdracht met Sem. Hij zit alleen maar te kletsen.",
    opties: [
      {
        label: "Taken verdelen: 'Jij zoekt de plaatjes, ik schrijf de tekst.'",
        feedback: "Met een duidelijke taak gaat Sem ineens aan de slag. Goed geregeld!",
        goed: true,
        effect: { planning: 4, organisatie: 2 },
        vriendschap: 5,
      },
      {
        label: "Dan doe ik het wel allemaal zelf.",
        feedback: "Het wordt af, maar jij bent twee keer zo lang bezig. En Sem leert niks.",
        goed: false,
        effect: { tijdmanagement: -3 },
        vriendschap: 3,
      },
      {
        label: "Meteen bij de docent klagen, zonder het eerst met Sem te bespreken.",
        feedback: "Sem voelt zich verraden. Probeer het eerst samen op te lossen.",
        goed: false,
        effect: {},
        vriendschap: -12,
      },
    ],
  },
  {
    id: "k-noor-gymtas",
    klasgenoot: "noor",
    icon: "👕",
    titel: "Noor baalt",
    vraag:
      "Noor is haar gymtas vergeten en baalt enorm. Jij hebt toevallig een extra shirt bij je.",
    opties: [
      {
        label: "Je extra shirt uitlenen.",
        feedback: "Noor kan gewoon meedoen. Dit vergeet ze niet!",
        goed: true,
        effect: { verantwoordelijkheid: 2 },
        vriendschap: 15,
      },
      {
        label: "'Meld het maar even bij de docent.'",
        feedback: "Klopt, al had je haar ook kunnen helpen.",
        goed: true,
        effect: {},
        vriendschap: 2,
      },
      {
        label: "Lachen: 'Dat overkomt mij nooit!'",
        feedback: "Niet zo aardig. Iedereen vergeet weleens iets.",
        goed: false,
        effect: {},
        vriendschap: -10,
      },
    ],
  },
  {
    id: "k-daan-kluis",
    klasgenoot: "daan",
    icon: "🔐",
    titel: "Daan en de kluiscode",
    vraag:
      "Daan is zijn kluiscode vergeten. Hij vraagt of hij die van jou mag weten, 'voor de zekerheid'.",
    opties: [
      {
        label: "'Kijk in je agenda, daar had je hem toch opgeschreven?'",
        feedback: "Daar stond hij! Daan is blij en jouw code blijft geheim.",
        goed: true,
        effect: { zelfstandigheid: 2 },
        vriendschap: 8,
      },
      {
        label: "'Mijn code houd ik geheim. De conciërge kan je helpen.'",
        feedback: "Helemaal goed. Een kluiscode deel je met niemand.",
        goed: true,
        effect: { verantwoordelijkheid: 4 },
        vriendschap: -2,
      },
      {
        label: "'Prima, hier is mijn code.'",
        feedback: "Aardig bedoeld, maar een kluiscode deel je niet, ook niet met vrienden.",
        goed: false,
        effect: { verantwoordelijkheid: -5 },
        vriendschap: 5,
      },
    ],
  },
];

export const KLAS_SITUATIE_BY_ID = Object.fromEntries(KLAS_SITUATIES.map((s) => [s.id, s]));

/** Situatiewachtrij: om en om een klasgenoot-moment en een gewone situatie. */
export function maakSituatieWachtrij(
  gewoon: string[],
  klas: string[],
  shuffle: <T>(a: T[]) => T[],
): string[] {
  const g = shuffle(gewoon);
  const k = shuffle(klas);
  const uit: string[] = [];
  while (g.length || k.length) {
    if (k.length) uit.push(k.shift()!);
    if (g.length) uit.push(g.shift()!);
  }
  return uit;
}

export const vriendNiveau = (v: number) =>
  v >= 80 ? "beste maatjes" : v >= 65 ? "vrienden" : v >= 45 ? "klasgenoten" : "het klikt nog niet";

/** Zoek een situatie op, gewoon of met een klasgenoot. */
export type AnySituatie = Omit<Situation, "opties"> & {
  klasgenoot?: KlasgenootId;
  opties: (Situation["opties"][number] & { vriendschap?: number })[];
};

export function vindSituatie(id: string | null): AnySituatie | undefined {
  if (!id) return undefined;
  return SITUATIONS.find((s) => s.id === id) ?? KLAS_SITUATIE_BY_ID[id];
}
