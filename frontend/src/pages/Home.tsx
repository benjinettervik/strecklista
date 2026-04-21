import { useEffect, useState } from "react";
import { fetchDrinkTypes, registerDrink, type DrinkType } from "../api";
import { readName, writeName, clearName } from "../cookies";
import NameField from "../components/NameField";
import DrinkButton from "../components/DrinkButton";
import Toast from "../components/Toast";
import TallyPanel from "../components/TallyPanel";
import ConfirmSheet from "../components/ConfirmSheet";
import logoUrl from "../assets/logo.jpg";

export default function Home() {
  const [name, setName] = useState<string>(() => readName());
  const [drinks, setDrinks] = useState<DrinkType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; variant: "success" | "error" } | null>(null);
  const [tallyRefresh, setTallyRefresh] = useState(0);
  const [pendingDrink, setPendingDrink] = useState<DrinkType | null>(null);

  useEffect(() => {
    fetchDrinkTypes()
      .then((d) => setDrinks(d))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const handlePick = (d: DrinkType) => {
    if (!name) {
      setToast({ msg: "Skriv ditt namn först", variant: "error" });
      return;
    }
    setPendingDrink(d);
  };

  const handleConfirm = async () => {
    if (!pendingDrink) return;
    const d = pendingDrink;
    setPendingDrink(null);
    try {
      await registerDrink(name, d.id);
      setToast({ msg: `La till ${d.name}`, variant: "success" });
      setTallyRefresh((n) => n + 1);
    } catch (e) {
      setToast({ msg: (e as Error).message, variant: "error" });
    }
  };

  return (
    <div className="min-h-full flex flex-col">
      <header className="pt-8 pb-4">
        <div className="flex-1 px-5 pb-5 max-w-xl w-full mx-auto flex items-center gap-3">
          <div className="shrink-0 w-12 h-12 rounded-full bg-white p-1 shadow-soft ring-1 ring-choir-green/40">
            <img
              src={logoUrl}
              alt="Snerikekören"
              className="w-full h-full object-contain rounded-full"
            />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">SNerikekörens strecklista</h1>
        </div>
      </header>

      <main className="flex-1 px-5 pb-24 space-y-6 max-w-xl w-full mx-auto">
        <NameField
          value={name}
          onSave={(n) => {
            writeName(n);
            setName(n);
          }}
          onClear={() => {
            clearName();
            setName("");
          }}
        />

        <TallyPanel person={name} refreshKey={tallyRefresh} />

        {loading && (
          <div className="text-center text-text-muted py-10">Laddar drycker...</div>
        )}

        {error && (
          <div className="border border-bad/50 bg-bad/10 text-bad rounded-xl px-4 py-3 text-sm">
            Kunde inte hämta drycker: {error}
          </div>
        )}

        {!loading && !error && (
          <section>
            <h2 className="text-base font-semibold tracking-tight text-text mb-3 px-1 flex items-center gap-2">
              <span className="inline-block w-1 h-4 bg-choir-red rounded-sm" aria-hidden="true" />
              Drycker
            </h2>
            {drinks.length === 0 ? (
              <div className="text-center text-text-muted py-10">
                Inga drycker tillgängliga just nu.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {drinks.map((d) => (
                  <DrinkButton
                    key={d.id}
                    drink={d}
                    disabled={!name}
                    onPick={handlePick}
                  />
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="text-center text-xs text-text-faint py-4">
        <span>&nbsp;</span>
      </footer>

      {pendingDrink && (
        <ConfirmSheet
          drink={pendingDrink}
          onConfirm={handleConfirm}
          onCancel={() => setPendingDrink(null)}
        />
      )}

      {toast && (
        <Toast
          message={toast.msg}
          variant={toast.variant}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
