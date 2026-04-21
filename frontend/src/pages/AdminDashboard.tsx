import { useState } from "react";
import DrinkTypesPanel from "./DrinkTypesPanel";
import ReportPanel from "./ReportPanel";
import logoUrl from "../assets/logo.jpg";

type Tab = "drinks" | "report";

export default function AdminDashboard({ onLogout }: { onLogout: () => void }) {
  const [tab, setTab] = useState<Tab>("drinks");

  return (
    <div className="min-h-full flex flex-col">
      <header className="border-b border-bg-border bg-bg-surface/40">
        <div className="max-w-5xl mx-auto px-5 py-4 flex items-center gap-3">
          <div className="shrink-0 w-10 h-10 rounded-full bg-white p-1 shadow-soft ring-1 ring-choir-green/40">
            <img
              src={logoUrl}
              alt="Södermanland-Nerikes Nations Kör"
              className="w-full h-full object-contain rounded-full"
            />
          </div>
          <h1 className="text-xl font-bold">Strecklista · Admin</h1>
          <nav className="ml-6 flex items-center gap-1">
            <TabButton active={tab === "drinks"} onClick={() => setTab("drinks")}>
              Drycker
            </TabButton>
            <TabButton active={tab === "report"} onClick={() => setTab("report")}>
              Rapport
            </TabButton>
          </nav>
          <div className="ml-auto">
            <button
              onClick={onLogout}
              className="text-sm text-text-muted hover:text-text px-3 py-1.5 rounded-lg hover:bg-bg-elev transition-colors"
            >
              Logga ut
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto w-full px-5 py-6 flex-1">
        {tab === "drinks" ? <DrinkTypesPanel /> : <ReportPanel />}
      </main>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
        active
          ? "bg-bg-elev text-text"
          : "text-text-muted hover:text-text hover:bg-bg-elev/60"
      }`}
    >
      {children}
    </button>
  );
}
