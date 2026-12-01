import { describe, expect, it } from "vitest";
import {
  LESUREN,
  MEDIATHEEK,
  PAUZE_NA,
  ROOM_LIST,
  SCHEDULE,
  START_LOKAAL,
  SUBJECTS,
} from "@/lib/game/data";
import { cijferLijst } from "@/lib/game/cijfers";
import { EVENT_BY_ID, planEvents } from "@/lib/game/events";
import {
  LO_ZONDER_GYMTAS_MAX,
  MEDIATHEEK_LES_PLEK,
  cijferVan,
  fmtCijfer,
  lesOpdracht,
  letterVan,
} from "@/lib/game/lessen";
import { initialState, reducer, type GameState } from "@/lib/game/state";

const nieuweWeek = (): GameState =>
  reducer(initialState, { type: "SETUP", naam: "Sam", classType: "Havo/vwo" });

/** Loop naar de les die nu op het rooster staat (zonder wijziging of events). */
const naarLes = (st: GameState): GameState => {
  const les = SCHEDULE[st.currentDag]![st.lessonIndex]!;
  return reducer(
    { ...st, wijziging: null, eventPlan: [] },
    { type: "GA_NAAR_LOKAAL", keuze: SUBJECTS[les.subject].lokaal, minutenOnderweg: 2 },
  );
};

describe("Martinus-rooster", () => {
  it("gebruikt de bel-tijden van het Martinuscollege", () => {
    expect(LESUREN).toEqual([
      "08:20",
      "09:05",
      "10:10",
      "10:55",
      "11:40",
      "12:55",
      "13:40",
      "14:25",
    ]);
    for (const dag of SCHEDULE) dag.forEach((l, i) => expect(l.tijd).toBe(LESUREN[i]));
  });

  it("heeft alleen lokalen die op de plattegrond staan", () => {
    expect(new Set(ROOM_LIST).size).toBe(ROOM_LIST.length);
    for (const v of Object.values(SUBJECTS)) expect(ROOM_LIST).toContain(v.lokaal);
    expect(ROOM_LIST).toContain(MEDIATHEEK);
    expect(ROOM_LIST).toContain(START_LOKAAL);
  });

  it("plant pauze-events in de echte pauzes", () => {
    for (let s = 1; s < 50; s++) {
      let seed = s;
      const rnd = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (const p of planEvents(
        SCHEDULE.map((d) => d.length),
        rnd,
      )) {
        if (EVENT_BY_ID[p.id]?.moment === "pauze") expect(PAUZE_NA).toContain(p.lesIndex - 1);
      }
    }
  });
});

describe("lesopdrachten", () => {
  it("elke les heeft een opdracht van het goede vak", () => {
    SCHEDULE.forEach((lessen, dag) =>
      lessen.forEach((les, i) => {
        const o = lesOpdracht(dag, i);
        expect(o).not.toBeNull();
        expect(o!.vak).toBe(les.subject);
      }),
    );
  });

  it("de mediatheekles is een les Nederlands op dinsdag", () => {
    const { dag, lesIndex } = MEDIATHEEK_LES_PLEK;
    expect(SCHEDULE[dag]![lesIndex]!.subject).toBe("nederlands");
    expect(lesOpdracht(dag, lesIndex)!.soort).toBe("mediatheek");
  });

  it("aankomen opent de les; afronden geeft precies één cijfer", () => {
    let st = reducer(nieuweWeek(), { type: "START_DAG" });
    st = naarLes(st);
    expect(st.openLes).toEqual({ dag: 0, lesIndex: 0 });
    const xp = st.xp;
    st = reducer(st, { type: "LES_KLAAR", score: 0.7 });
    st = reducer(st, { type: "LES_KLAAR", score: 1 }); // dubbelklik telt niet
    expect(st.openLes).toBeNull();
    expect(st.lesResultaten).toHaveLength(1);
    expect(st.lesResultaten[0]).toMatchObject({
      dag: 0,
      lesIndex: 0,
      vak: "nederlands",
      score: 0.7,
    });
    expect(st.xp).toBeGreaterThan(xp);
    const lijst = cijferLijst(st);
    expect(lijst[0]).toMatchObject({ afk: "netl", waarde: "7,3", weging: 1, voldoende: true });
  });

  it("zonder gymtas haal je bij LO hooguit een voldoende", () => {
    let st = reducer(nieuweWeek(), { type: "START_DAG" });
    st = { ...st, currentDag: 3, lessonIndex: 6, backpack: [], phase: "les" };
    expect(SCHEDULE[3]![6]!.subject).toBe("lo");
    st = naarLes(st);
    st = reducer(st, { type: "LES_KLAAR", score: 1 });
    expect(st.lesResultaten.at(-1)!.score).toBe(LO_ZONDER_GYMTAS_MAX);
    expect(cijferLijst(st)[0]!.waarde).toBe("v");
  });

  it("geeft de Boekenwurm-badge voor een goede mediatheekles", () => {
    let st = reducer(nieuweWeek(), { type: "START_DAG" });
    st = { ...st, currentDag: 1, lessonIndex: MEDIATHEEK_LES_PLEK.lesIndex, phase: "les" };
    st = naarLes(st);
    st = reducer(st, { type: "LES_KLAAR", score: 0.85 });
    expect(st.badges).toContain("boekenwurm");
  });
});

describe("cijfers", () => {
  it("rekent score om naar een cijfer en een letter", () => {
    expect(cijferVan(1)).toBe(10);
    expect(cijferVan(0)).toBe(1);
    expect(fmtCijfer(cijferVan(0.5))).toBe("5,5");
    expect(letterVan(0.9)).toBe("g");
    expect(letterVan(0.6)).toBe("v");
    expect(letterVan(0.2)).toBe("o");
  });
});
