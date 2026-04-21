import { useState } from "react";
import type { DrinkType } from "../api";

interface Props {
  drink: DrinkType;
  disabled?: boolean;
  onPick: (d: DrinkType) => Promise<void> | void;
}

export default function DrinkButton({ drink, disabled, onPick }: Props) {
  const [pulsing, setPulsing] = useState(false);
  const [busy, setBusy] = useState(false);

  const handle = async () => {
    if (disabled || busy) return;
    setBusy(true);
    setPulsing(true);
    try {
      await onPick(drink);
    } finally {
      setBusy(false);
      setTimeout(() => setPulsing(false), 250);
    }
  };

  return (
    <button
      type="button"
      onClick={handle}
      disabled={disabled || busy}
      className={`w-full min-h-[76px] px-4 py-3 rounded-2xl border border-bg-border bg-bg-surface hover:bg-bg-elev active:bg-bg-elev disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-left shadow-soft flex items-center justify-between gap-3 ${
        pulsing ? "animate-pulse-once" : ""
      }`}
    >
      <span className="text-lg font-semibold leading-tight">{drink.name}</span>
      <span className="shrink-0 text-accent font-semibold tabular-nums">
        {formatPrice(drink.price)}
      </span>
    </button>
  );
}

function formatPrice(p: number): string {
  // Swedish kr, no decimals if whole, else 2 decimals
  if (Number.isInteger(p)) return `${p} kr`;
  return `${p.toFixed(2).replace(".", ",")} kr`;
}
