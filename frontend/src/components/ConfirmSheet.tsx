import { useEffect } from "react";
import type { DrinkType } from "../api";

interface Props {
  drink: DrinkType;
  onConfirm: () => void;
  onCancel: () => void;
}

function formatPrice(p: number): string {
  if (Number.isInteger(p)) return `${p} kr`;
  return `${p.toFixed(2).replace(".", ",")} kr`;
}

export default function ConfirmSheet({ drink, onConfirm, onCancel }: Props) {
  // Close on back gesture / Escape key
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onCancel]);

  // Prevent scroll behind sheet
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onCancel}
        aria-hidden="true"
      />

      {/* Sheet */}
      <div className="relative animate-slide-up bg-bg-surface rounded-t-3xl shadow-card px-5 pt-3 pb-10 safe-area-pb">
        {/* Drag handle */}
        <div className="w-10 h-1 rounded-full bg-bg-border mx-auto mb-6" />

        <p className="text-text-muted text-sm mb-1">Bekräfta streck</p>
        <p className="text-text text-xl font-bold leading-snug mb-1">{drink.name}</p>
        <p className="text-accent text-lg font-semibold mb-8">{formatPrice(drink.price)}</p>

        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={onConfirm}
            className="w-full py-4 rounded-2xl bg-accent hover:bg-accent-hover active:bg-accent-hover text-white font-semibold text-base transition-colors"
          >
            Ja, lägg till
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="w-full py-4 rounded-2xl bg-bg-elev hover:bg-bg-border active:bg-bg-border text-text font-semibold text-base transition-colors"
          >
            Avbryt
          </button>
        </div>
      </div>
    </div>
  );
}
