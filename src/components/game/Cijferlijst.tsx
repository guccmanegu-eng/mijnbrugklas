import { SUBJECTS, type SubjectId } from "@/lib/game/data";
import { type CijferRegel, gemiddelden } from "@/lib/game/cijfers";
import { fmtCijfer } from "@/lib/game/lessen";
import { cn } from "@/lib/utils";

/** Cijferlijst in Magister-stijl. */
export function Cijferlijst({ regels, max }: { regels: CijferRegel[]; max?: number }) {
  const lijst = max ? regels.slice(0, max) : regels;
  if (lijst.length === 0)
    return (
      <p className="py-3 text-sm text-muted-foreground">
        Nog geen cijfers. Doe je lesopdrachten en je huiswerk, dan komen ze hier te staan.
      </p>
    );
  return (
    <ul className="divide-y divide-border">
      {lijst.map((r) => (
        <li key={r.key} className="flex items-center gap-3 py-2">
          <span className="w-16 shrink-0 text-xs text-muted-foreground">{r.datum}</span>
          <span className="w-12 shrink-0 font-mono text-xs font-bold text-brand">{r.afk}</span>
          <span
            className={cn(
              "flex h-9 w-12 shrink-0 items-center justify-center rounded-lg text-sm font-extrabold tabular-nums",
              r.voldoende ? "bg-secondary" : "bg-rose/15 text-rose",
            )}
          >
            {r.waarde}
          </span>
          <span className="w-10 shrink-0 text-xs text-muted-foreground">
            x{r.weging.toFixed(1)}
          </span>
          <span className="min-w-0 flex-1 truncate text-sm" title={r.omschrijving}>
            {r.omschrijving}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Gemiddelde per vak als chips. */
export function Gemiddelden({ regels }: { regels: CijferRegel[] }) {
  const gem = gemiddelden(regels);
  if (gem.length === 0) return null;
  const volgorde = Object.keys(SUBJECTS) as SubjectId[];
  gem.sort((a, b) => volgorde.indexOf(a.vak) - volgorde.indexOf(b.vak));
  return (
    <div className="flex flex-wrap gap-2">
      {gem.map((g) => (
        <span
          key={g.vak}
          className={cn(
            "rounded-full px-3 py-1 text-xs font-bold",
            g.gemiddelde >= 5.5 ? "bg-mint/15 text-mint" : "bg-rose/15 text-rose",
          )}
        >
          {SUBJECTS[g.vak].icon} {SUBJECTS[g.vak].afk} {fmtCijfer(g.gemiddelde)}
        </span>
      ))}
    </div>
  );
}
