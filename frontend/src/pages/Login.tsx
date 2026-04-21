import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { viewerLogin, setViewToken } from "../api";
import logoUrl from "../assets/logo.jpg";

export default function Login() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setLoading(true);
    setError(null);
    try {
      const { token } = await viewerLogin(password);
      setViewToken(token);
      navigate("/", { replace: true });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-full flex flex-col">
      <header className="px-5 pt-8 pb-4">
        <div className="max-w-sm w-full mx-auto flex items-center gap-3">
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

      <main className="flex-1 flex items-start justify-center px-5">
        <form
          onSubmit={submit}
          className="w-full max-w-sm bg-bg-surface border border-bg-border rounded-2xl p-6 shadow-card"
        >
          <label className="block text-xs text-text-muted uppercase tracking-wide mb-2">
            Lösenord
          </label>
          <input
            type="password"
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-bg-base border border-bg-border focus:border-accent rounded-xl px-4 py-3 outline-none"
          />
          {error && (
            <div className="mt-3 text-sm text-bad">{error}</div>
          )}
          <button
            type="submit"
            disabled={loading || !password}
            className="mt-5 w-full px-4 py-3 rounded-xl bg-accent text-bg-base font-semibold hover:bg-accent-hover disabled:opacity-40 transition-colors"
          >
            {loading ? "Loggar in..." : "Logga in"}
          </button>
        </form>
      </main>
    </div>
  );
}
