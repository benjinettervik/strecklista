import { useCallback, useEffect, useState } from "react";
import { fetchTally, type TallyLine } from "../api";
import TallyMarks from "./TallyMarks";

interface Props {
  /** Currently selected person. If empty, panel is hidden. */
  person: string;
  /** Bump this number to force a refetch (e.g. after registering a drink). */
  refreshKey: number;
}

function todayStr(): string {
  return toDateStr(new Date());
}
function yesterdayStr(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return toDateStr(d);
}
function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function TallyPanel({ person, refreshKey }: Props) {
  const [from, setFrom] = useState<string>(yesterdayStr());
  const [to, setTo] = useState<string>(todayStr());
  const [lines, setLines] = useState<TallyLine[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showRange, setShowRange] = useState(false);

  const load = useCallback(async () => {
    if (!person) return;
    setLoading(true);
    setError(null);
    try {
      const r = await fetchTally(person, from, to);
      setLines(r.lines);
    } catch (e) {
      setError((e as Error).message);
      setLines(null);
    } finally {
      setLoading(false);
    }
  }, [person, from, to]);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  if (!person) return null;

  const total = lines?.reduce((s, l) => s + l.count, 0) ?? 0;

  return (
    <section className="bg-bg-surface/60 border border-bg-border rounded-2xl px-5 py-4 shadow-soft">
      <header className="flex items-center gap-3 mb-3">
        <h2 className="text-base font-semibold tracking-tight text-text flex items-center gap-2">
          <span className="inline-block w-1 h-4 bg-choir-red rounded-sm" aria-hidden="true" />
          Din strecklista
        </h2>
        <span className="text-xs text-text-faint">
          {from === to ? from : `${from} — ${to}`}
        </span>
        <button
          type="button"
          onClick={() => setShowRange((v) => !v)}
          className="ml-auto text-xs text-text-faint hover:text-text-muted underline"
        >
          {showRange ? "Dölj" : "Ändra period"}
        </button>
      </header>

      {showRange && (
        <div className="flex flex-wrap gap-3 items-end mb-4 pb-4 border-b border-bg-border">
          <label className="flex flex-col gap-1">
            <span className="text-xs text-text-muted uppercase tracking-wide">Från</span>
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="bg-bg-base border border-bg-border focus:border-accent rounded-xl px-3 py-2 outline-none text-sm"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs text-text-muted uppercase tracking-wide">Till</span>
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="bg-bg-base border border-bg-border focus:border-accent rounded-xl px-3 py-2 outline-none text-sm"
            />
          </label>
          <button
            type="button"
            onClick={() => {
              setFrom(yesterdayStr());
              setTo(todayStr());
            }}
            className="px-3 py-2 rounded-xl bg-bg-elev hover:bg-bg-border text-xs text-text-muted"
          >
            Återställ
          </button>
        </div>
      )}

      {loading && !lines && (
        <div className="text-sm text-text-faint">Laddar...</div>
      )}

      {error && (
        <div className="text-sm text-bad">Kunde inte hämta strecklistan: {error}</div>
      )}

      {lines && lines.length === 0 && (
        <div className="text-sm text-text-faint italic">
          Inga drycker under denna period.
        </div>
      )}

      {lines && lines.length > 0 && (
        <ul className="space-y-1.5">
          {lines.map((l) => (
            <li
              key={l.name}
              className="flex items-start gap-3 py-1"
            >
              <span className="text-sm text-text shrink-0 truncate max-w-[40%] pt-0.5">
                {l.name}
              </span>
              <span className="flex-1 min-w-0">
                <TallyMarks count={l.count} />
              </span>
            </li>
          ))}
          {total > 0 && (
            <li className="pt-2 mt-2 border-t border-bg-border flex items-center gap-3 text-xs text-text-faint">
              <span>Totalt</span>
              <span className="ml-auto tabular-nums">{total} st</span>
            </li>
          )}
        </ul>
      )}
    </section>
  );
}
