import { useEffect, useState } from "react";
import { adminLogin, adminVerify, clearToken, getToken, setToken } from "../api";
import AdminDashboard from "./AdminDashboard";

export default function Admin() {
  const [authed, setAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    if (!getToken()) {
      setAuthed(false);
      return;
    }
    adminVerify()
      .then((ok) => {
        if (!ok) clearToken();
        setAuthed(ok);
      })
      .catch(() => {
        clearToken();
        setAuthed(false);
      });
  }, []);

  if (authed === null) {
    return (
      <div className="min-h-full flex items-center justify-center text-text-muted">
        Laddar...
      </div>
    );
  }

  if (!authed) {
    return <AdminLogin onSuccess={() => setAuthed(true)} />;
  }

  return (
    <AdminDashboard
      onLogout={() => {
        clearToken();
        setAuthed(false);
      }}
    />
  );
}

function AdminLogin({ onSuccess }: { onSuccess: () => void }) {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setLoading(true);
    setError(null);
    try {
      const { token } = await adminLogin(password);
      setToken(token);
      onSuccess();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-full flex items-center justify-center px-4">
      <form
        onSubmit={submit}
        className="w-full max-w-sm bg-bg-surface border border-bg-border rounded-2xl p-6 shadow-card"
      >
        <h1 className="text-xl font-bold mb-1">Admin</h1>
        <p className="text-sm text-text-muted mb-5">Ange lösenord för att fortsätta.</p>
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
    </div>
  );
}
