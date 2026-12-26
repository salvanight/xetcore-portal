import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpDown,
  TrendingUp,
  TrendingDown,
  Wallet,
  RefreshCw,
  CheckCircle2,
  ExternalLink,
  Search,
} from "lucide-react";
import { Link } from "../lib/router";
import { useAuth } from "../lib/auth";
import { api, type PortfolioResponse, type TokenItem } from "../lib/api";

type TabId = "mercado" | "portafolio" | "transacciones";
type SortField = "marketCap" | "price" | "change24h" | "volume24h";

export function TokensPage() {
  const { user, connectWallet } = useAuth();
  const [tab, setTab] = useState<TabId>("mercado");
  const [tokens, setTokens] = useState<TokenItem[]>([]);
  const [updatedAt, setUpdatedAt] = useState<string>("");
  const [sortBy, setSortBy] = useState<SortField>("marketCap");
  const [sortDesc, setSortDesc] = useState(true);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [portfolio, setPortfolio] = useState<PortfolioResponse | null>(null);
  const [portfolioLoading, setPortfolioLoading] = useState(false);

  const loadTokens = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getTokens();
      setTokens(data.tokens);
      setUpdatedAt(data.updatedAt);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudieron cargar los tokens");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTokens();
  }, []);

  useEffect(() => {
    if (!user?.walletAddress) {
      setPortfolio(null);
      return;
    }
    setPortfolioLoading(true);
    api
      .getPortfolio(user.walletAddress)
      .then((res) => setPortfolio(res))
      .catch(() => setPortfolio(null))
      .finally(() => setPortfolioLoading(false));
  }, [user?.walletAddress]);

  const sortedTokens = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...tokens]
      .filter(
        (t) =>
          !q ||
          t.name.toLowerCase().includes(q) ||
          t.symbol.toLowerCase().includes(q) ||
          t.network.toLowerCase().includes(q)
      )
      .sort((a, b) => (sortDesc ? b[sortBy] - a[sortBy] : a[sortBy] - b[sortBy]));
  }, [tokens, search, sortBy, sortDesc]);

  const cycleSort = () => {
    const order: SortField[] = ["marketCap", "price", "change24h", "volume24h"];
    const idx = order.indexOf(sortBy);
    setSortBy(order[(idx + 1) % order.length]);
  };

  const sortLabel: Record<SortField, string> = {
    marketCap: "Cap. de mercado",
    price: "Precio",
    change24h: "Cambio 24h",
    volume24h: "Volumen 24h",
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">Tokens</h1>
          <p className="text-muted-foreground">
            Mercado en tiempo real, portafolio conectado a tu wallet y trazabilidad de meta-transacciones Dual-L3.
          </p>
        </div>
        <button
          type="button"
          onClick={loadTokens}
          className="inline-flex items-center gap-2 h-9 px-3 rounded-lg border border-border bg-card hover:bg-secondary text-sm font-medium self-start"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Actualizar
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-border">
        {[
          { id: "mercado" as TabId, label: "Mercado" },
          { id: "portafolio" as TabId, label: "Mi Portafolio" },
          { id: "transacciones" as TabId, label: "Transacciones" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              tab === t.id
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* MERCADO */}
      {tab === "mercado" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">Mercado de Tokens</h2>
              <p className="text-xs text-muted-foreground">
                Precios y estadísticas en tiempo real {updatedAt ? `· Actualizado ${new Date(updatedAt).toLocaleTimeString()}` : ""}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar token o red..."
                  className="w-full h-9 pl-9 pr-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <button
                type="button"
                onClick={cycleSort}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-border bg-card hover:bg-secondary text-sm font-medium whitespace-nowrap"
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
                Ordenar: {sortLabel[sortBy]}
              </button>
              <button
                type="button"
                onClick={() => setSortDesc((v) => !v)}
                className="h-9 px-2.5 rounded-lg border border-border bg-card hover:bg-secondary text-xs font-medium"
                title="Invertir orden"
              >
                {sortDesc ? "↓" : "↑"}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
              Error al consultar `/api/tokens`: {error}
            </div>
          )}

          <div className="rounded-xl border border-border bg-card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground uppercase">
                  <th className="py-3 px-4">Token</th>
                  <th className="py-3 px-4">Red</th>
                  <th className="py-3 px-4 text-right">Precio</th>
                  <th className="py-3 px-4 text-right">24h</th>
                  <th className="py-3 px-4 text-right">Volumen 24h</th>
                  <th className="py-3 px-4 text-right">Cap. Mercado</th>
                  <th className="py-3 px-4 text-center">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {sortedTokens.map((token) => (
                  <tr key={token.id} className="hover:bg-secondary/40 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold">{token.symbol}</div>
                      <div className="text-xs text-muted-foreground">{token.name}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-muted-foreground">
                      <div>{token.network}</div>
                      <div className="font-mono text-[11px] opacity-75">
                        {token.contractAddress.slice(0, 8)}...{token.contractAddress.slice(-4)}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-medium">
                      ${token.price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono">
                      <span
                        className={`inline-flex items-center gap-1 ${
                          token.change24h >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {token.change24h >= 0 ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                        {token.change24h >= 0 ? "+" : ""}
                        {token.change24h.toFixed(2)}%
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-muted-foreground">
                      ${(token.volume24h / 1_000_000).toFixed(2)}M
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-muted-foreground">
                      ${(token.marketCap / 1_000_000).toFixed(1)}M
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-secondary text-secondary-foreground">
                        <CheckCircle2 className={`w-3 h-3 ${token.onChainSynced ? "text-emerald-500" : "text-amber-500"}`} />
                        {token.onChainSynced ? "On-chain" : "Relayer"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MI PORTAFOLIO */}
      {tab === "portafolio" && (
        <div>
          {!user ? (
            <div className="rounded-xl border border-border bg-card p-10 text-center space-y-4 max-w-lg mx-auto">
              <Wallet className="w-10 h-10 mx-auto text-muted-foreground" />
              <h2 className="text-xl font-semibold">Conecta tu wallet</h2>
              <p className="text-sm text-muted-foreground">
                Inicia sesión para ver tu portafolio de tokens y gestionar tus activos digitales en Arbitrum Orbit y Polygon.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => connectWallet()}
                  className="h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90"
                >
                  Conectar Wallet ahora
                </button>
                <Link
                  to="/login?redirect=/tokens"
                  className="inline-flex items-center h-10 px-5 rounded-lg border border-border hover:bg-secondary text-sm font-medium"
                >
                  Iniciar sesión
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="rounded-xl border border-border bg-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">Balance total estimado</p>
                  <p className="text-3xl font-bold mt-1">
                    ${portfolio ? portfolio.totalUsd.toLocaleString("en-US", { minimumFractionDigits: 2 }) : "0.00"} USD
                  </p>
                  <p className="text-xs font-mono text-muted-foreground mt-1">{user.walletAddress}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary text-xs font-medium self-start">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  {portfolio?.liveOnChain ? "Balances leídos on-chain" : "Modo Relayer / Dev Wallet"}
                </span>
              </div>

              {portfolioLoading ? (
                <div className="h-32 rounded-xl border border-border bg-card animate-pulse" />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {portfolio?.holdings.map((h) => (
                    <div key={h.symbol} className="rounded-xl border border-border bg-card p-5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-lg">{h.symbol}</span>
                        <span className="text-xs text-muted-foreground">{h.network}</span>
                      </div>
                      <p className="text-2xl font-mono font-semibold">{h.balance.toLocaleString("en-US")}</p>
                      <p className="text-xs text-muted-foreground">
                        ≈ ${h.valueUsd.toLocaleString("en-US", { minimumFractionDigits: 2 })} USD
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TRANSACCIONES */}
      {tab === "transacciones" && (
        <div>
          {!user ? (
            <div className="rounded-xl border border-border bg-card p-10 text-center space-y-4 max-w-lg mx-auto">
              <h2 className="text-xl font-semibold">Historial de Transacciones</h2>
              <p className="text-sm text-muted-foreground">
                Inicia sesión o conecta tu wallet para ver tus meta-transacciones, escrows Fincoterm y votos DAO.
              </p>
              <Link
                to="/login?redirect=/tokens"
                className="inline-flex items-center h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90"
              >
                Iniciar sesión
              </Link>
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-card overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted-foreground uppercase">
                    <th className="py-3 px-4">Hash</th>
                    <th className="py-3 px-4">Tipo</th>
                    <th className="py-3 px-4">Gremio / Red</th>
                    <th className="py-3 px-4 text-right">Monto</th>
                    <th className="py-3 px-4 text-right">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {(portfolio?.transactions || []).map((tx) => (
                    <tr key={tx.hash} className="hover:bg-secondary/40">
                      <td className="py-3.5 px-4 font-mono text-xs flex items-center gap-1.5">
                        <span>
                          {tx.hash.slice(0, 10)}...{tx.hash.slice(-6)}
                        </span>
                        <ExternalLink className="w-3 h-3 opacity-60" />
                      </td>
                      <td className="py-3.5 px-4 font-medium">{tx.type}</td>
                      <td className="py-3.5 px-4 text-xs text-muted-foreground">
                        {tx.guild} · <span className="uppercase">{tx.network}</span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono">{tx.amount}</td>
                      <td className="py-3.5 px-4 text-right">
                        <span className="px-2 py-0.5 rounded-full text-xs bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-medium">
                          {tx.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
