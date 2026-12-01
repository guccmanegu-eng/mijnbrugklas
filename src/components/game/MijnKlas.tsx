import { KLASGENOOT_IDS, KLASGENOTEN, START_VRIENDSCHAP, vriendNiveau } from "@/lib/game/klas";
import { cn } from "@/lib/utils";

/** Overzicht van je klasgenoten en hoe goed je met ze omgaat. */
export function MijnKlas({ vriendschap }: { vriendschap: Record<string, number> }) {
  return (
    <ul className="space-y-2.5">
      {KLASGENOOT_IDS.map((id) => {
        const k = KLASGENOTEN[id];
        const v = vriendschap[id] ?? START_VRIENDSCHAP;
        return (
          <li key={id} className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-2xl">
              {k.emoji}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-sm font-bold">
                  {k.naam} <span className="font-normal text-muted-foreground">· {k.kort}</span>
                </p>
                <span className="shrink-0 text-xs font-semibold text-muted-foreground">
                  {vriendNiveau(v)}
                </span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-secondary">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-700",
                    v >= 65 ? "bg-mint" : v >= 45 ? "bg-brand" : "bg-rose",
                  )}
                  style={{ width: `${v}%` }}
                />
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
