import { useState } from "react";
import { adminReport, type ReportPersonRow } from "../api";

function todayStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function ReportPanel() {
  const [from, setFrom] = useState<string>(todayStr());
  const [to, setTo] = useState<string>(todayStr());
  const [rows, setRows] = useState<ReportPersonRow[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const r = await adminReport(from, to);
      setRows(r);
    } catch (err) {
      setError((err as Error).message);
      setRows(null);
    } finally {
      setLoading(false);
    }
  };

  const grandTotal = rows?.reduce((s, r) => s + r.total_cost, 0) ?? 0;
  const totalDrinks =
    rows?.reduce((s, r) => s + r.drinks.reduce((a, d) => a + d.count, 0), 0) ?? 0;

  const exportCSV = () => {
    if (!rows || rows.length === 0) return;
    const header = ["Person", "Dryck", "Antal", "Styckpris", "Delsumma"];
    const lines: string[] = [header.join(",")];
    for (const r of rows) {
      for (const d of r.drinks) {
        lines.push(
          [
            csvEscape(r.person),
            csvEscape(d.name),
            String(d.count),
            formatNum(d.unit_price),
            formatNum(d.subtotal),
          ].join(",")
        );
      }
      lines.push(
        [csvEscape(r.person), "TOTALT", "", "", formatNum(r.total_cost)].join(",")
      );
    }
    lines.push(["", "GRAND TOTAL", "", "", formatNum(grandTotal)].join(","));
    const blob = new Blob(["\uFEFF" + lines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `strecklista_${from}_${to}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <section className="bg-bg-surface border border-bg-border rounded-2xl p-5">
        <h2 className="text-base font-semibold mb-3">Rapport</h2>
        <form onSubmit={run} className="flex flex-wrap gap-3 items-end">
          <Field label="Från">
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="bg-bg-base border border-bg-border focus:border-accent rounded-xl px-4 py-2.5 outline-none"
            />
          </Field>
          <Field label="Till">
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="bg-bg-base border border-bg-border focus:border-accent rounded-xl px-4 py-2.5 outline-none"
            />
          </Field>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-accent text-bg-base font-semibold hover:bg-accent-hover disabled:opacity-40"
          >
            {loading ? "Hämtar..." : "Visa"}
          </button>
          <button
            type="button"
            onClick={exportCSV}
            disabled={!rows || rows.length === 0}
            className="px-5 py-2.5 rounded-xl bg-bg-elev hover:bg-bg-border font-semibold disabled:opacity-40"
          >
            Exportera CSV
          </button>
        </form>
        {error && <div className="mt-3 text-sm text-bad">{error}</div>}
      </section>

      {rows && (
        <section className="bg-bg-surface border border-bg-border rounded-2xl overflow-hidden">
          <header className="px-5 py-3 border-b border-bg-border flex items-center">
            <h2 className="text-base font-semibold">
              Resultat
              <span className="ml-3 text-sm font-normal text-text-muted">
                {rows.length} personer · {totalDrinks} drycker · {formatPrice(grandTotal)}
              </span>
            </h2>
          </header>
          {rows.length === 0 ? (
            <div className="p-6 text-center text-text-muted">
              Inga registrerade drycker i perioden.
            </div>
          ) : (
            <ul className="divide-y divide-bg-border">
              {rows.map((r) => (
                <li key={r.person} className="px-5 py-4">
                  <div className="flex items-baseline gap-3 mb-2">
                    <h3 className="text-lg font-semibold">{r.person}</h3>
                    <span className="ml-auto font-semibold text-accent tabular-nums">
                      {formatPrice(r.total_cost)}
                    </span>
                  </div>
                  <table className="w-full text-sm">
                    <tbody>
                      {r.drinks.map((d, i) => (
                        <tr key={i} className="text-text-muted">
                          <td className="py-0.5">{d.name}</td>
                          <td className="py-0.5 w-16 text-right tabular-nums">
                            ×{d.count}
                          </td>
                          <td className="py-0.5 w-28 text-right tabular-nums">
                            {formatPrice(d.unit_price)}
                          </td>
                          <td className="py-0.5 w-28 text-right tabular-nums text-text">
                            {formatPrice(d.subtotal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </li>
              ))}
              <li className="px-5 py-4 flex items-center bg-bg-elev/40">
                <span className="font-semibold">Summa</span>
                <span className="ml-auto font-semibold text-accent tabular-nums">
                  {formatPrice(grandTotal)}
                </span>
              </li>
            </ul>
          )}
        </section>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs text-text-muted uppercase tracking-wide">{label}</span>
      {children}
    </label>
  );
}

function formatPrice(p: number): string {
  if (Number.isInteger(p)) return `${p} kr`;
  return `${p.toFixed(2).replace(".", ",")} kr`;
}

function formatNum(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
}

function csvEscape(s: string): string {
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}
