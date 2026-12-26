import { useState } from "react";
import { LayoutDashboard, ShieldCheck, Activity, Leaf, ChevronDown } from "lucide-react";
import Overview from "../views/Overview";
import Traceability from "../views/Traceability";
import RiskCompliance from "../views/RiskCompliance";
import CarbonFootprint from "../views/CarbonFootprint";
import agroData from "../data/agro_export_mock.json";
import energyData from "../data/energy_sector_mock.json";
import healthData from "../data/health_sector_mock.json";
import miningData from "../data/mining_sector_mock.json";
import { useI18n } from "../lib/i18n";

const cases = {
  agro: { label: "Agro-Export: Colombian Coffee", data: agroData },
  energy: { label: "Energy: Solar Panel Procurement", data: energyData },
  health: { label: "Health: Vaccine Supply", data: healthData },
  mining: { label: "Mining: Ethical Cobalt", data: miningData },
};

export function FincotermDashboardPage() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedCase, setSelectedCase] = useState<keyof typeof cases>("agro");

  const currentData = cases[selectedCase].data;

  const tabs = [
    { id: "overview", label: t.dashboard.overview, icon: LayoutDashboard },
    { id: "traceability", label: t.dashboard.traceability, icon: ShieldCheck },
    { id: "risk", label: t.dashboard.risk, icon: Activity },
    { id: "carbon", label: t.dashboard.carbon, icon: Leaf },
  ];

  const activeLabel = tabs.find((x) => x.id === activeTab)?.label || activeTab;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-6">
        <aside className="w-full lg:w-72 shrink-0 rounded-xl border border-border bg-card p-5 space-y-6 self-start">
          <div className="pb-4 border-b border-border flex items-center gap-3">
            <img
              src="/xetcore-logo.jpg"
              alt="XETCore"
              className="w-9 h-9 rounded-lg object-cover border border-emerald-500/40 shrink-0"
            />
            <div>
              <h1 className="text-base font-bold leading-tight">{t.dashboard.title}</h1>
              <p className="text-xs text-muted-foreground mt-0.5">{t.dashboard.subtitle}</p>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
              {t.dashboard.caseStudy}
            </label>
            <div className="relative">
              <select
                className="w-full appearance-none bg-background border border-input text-foreground rounded-lg px-3.5 py-2.5 text-sm font-medium focus:ring-2 focus:ring-ring focus:outline-none cursor-pointer"
                value={selectedCase}
                onChange={(e) => setSelectedCase(e.target.value as keyof typeof cases)}
              >
                {Object.entries(cases).map(([key, { label }]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            </div>
          </div>

          <nav className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
              {t.dashboard.views}
            </label>
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === id
                    ? "bg-secondary text-foreground font-semibold"
                    : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </aside>

        <div className="flex-1 min-w-0 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <h2 className="text-2xl font-bold">{activeLabel}</h2>
            <span className="text-xs px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground font-medium">
              {cases[selectedCase].label}
            </span>
          </div>

          {activeTab === "overview" && <Overview data={currentData as any} />}
          {activeTab === "traceability" && <Traceability data={currentData as any} />}
          {activeTab === "risk" && <RiskCompliance data={currentData as any} />}
          {activeTab === "carbon" && <CarbonFootprint data={currentData as any} />}
        </div>
      </div>
    </div>
  );
}
