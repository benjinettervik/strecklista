import { useEffect, useState } from "react";
import {
  adminCreateType,
  adminDeleteType,
  adminListTypes,
  adminUpdateType,
  type DrinkType,
} from "../api";

export default function DrinkTypesPanel() {
  const [items, setItems] = useState<DrinkType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // New row state
  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState<string>("");
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    adminListTypes()
      .then(setItems)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const onAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const price = parseFloat(newPrice.replace(",", "."));
    if (isNaN(price) || price < 0) {
      setError("Ogiltigt pris");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await adminCreateType({ name: newName.trim(), price });
      setNewName("");
      setNewPrice("");
      load();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="bg-bg-surface border border-bg-border rounded-2xl p-5">
        <h2 className="text-base font-semibold mb-3">Lägg till dryck</h2>
        <form onSubmit={onAdd} className="grid grid-cols-1 md:grid-cols-[1fr_160px_auto] gap-3">
          <input
            type="text"
            placeholder="Namn"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="bg-bg-base border border-bg-border focus:border-accent rounded-xl px-4 py-2.5 outline-none"
          />
          <input
            type="text"
            inputMode="decimal"
            placeholder="Pris (kr)"
            value={newPrice}
            onChange={(e) => setNewPrice(e.target.value)}
            className="bg-bg-base border border-bg-border focus:border-accent rounded-xl px-4 py-2.5 outline-none tabular-nums"
          />
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-accent text-bg-base font-semibold hover:bg-accent-hover disabled:opacity-40 transition-colors"
          >
            Lägg till
          </button>
        </form>
        {error && <div className="mt-3 text-sm text-bad">{error}</div>}
      </section>

      <section className="bg-bg-surface border border-bg-border rounded-2xl overflow-hidden">
        <header className="px-5 py-3 border-b border-bg-border flex items-center">
          <h2 className="text-base font-semibold">Drycker</h2>
          <span className="ml-auto text-xs text-text-muted">
            {items.length} totalt
          </span>
        </header>
        {loading ? (
          <div className="p-6 text-center text-text-muted">Laddar...</div>
        ) : items.length === 0 ? (
          <div className="p-6 text-center text-text-muted">Inga drycker än.</div>
        ) : (
          <ul className="divide-y divide-bg-border">
            {items.map((t) => (
              <DrinkRow key={t.id} item={t} onChanged={load} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function DrinkRow({ item, onChanged }: { item: DrinkType; onChanged: () => void }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(item.name);
  const [price, setPrice] = useState<string>(String(item.price));
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const save = async () => {
    const p = parseFloat(price.replace(",", "."));
    if (!name.trim() || isNaN(p) || p < 0) {
      setErr("Ogiltiga värden");
      return;
    }
    setBusy(true);
    setErr(null);
    try {
      await adminUpdateType(item.id, {
        name: name.trim(),
        price: p,
      });
      setEditing(false);
      onChanged();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await adminDeleteType(item.id);
      onChanged();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (editing) {
    return (
      <li className="px-5 py-3 grid grid-cols-1 md:grid-cols-[1fr_140px_auto] gap-2 items-center">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="bg-bg-base border border-bg-border focus:border-accent rounded-lg px-3 py-2 outline-none"
        />
        <input
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          inputMode="decimal"
          className="bg-bg-base border border-bg-border focus:border-accent rounded-lg px-3 py-2 outline-none tabular-nums"
        />
        <div className="flex gap-2 justify-end">
          <button
            onClick={save}
            disabled={busy}
            className="px-3 py-2 rounded-lg bg-accent text-bg-base font-medium hover:bg-accent-hover disabled:opacity-40"
          >
            Spara
          </button>
          <button
            onClick={() => {
              setEditing(false);
              setName(item.name);
              setPrice(String(item.price));
              setErr(null);
            }}
            className="px-3 py-2 rounded-lg bg-bg-elev text-text-muted hover:text-text"
          >
            Avbryt
          </button>
        </div>
        {err && <div className="md:col-span-3 text-sm text-bad">{err}</div>}
      </li>
    );
  }

  return (
    <li className="px-5 py-3 grid grid-cols-1 md:grid-cols-[1fr_140px_auto] gap-2 items-center">
      <div className="font-medium truncate">{item.name}</div>
      <div className="tabular-nums text-text-muted">{formatPrice(item.price)}</div>
      <div className="flex gap-2 justify-end">
        <button
          onClick={() => setEditing(true)}
          className="px-3 py-1.5 rounded-lg bg-bg-elev hover:bg-bg-border text-sm"
        >
          Ändra
        </button>
        <button
          onClick={remove}
          disabled={busy}
          className="px-3 py-1.5 rounded-lg bg-bg-elev hover:bg-bad/20 text-sm text-bad"
        >
          Ta bort
        </button>
      </div>
      {err && <div className="md:col-span-3 text-sm text-bad">{err}</div>}
    </li>
  );
}

function formatPrice(p: number): string {
  if (Number.isInteger(p)) return `${p} kr`;
  return `${p.toFixed(2).replace(".", ",")} kr`;
}
