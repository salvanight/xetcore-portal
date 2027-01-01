import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  ShieldCheck,
  Activity,
  Leaf,
  ChevronDown,
  Radio,
  ExternalLink,
  Server,
  Blocks,
  RefreshCw,
  PlusCircle,
} from "lucide-react";
import Overview from "../views/Overview";
import Traceability from "../views/Traceability";
import RiskCompliance from "../views/RiskCompliance";
import CarbonFootprint from "../views/CarbonFootprint";
import agroData from "../data/agro_export_mock.json";
import energyData from "../data/energy_sector_mock.json";
import healthData from "../data/health_sector_mock.json";
import miningData from "../data/mining_sector_mock.json";
import { useI18n } from "../lib/i18n";
import { Link } from "../lib/router";

const cases = {
  agro: { label: "Agro-Export: Colombian Coffee", data: agroData },
  energy: { label: "Energy: Solar Panel Procurement", data: energyData },
  health: { label: "Health: Vaccine Supply", data: healthData },
  mining: { label: "Mining: Ethical Cobalt", data: miningData },
};

interface L3NodeHealth {
  id: string;
  label: string;
  region: string;
  role: string;
  status: "online" | "degraded" | "offline" | "pending" | "standby";
  latencyMs: number | null;
}

interface HealthResponse {
  status: string;
  relayerAddress: string;
  l3Cluster?: {
    onlineNodes: number;
    totalActiveNodes: number;
    failoverReady: boolean;
    nodes: L3NodeHealth[];
  };
  networks?: {
    polygon?: { latestBlock: number | string; chainId: number };
    arbitrum?: { latestBlock: number | string; chainId: number };
  };
  contracts?: Record<string, string>;
}

interface LiveInstance {
  id: string;
  templateId: string;
  guildId: string;
  incoterm: string;
  currency: string;
  txHash: string;
  blockNumber: number | null;
  gasUsed: number;
  createdAt: string;
}

interface TemplatesResponse {
  factoryAddress: string;
  totalDeployments: number;
  onChainInstanceCount?: number;
  templates: Array<{
    templateId: string;
    guildId: string;
    incoterm: string;
    currency: string;
    usageCount: number;
  }>;
  recentInstances?: LiveInstance[];
}

export function FincotermDashboardPage() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState("live");
  const [selectedCase, setSelectedCase] = useState<keyof typeof cases>("agro");
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [tplData, setTplData] = useState<TemplatesResponse | null>(null);
  const [loadingLive, setLoadingLive] = useState(true);

  const loadLiveTelemetry = async () => {
    setLoadingLive(true);
    try {
      const [hRes, tRes] = await Promise.all([
        fetch("/health").then((r) => (r.ok ? r.json() : null)),
        fetch("/api/templates").then((r) => (r.ok ? r.json() : null)),
      ]);
      if (hRes) setHealth(hRes);
      if (tRes) setTplData(tRes);
    } catch {
      // Keep previous state on transient network error
    } finally {
      setLoadingLive(false);
    }
  };

  useEffect(() => {
    loadLiveTelemetry();
  }, []);

  const currentData = cases[selectedCase].data;

  const tabs = [
    { id: "live", label: "Red Testnet & Contratos en Vivo", icon: Radio },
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

          <nav className="space-y-1">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
              {t.dashboard.views}
            </label>
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                  activeTab === id
                    ? "bg-secondary text-foreground font-semibold"
                    : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${id === "live" ? "text-emerald-500" : ""}`} />
                <span className="truncate">{label}</span>
              </button>
            ))}
          </nav>

          {activeTab !== "live" && (
            <div className="space-y-2 pt-3 border-t border-border">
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
          )}

          <div className="pt-3 border-t border-border">
            <Link
              to="/casos"
              className="w-full inline-flex items-center justify-center gap-2 h-9 px-3 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition-opacity"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Desplegar nuevo Fincoterm
            </Link>
          </div>
        </aside>

        <div className="flex-1 min-w-0 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border">
            <h2 className="text-2xl font-bold">{activeLabel}</h2>
            {activeTab === "live" ? (
              <button
                type="button"
                onClick={loadLiveTelemetry}
                disabled={loadingLive}
                className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-border bg-secondary hover:opacity-90 font-medium disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingLive ? "animate-spin" : ""}`} />
                Actualizar telemetría
              </button>
            ) : (
              <span className="text-xs px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground font-medium">
                Plantilla de Referencia · {cases[selectedCase].label}
              </span>
            )}
          </div>

          {activeTab === "live" && (
            <div className="space-y-6">
              {/* Aviso transparente de entorno activo */}
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-600 dark:text-amber-300 flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong>Entorno activo:</strong> Polygon Amoy Testnet (Chain ID 80002). Los nodos Multi-Cloud operan actualmente en modo <em>Watchdog / Health</em> mientras el Rollup L3 se encuentra en fase de despliegue.
                </span>
              </div>

              {/* KPIs de Red en Vivo */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="rounded-xl border border-border bg-card p-4 space-y-1">
                  <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <Server className="w-3.5 h-3.5 text-emerald-500" />
                    Nodos Watchdog Multi-Cloud
                  </p>
                  <p className="text-2xl font-bold">
                    {health?.l3Cluster
                      ? `${health.l3Cluster.onlineNodes}/${health.l3Cluster.totalActiveNodes} Online`
                      : "Cargando..."}
                  </p>
                  <p className="text-[11px] text-emerald-500 font-medium">
                    {health?.l3Cluster?.failoverReady ? "Watchdog Multi-Región Activo" : "Verificando nodos"}
                  </p>
                </div>

                <div className="rounded-xl border border-border bg-card p-4 space-y-1">
                  <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <Blocks className="w-3.5 h-3.5 text-emerald-500" />
                    Bloque Polygon Amoy
                  </p>
                  <p className="text-2xl font-bold font-mono">
                    {health?.networks?.polygon?.latestBlock
                      ? `#${Number(health.networks.polygon.latestBlock).toLocaleString()}`
                      : "—"}
                  </p>
                  <p className="text-[11px] text-muted-foreground">Chain ID 80002 · Testnet Settlement</p>
                </div>

                <div className="rounded-xl border border-border bg-card p-4 space-y-1">
                  <p className="text-xs text-muted-foreground">Catálogo de Plantillas</p>
                  <p className="text-2xl font-bold">{tplData?.templates?.length ?? 0}</p>
                  <p className="text-[11px] text-muted-foreground">
                    Plantillas base listas para clonar
                  </p>
                </div>

                <div className="rounded-xl border border-border bg-card p-4 space-y-1">
                  <p className="text-xs text-muted-foreground">Instancias On-Chain Reales</p>
                  <p className="text-2xl font-bold">{tplData?.onChainInstanceCount ?? 0}</p>
                  <p className="text-[11px] text-muted-foreground">Ancladas en WrapSPVAndOTCMirror</p>
                </div>
              </div>

              {/* Estado de los Nodos Multi-Cloud */}
              <div className="rounded-xl border border-border bg-card p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-semibold">Nodos Multi-Cloud (Watchdog / Health)</h3>
                    <p className="text-xs text-muted-foreground">
                      Telemetría en tiempo real de infraestructura Web2 preparada para el relayer y futuro Rollup L3
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {(health?.l3Cluster?.nodes || []).map((node) => (
                    <div
                      key={node.id}
                      className="rounded-lg border border-border bg-background/60 p-4 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{node.label}</p>
                        <p className="text-xs text-muted-foreground">
                          {node.region} · {node.role}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                            node.status === "online"
                              ? "bg-emerald-500/15 text-emerald-500"
                              : node.status === "standby"
                              ? "bg-secondary text-muted-foreground"
                              : "bg-amber-500/15 text-amber-500"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              node.status === "online"
                                ? "bg-emerald-500"
                                : node.status === "standby"
                                ? "bg-muted-foreground"
                                : "bg-amber-500"
                            }`}
                          />
                          {node.status.toUpperCase()}
                        </span>
                        {node.latencyMs !== null && (
                          <p className="text-[11px] text-muted-foreground mt-1 font-mono">
                            {node.latencyMs} ms
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Contratos Oficiales Desplegados */}
              {health?.contracts && (
                <div className="rounded-xl border border-border bg-card p-5 space-y-3">
                  <h3 className="text-base font-semibold">Contratos Oficiales en Polygon Amoy</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {Object.entries(health.contracts).map(([name, addr]) => (
                      <a
                        key={name}
                        href={`https://amoy.polygonscan.com/address/${addr}`}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg border border-border bg-background/60 px-3.5 py-2.5 flex items-center justify-between gap-2 hover:border-emerald-500/50 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold">{name}</p>
                          <p className="text-[11px] font-mono text-muted-foreground truncate">{addr}</p>
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Instancias Recientes On-Chain */}
              <div className="rounded-xl border border-border bg-card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold">Últimos Fincoterms Anclados On-Chain</h3>
                  <Link to="/casos" className="text-xs font-medium text-emerald-500 hover:underline">
                    Crear nueva instancia →
                  </Link>
                </div>
                {tplData?.recentInstances && tplData.recentInstances.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-border text-left text-muted-foreground">
                          <th className="py-2 pr-3">Gremio</th>
                          <th className="py-2 pr-3">Incoterm</th>
                          <th className="py-2 pr-3">Divisa</th>
                          <th className="py-2 pr-3">Bloque</th>
                          <th className="py-2 pr-3">Transacción</th>
                          <th className="py-2">Fecha</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {tplData.recentInstances.map((inst) => (
                          <tr key={inst.id}>
                            <td className="py-2.5 pr-3 font-medium">{inst.guildId}</td>
                            <td className="py-2.5 pr-3">{inst.incoterm}</td>
                            <td className="py-2.5 pr-3">{inst.currency}</td>
                            <td className="py-2.5 pr-3 font-mono">
                              {inst.blockNumber ? `#${inst.blockNumber}` : "—"}
                            </td>
                            <td className="py-2.5 pr-3 font-mono">
                              {inst.txHash?.startsWith("0x") ? (
                                <a
                                  href={`https://amoy.polygonscan.com/tx/${inst.txHash}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-emerald-500 hover:underline"
                                >
                                  {inst.txHash.slice(0, 10)}...{inst.txHash.slice(-6)}
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              ) : (
                                "—"
                              )}
                            </td>
                            <td className="py-2.5 text-muted-foreground">
                              {new Date(inst.createdAt).toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground py-3">
                    Aún no hay instancias registradas. Puedes desplegar la primera desde{" "}
                    <Link to="/casos" className="text-emerald-500 underline">
                      Casos de Uso
                    </Link>
                    .
                  </p>
                )}
              </div>
            </div>
          )}

          {activeTab === "overview" && <Overview data={currentData as any} />}
          {activeTab === "traceability" && <Traceability data={currentData as any} />}
          {activeTab === "risk" && <RiskCompliance data={currentData as any} />}
          {activeTab === "carbon" && <CarbonFootprint data={currentData as any} />}
        </div>
      </div>
    </div>
  );
}
