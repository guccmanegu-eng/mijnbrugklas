import { HOMEWORK, SKILL_META, SUBJECTS, type SkillId } from "./data";
import { cijferLijst, gemiddelden } from "./cijfers";
import { KLASGENOOT_IDS, KLASGENOTEN, START_VRIENDSCHAP } from "./klas";
import { fmtCijfer } from "./lessen";
import type { GameState } from "./state";

/* ========================================================================
 * Bericht van je coach aan het einde van de week, zoals een coach dat in
 * Magister of per mail zou sturen. Gemaakt uit wat je deze week deed.
 * ===================================================================== */

export const COACH_NAAM = "Mevr. Brink";

const TIPS: Record<SkillId, string> = {
  planning: "Zet elke dag je huiswerk in je agenda, en plan grote taken in stukjes.",
  tijdmanagement: "Kijk in elke pauze al waar je volgende les is, dan hoef je nooit te rennen.",
  organisatie: "Pak 's avonds je tas in met je rooster ernaast. Gymtas en agenda niet vergeten!",
  leren: "Leer liever elke dag een beetje dan alles op de laatste avond.",
  zelfstandigheid: "Probeer eerst zelf een oplossing te bedenken, en vraag daarna pas hulp.",
  verantwoordelijkheid: "Doe wat je afspreekt, ook als niemand kijkt. Daar word je sterk van.",
};

export function coachBericht(state: GameState): string[] {
  const naam = state.playerName || "jij";
  const zinnen: string[] = [];
  const lessen = state.lessenOpTijd + state.lessenTeLaat;
  const pct = lessen ? Math.round((state.lessenOpTijd / lessen) * 100) : 0;

  zinnen.push(
    `Beste ${naam}, wat een week! ${state.week > 1 ? "Ook je tweede week zit erop." : "Je eerste week op het Martinus zit erop."} Hier is mijn terugblik.`,
  );

  // op tijd en spullen
  if (lessen > 0) {
    const tijd =
      pct >= 90
        ? `Je was bij ${pct}% van je lessen op tijd. Knap, want het gebouw is nog nieuw voor je.`
        : pct >= 70
          ? `Je was bij ${pct}% van je lessen op tijd. Dat gaat de goede kant op.`
          : `Je was bij ${pct}% van je lessen op tijd. Daar wil ik volgende week samen met je naar kijken.`;
    const spullen =
      state.vergetenItems === 0
        ? " Je had steeds alles bij je."
        : ` Je was ${state.vergetenItems}× iets vergeten. Een lijstje bij je tas helpt!`;
    zinnen.push(tijd + spullen);
  }

  // cijfers
  const gem = gemiddelden(cijferLijst(state));
  if (gem.length > 0) {
    const sorted = [...gem].sort((a, b) => b.gemiddelde - a.gemiddelde);
    const beste = sorted[0]!;
    const zwakste = sorted[sorted.length - 1]!;
    let c = `Je cijfers: bij ${SUBJECTS[beste.vak].naam} sta je een ${fmtCijfer(beste.gemiddelde)}, daar mag je trots op zijn.`;
    if (zwakste.vak !== beste.vak && zwakste.gemiddelde < 6)
      c += ` ${SUBJECTS[zwakste.vak].naam} (${fmtCijfer(zwakste.gemiddelde)}) vraagt nog wat aandacht. Vraag je docent gerust om extra uitleg.`;
    zinnen.push(c);
  }

  // huiswerk
  const af = state.homework.filter((h) => h.completedDag !== null).length;
  const totaal = state.homework.length;
  if (totaal > 0) {
    const gemist = state.homework.filter((h) => {
      const d = HOMEWORK.find((x) => x.id === h.id);
      return d && (h.completedDag === null || h.completedDag > d.deadlineDag);
    }).length;
    zinnen.push(
      af === totaal && gemist === 0
        ? `Al je huiswerk (${totaal} taken) was op tijd af. Super!`
        : `Je hebt ${af} van de ${totaal} huiswerktaken gemaakt${gemist ? `, en ${gemist} keer was het niet op tijd` : ""}. Plannen in je agenda helpt echt.`,
    );
  }

  // klas
  const vrienden = KLASGENOOT_IDS.map((id) => ({
    id,
    v: state.vriendschap[id] ?? START_VRIENDSCHAP,
  })).sort((a, b) => b.v - a.v);
  const top = vrienden[0]!;
  const laag = vrienden[vrienden.length - 1]!;
  if (top.v >= 65) {
    let k = `Ik zie dat je het goed kunt vinden met ${KLASGENOTEN[top.id].naam}. Fijn dat je je plekje in de klas vindt.`;
    if (laag.v < 40)
      k += ` Met ${KLASGENOTEN[laag.id].naam} klikt het nog niet zo. Misschien kun je eens samen iets doen?`;
    zinnen.push(k);
  } else {
    zinnen.push(
      "Je klas leert elkaar nog kennen. Doe gerust mee met het pauzetoernooi of ga eens bij iemand anders zitten in de aula.",
    );
  }

  // tip
  const keys = Object.keys(SKILL_META) as SkillId[];
  const zwak = keys.reduce((a, b) => (state.skills[a] <= state.skills[b] ? a : b));
  zinnen.push(
    `Mijn tip voor volgende week (${SKILL_META[zwak].naam.toLowerCase()}): ${TIPS[zwak]}`,
  );
  zinnen.push(`Als er iets is, weet je me te vinden in b154. Groetjes, ${COACH_NAAM} (je coach)`);
  return zinnen;
}
