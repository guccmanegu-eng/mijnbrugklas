import { DAY_NAMES, HOMEWORK, SUBJECTS, datumVan, type SubjectId } from "./data";
import { LETTER_VAKKEN, OMSCHRIJVING, cijferVan, fmtCijfer, letterVan } from "./lessen";
import type { GameState } from "./state";

/* ========================================================================
 * Cijferlijst zoals in Magister: datum, vak-afkorting, cijfer, weging en
 * omschrijving. Lesopdrachten tellen x1, huiswerk x2, de toets x5.
 * LO en het coachuur krijgen een letter: g (goed), v (voldoende), o (onvoldoende).
 * ===================================================================== */

export type CijferRegel = {
  key: string;
  dag: number;
  /** korte datum, bijv. "di 9 sep" */
  datum: string;
  afk: string;
  vak: SubjectId | null;
  /** zoals getoond: "7,4" of "v" */
  waarde: string;
  /** cijfer als getal (null bij een letter) */
  cijfer: number | null;
  /** score 0..1 waar het cijfer uit komt */
  score: number;
  week: number;
  weging: number;
  omschrijving: string;
  voldoende: boolean;
};

export const korteDatum = (dag: number, week = 1) => {
  const [d = "", m = ""] = datumVan(dag, week).split(" ");
  return `${(DAY_NAMES[dag] ?? "").slice(0, 2).toLowerCase()} ${d} ${m.slice(0, 3)}`;
};

function regel(
  key: string,
  week: number,
  dag: number,
  vak: SubjectId | null,
  afk: string,
  score: number,
  weging: number,
  omschrijving: string,
): CijferRegel {
  const letter = vak !== null && LETTER_VAKKEN.has(vak);
  const cijfer = cijferVan(score);
  const l = letterVan(score);
  return {
    key,
    dag,
    week,
    score,
    datum: korteDatum(dag, week),
    afk,
    vak,
    waarde: letter ? l : fmtCijfer(cijfer),
    cijfer: letter ? null : cijfer,
    weging,
    omschrijving,
    voldoende: letter ? l !== "o" : cijfer >= 5.5,
  };
}

/** Alle cijfers (ook van eerdere weken), nieuwste bovenaan. */
export function cijferLijst(state: GameState): CijferRegel[] {
  const uit: CijferRegel[] = [];
  const week = state.week ?? 1;
  (state.archief ?? []).forEach((a, i) => {
    uit.push(regel(`archief-${i}`, a.week, a.dag, a.vak, a.afk, a.score, a.weging, a.omschrijving));
  });
  state.lesResultaten.forEach((r, i) => {
    const vak = SUBJECTS[r.vak];
    uit.push(
      regel(
        `les-${r.dag}-${r.lesIndex}-${i}`,
        week,
        r.dag,
        r.vak,
        vak.afk,
        r.score,
        1,
        lesOmschrijving(r.opdracht),
      ),
    );
  });
  for (const hw of state.homework) {
    if (hw.completedDag === null || hw.totaal <= 0) continue;
    const def = HOMEWORK.find((h) => h.id === hw.id);
    if (!def) continue;
    uit.push(
      regel(
        `hw-${hw.id}`,
        week,
        hw.completedDag,
        def.subject,
        SUBJECTS[def.subject].afk,
        hw.correct / hw.totaal,
        2,
        `Huiswerk: ${def.titel}`,
      ),
    );
  }
  if (state.testScore && state.testScore.totaal > 0) {
    uit.push(
      regel(
        `toets-${week}`,
        week,
        DAY_NAMES.length - 1,
        null,
        "toets",
        state.testScore.correct / state.testScore.totaal,
        5,
        `Brugklastoets: alle vakken van week ${week}`,
      ),
    );
  }
  // nieuwste eerst; binnen een dag de laatst behaalde bovenaan
  return uit
    .map((r, i) => ({ r, i }))
    .sort((a, b) => b.r.week - a.r.week || b.r.dag - a.r.dag || b.i - a.i)
    .map((x) => x.r);
}

/** Gewogen gemiddelde per vak (alleen cijfers, geen letters). */
export function gemiddelden(regels: CijferRegel[]) {
  const per = new Map<SubjectId, { som: number; w: number }>();
  for (const r of regels) {
    if (r.vak === null || r.cijfer === null) continue;
    const g = per.get(r.vak) ?? { som: 0, w: 0 };
    g.som += r.cijfer * r.weging;
    g.w += r.weging;
    per.set(r.vak, g);
  }
  return [...per.entries()].map(([vak, g]) => ({
    vak,
    gemiddelde: Math.round((g.som / g.w) * 10) / 10,
  }));
}

const lesOmschrijving = (id: string) => OMSCHRIJVING[id] ?? "Lesopdracht";
