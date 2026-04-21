import { useEffect, useRef, useState } from "react";

interface Props {
  value: string;
  onSave: (name: string) => void;
  onClear: () => void;
}

export default function NameField({ value, onSave, onClear }: Props) {
  const [editing, setEditing] = useState(value === "");
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
    }
  }, [editing]);

  const commit = () => {
    const trimmed = draft.trim();
    if (trimmed === "") return;
    onSave(trimmed);
    setEditing(false);
  };

  if (!editing) {
    return (
      <div className="w-full flex items-center gap-2 bg-bg-surface/60 border border-bg-border rounded-2xl px-4 py-3 shadow-soft">
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold tracking-tight text-text-muted">Ditt namn</div>
          <div className="text-lg font-semibold truncate">{value}</div>
        </div>
        <button
          type="button"
          onClick={() => {
            setDraft(value);
            setEditing(true);
          }}
          aria-label="Ändra namn"
          className="shrink-0 w-9 h-9 flex items-center justify-center rounded-full bg-bg-elev hover:bg-bg-border text-text-muted hover:text-text transition-colors"
        >
          {/* pencil icon */}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
          </svg>
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        commit();
      }}
      className="w-full"
    >
      <label className="block text-sm font-semibold tracking-tight text-text-muted mb-2">
        Ditt namn
      </label>
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Skriv ditt namn..."
          autoCapitalize="words"
          autoComplete="given-name"
          className="flex-1 min-w-0 bg-bg-surface border border-bg-border focus:border-accent rounded-2xl px-4 py-3 text-lg outline-none placeholder:text-text-faint"
        />
        <button
          type="submit"
          disabled={draft.trim() === ""}
          className="shrink-0 px-5 py-3 rounded-2xl bg-accent text-bg-base font-semibold hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Spara
        </button>
        {value !== "" && (
          <button
            type="button"
            onClick={() => {
              setDraft(value);
              setEditing(false);
            }}
            className="shrink-0 px-3 py-3 rounded-2xl bg-bg-elev text-text-muted hover:text-text hover:bg-bg-border transition-colors"
          >
            Avbryt
          </button>
        )}
      </div>
      {value !== "" && (
        <button
          type="button"
          onClick={() => {
            onClear();
            setDraft("");
          }}
          className="mt-2 text-xs text-text-faint hover:text-text-muted underline"
        >
          Rensa namn
        </button>
      )}
    </form>
  );
}
