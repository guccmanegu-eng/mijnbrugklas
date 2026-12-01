import { describe, expect, it } from "vitest";
import { HOMEWORK, MEDIATHEEK, SCHEDULE, SUBJECTS } from "@/lib/game/data";
import { cijferLijst } from "@/lib/game/cijfers";
import { coachBericht } from "@/lib/game/coach";
import { KLAS_SITUATIES, KLASGENOOT_IDS, START_VRIENDSCHAP } from "@/lib/game/klas";
import { MEDIATHEEK_LES_PLEK, docentReactie, lesOpdracht } from "@/lib/game/lessen";
import { initialState, nieuweKluis, reducer, type GameState } from "@/lib/game/state";

const nieuweWeek = (): GameState =>
  reducer(initialState, { type: "SETUP", naam: "Sam", classType: "Havo/vwo" });

const naarLes = (st: GameState): GameState => {
  const les = SCHEDULE[st.currentDag]![st.lessonIndex]!;
  return reducer(
    { ...st, wijziging: null, eventPlan: [] },
    { type: "GA_NAAR_LOKAAL", keuze: SUBJECTS[les.subject].lokaal, minutenOnderweg: 2 },
  );
};

describe("klasgenoten", () => {
  it("de wachtrij wisselt klasgenoot-momenten en gewone situaties af", () => {
    const st = nieuweWeek();
    const klasIds = new Set(KLAS_SITUATIES.map((s) => s.id));
    expect(klasIds.has(st.situationQueue[0]!)).toBe(true);
    expect(klasIds.has(st.situationQueue[1]!)).toBe(false);
    for (const id of klasIds) expect(st.situationQueue).toContain(id);
  });

  it("een keuze verandert de vriendschap", () => {
    let st = nieuweWeek();
    st = { ...st, pendingSituation: "k-fleur-kwijt" };
    st = reducer(st, { type: "SITUATIE_ANTWOORD", id: "k-fleur-kwijt", optie: 0 });
    expect(st.vriendschap.fleur).toBe(START_VRIENDSCHAP + 15);
    expect(st.pendingSituation).toBeNull();
  });

  it("Vriendenclub-badge bij drie goede vrienden", () => {
    let st = nieuweWeek();
    st = reducer(
      { ...st, vriendschap: { fleur: 70, mo: 70, noor: 60 } },
      {
        type: "SITUATIE_ANTWOORD",
        id: "k-noor-gymtas",
        optie: 0,
      },
    );
    expect(st.badges).toContain("vriendenclub");
  });
});

describe("kluisje", () => {
  it("je krijgt een kluis met een code van 4 cijfers", () => {
    const st = nieuweWeek();
    expect(st.kluis?.code).toMatch(/^\d{4}$/);
    for (let i = 0; i < 200; i++) {
      const { code } = nieuweKluis();
      expect(code).toHaveLength(4);
      for (let j = 1; j < 4; j++) expect(code[j]).not.toBe(code[j - 1]);
    }
  });

  it("openmaken kan één keer per dag; de conciërge kost 5 minuten", () => {
    let st = reducer(nieuweWeek(), { type: "START_DAG" });
    const min = st.minuten;
    st = reducer(st, { type: "KLUIS_OPEN", fouten: 3, hulp: "concierge" });
    expect(st.kluisDag).toBe(0);
    expect(st.minuten).toBe(min + 5);
    const nogEens = reducer(st, { type: "KLUIS_OPEN", fouten: 0, hulp: "concierge" });
    expect(nogEens.minuten).toBe(st.minuten);
  });
});

describe("tussenuren", () => {
  const metUitval = (lesIndex: number, dag = 2): GameState => {
    const st = reducer(nieuweWeek(), { type: "START_DAG" });
    return { ...st, currentDag: dag, lessonIndex: lesIndex, uitval: { lesIndex }, eventPlan: [] };
  };

  it("werkt alleen als dit uur echt uitvalt", () => {
    const st = reducer(nieuweWeek(), { type: "START_DAG" });
    const zelfde = { ...st, uitval: null };
    expect(reducer(zelfde, { type: "TUSSENUUR", keuze: "aula" })).toBe(zelfde);
  });

  it("huiswerk in de mediatheek telt als leren", () => {
    let st = metUitval(2);
    st = reducer(st, { type: "TUSSENUUR", keuze: "mediatheek" });
    expect(st.lessonIndex).toBe(3);
    expect(st.currentLokaal).toBe(MEDIATHEEK);
    expect(st.geleerdOpDagen).toContain(2);
    expect(st.openLes).toBeNull();
  });

  it("chillen in de aula: een klasgenoot vindt je aardiger", () => {
    let st = metUitval(2);
    st = reducer(st, { type: "TUSSENUUR", keuze: "aula" });
    const hoger = KLASGENOOT_IDS.filter((k) => (st.vriendschap[k] ?? 50) > START_VRIENDSCHAP);
    expect(hoger).toHaveLength(1);
  });

  it("valt het laatste uur uit, dan is de schooldag voorbij", () => {
    const laatste = SCHEDULE[2]!.length - 1;
    let st = metUitval(laatste);
    st = reducer(st, { type: "TUSSENUUR", keuze: "aula" });
    expect(st.phase).toBe("avond");
  });
});

describe("docenten reageren", () => {
  it("op te laat komen en een vergeten boek", () => {
    let st = reducer(nieuweWeek(), { type: "START_DAG" });
    st = reducer(
      { ...st, wijziging: null, eventPlan: [], backpack: [] },
      { type: "GA_NAAR_LOKAAL", keuze: SUBJECTS.nederlands.lokaal, minutenOnderweg: 12 },
    );
    const zinnen = docentReactie(st, lesOpdracht(0, 0)!);
    expect(zinnen.some((z) => z.includes("te laat"))).toBe(true);
    expect(zinnen.some((z) => z.includes("nederlands boek"))).toBe(true);
  });
});

describe("week 2", () => {
  const eindeWeek1 = (): GameState => {
    let st = reducer(nieuweWeek(), { type: "START_DAG" });
    st = naarLes(st);
    st = reducer(st, { type: "LES_KLAAR", score: 0.8 });
    return { ...st, phase: "klaar", testScore: { correct: 9, totaal: 12 } };
  };

  it("bewaart de cijfers van week 1 en geeft nieuw huiswerk", () => {
    const voor = cijferLijst(eindeWeek1()).length;
    const st = reducer(eindeWeek1(), { type: "START_WEEK_2" });
    expect(st.week).toBe(2);
    expect(st.phase).toBe("ochtend");
    expect(st.lesResultaten).toHaveLength(0);
    expect(st.archief).toHaveLength(voor);
    expect(cijferLijst(st)).toHaveLength(voor);
    expect(st.kluisDag).toBe(-1);
    for (const h of st.homework) expect(HOMEWORK.find((d) => d.id === h.id)?.week).toBe(2);
    expect(st.homework.length).toBeGreaterThan(0);
  });

  it("kan maar één keer, en alleen na het rapport", () => {
    const st = reducer(nieuweWeek(), { type: "START_WEEK_2" });
    expect(st.week).toBe(1);
    const w2 = reducer(eindeWeek1(), { type: "START_WEEK_2" });
    const w3 = reducer({ ...w2, phase: "klaar" }, { type: "START_WEEK_2" });
    expect(w3.week).toBe(2);
  });

  it("in week 2 zijn de lesopdrachten anders en is er geen mediatheek", () => {
    expect(lesOpdracht(0, 0, 2)!.id).not.toBe(lesOpdracht(0, 0, 1)!.id);
    const { dag, lesIndex } = MEDIATHEEK_LES_PLEK;
    expect(lesOpdracht(dag, lesIndex, 2)!.soort).not.toBe("mediatheek");
  });

  it("de coach schrijft een persoonlijk bericht", () => {
    const zinnen = coachBericht(eindeWeek1());
    expect(zinnen[0]).toContain("Sam");
    expect(zinnen.length).toBeGreaterThan(3);
  });
});
