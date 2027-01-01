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
  Radio,
} from "lucide-react";
import { Link } from "../lib/router";
import { useAuth } from "../lib/auth";
import { api, type PortfolioResponse, type TokenItem } from "../lib/api";
import { useI18n } from "../lib/i18n";

type TabId = "mercado" | "portafolio" | "transacciones";
type SortField = "marketCap" | "price" | "change24h" | "volume24h";

function MiniSparkline({ data, positive }: { data: number[]; positive: boolean }) {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const w = 72;
  const h = 22;
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / range) * (h - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="inline-block overflow-visible">
      <polyline
        fill="none"
        stroke={positive ? "#10b981" : "#f43f5e"}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={pts}
      />
    </svg>
  );
}

function formatPrice(price: number) {
  if (price >= 100) {
    return `$${price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  if (price >= 1) {
    return `$${price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`;
  }
  return `$${price.toLocaleString("en-US", { minimumFractionDigits: 4, maximumFractionDigits: 4 })}`;
}

function formatCompactUsd(value: number) {
  if (!value) return "—";
  if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(2)}B`;
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}K`;
  return `$${value.toFixed(2)}`;
}

export function TokensPage() {
  const { t } = useI18n();
  const { user, connectWallet } = useAuth();
  const [tab, setTab] = useState<TabId>("mercado");
  const [tokens, setTokens] = useState<TokenItem[]>([]);
  const [updatedAt, setUpdatedAt] = useState<string>("");
  const [feedProvider, setFeedProvider] = useState<string>("");
  const [liveFeed, setLiveFeed] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortField>("marketCap");
  const [sortDesc, setSortDesc] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("Todos");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [portfolio, setPortfolio] = useState<PortfolioResponse | null>(null);
  const [portfolioLoading, setPortfolioLoading] = useState(false);
  const [customWallet, setCustomWallet] = useState("");
  const [walletError, setWalletError] = useState<string | null>(null);

  const activeWallet = customWallet.trim() || user?.walletAddress || "";

  const loadPortfolio = async (addr: string) => {
    if (!addr) {
      setPortfolio(null);
      return;
    }
    setPortfolioLoading(true);
    setWalletError(null);
    try {
      const res = await api.getPortfolio(addr);
      setPortfolio(res);
    } catch (err: any) {
      setPortfolio(null);
      setWalletError(err?.message || "No se pudo consultar el balance on-chain.");
    } finally {
      setPortfolioLoading(false);
    }
  };

  const loadTokens = async (force = false) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getTokens(force);
      setTokens(data.tokens);
      setUpdatedAt(data.updatedAt);
      setFeedProvider(data.feedProvider || "Live API");
      setLiveFeed(Boolean(data.liveFeed));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTokens(false);
    const interval = setInterval(() => loadTokens(false), 60_000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!activeWallet) {
      setPortfolio(null);
      return;
    }
    loadPortfolio(activeWallet);
  }, [activeWallet]);

  const sortedTokens = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...tokens]
      .filter((tk) => {
        const matchCat = categoryFilter === "Todos" || tk.category === categoryFilter;
        const matchSearch =
          !q ||
          tk.name.toLowerCase().includes(q) ||
          tk.symbol.toLowerCase().includes(q) ||
          tk.network.toLowerCase().includes(q);
        return matchCat && matchSearch;
      })
      .sort((a, b) => (sortDesc ? b[sortBy] - a[sortBy] : a[sortBy] - b[sortBy]));
  }, [tokens, search, categoryFilter, sortBy, sortDesc]);

  const cycleSort = () => {
    const order: SortField[] = ["marketCap", "price", "change24h", "volume24h"];
    const idx = order.indexOf(sortBy);
    setSortBy(order[(idx + 1) % order.length]);
  };

  const sortLabel: Record<SortField, string> = {
    marketCap: t.tokens.sortMarketCap,
    price: t.tokens.sortPrice,
    change24h: t.tokens.sortChange,
    volume24h: t.tokens.sortVolume,
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">{t.tokens.title}</h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-border bg-secondary/70 text-xs font-medium">
              <Radio className={`w-3.5 h-3.5 ${liveFeed ? "text-emerald-500 animate-pulse" : "text-amber-500"}`} />
              <span>{feedProvider || "Live API"} · 60s</span>
            </span>
          </div>
          <p className="text-muted-foreground">{t.tokens.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => loadTokens(true)}
          className="inline-flex items-center gap-2 h-9 px-3 rounded-lg border border-border bg-card hover:bg-secondary text-sm font-medium self-start"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          {t.tokens.refresh}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-border">
        {[
          { id: "mercado" as TabId, label: t.tokens.tabMarket },
          { id: "portafolio" as TabId, label: t.tokens.tabPortfolio },
          { id: "transacciones" as TabId, label: t.tokens.tabTx },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              tab === item.id
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* MARKET */}
      {tab === "mercado" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">{t.tokens.marketTitle}</h2>
              <p className="text-xs text-muted-foreground">
                {t.tokens.marketSub} {updatedAt ? `· ${t.tokens.updated} ${new Date(updatedAt).toLocaleTimeString()}` : ""}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t.tokens.searchPlaceholder}
                  className="w-full h-9 pl-9 pr-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <button
                type="button"
                onClick={cycleSort}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-border bg-card hover:bg-secondary text-sm font-medium whitespace-nowrap"
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
                {t.tokens.sortLabel}: {sortLabel[sortBy]}
              </button>
              <button
                type="button"
                onClick={() => setSortDesc((v) => !v)}
                className="h-9 px-2.5 rounded-lg border border-border bg-card hover:bg-secondary text-xs font-medium"
              >
                {sortDesc ? "↓" : "↑"}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
              {error}
            </div>
          )}

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {["Todos", "Ecosistema XETCore", "Principales", "Stablecoins", "L2 / Infraestructura"].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                  categoryFilter === cat
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-border bg-card hover:bg-secondary text-muted-foreground"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-border bg-card overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground uppercase">
                  <th className="py-3 px-4">{t.tokens.colToken}</th>
                  <th className="py-3 px-4">{t.tokens.colNetwork}</th>
                  <th className="py-3 px-4 text-right">{t.tokens.colPrice}</th>
                  <th className="py-3 px-4 text-right">{t.tokens.col24h}</th>
                  <th className="py-3 px-4 text-center">7d</th>
                  <th className="py-3 px-4 text-right">{t.tokens.colVolume}</th>
                  <th className="py-3 px-4 text-right">{t.tokens.colMcap}</th>
                  <th className="py-3 px-4 text-center">{t.tokens.colStatus}</th>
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
                      {formatPrice(token.price)}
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
                    <td className="py-3.5 px-4 text-center">
                      <MiniSparkline data={token.sparkline} positive={token.change24h >= 0} />
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-muted-foreground">
                      {formatCompactUsd(token.volume24h)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-muted-foreground">
                      {formatCompactUsd(token.marketCap)}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-secondary text-secondary-foreground whitespace-nowrap">
                        <CheckCircle2 className={`w-3 h-3 ${token.onChainSynced ? "text-emerald-500" : "text-amber-500"}`} />
                        {token.priceSource || (token.onChainSynced ? "Live" : "Ref")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PORTFOLIO */}
      {tab === "portafolio" && (
        <div>
          {!user ? (
            <div className="rounded-xl border border-border bg-card p-10 text-center space-y-4 max-w-lg mx-auto">
              <Wallet className="w-10 h-10 mx-auto text-muted-foreground" />
              <h2 className="text-xl font-semibold">{t.tokens.connectTitle}</h2>
              <p className="text-sm text-muted-foreground">{t.tokens.connectDesc}</p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => connectWallet()}
                  className="h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90"
                >
                  {t.tokens.connectNow}
                </button>
                <Link
                  to="/login?redirect=/tokens"
                  className="inline-flex items-center h-10 px-5 rounded-lg border border-border hover:bg-secondary text-sm font-medium"
                >
                  {t.nav.login}
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="rounded-xl border border-border bg-card p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">
                    {t.tokens.totalBalance} (Mainnet Multi-Chain)
                  </p>
                  <p className="text-3xl font-bold">
                    ${portfolio ? portfolio.totalUsd.toLocaleString("en-US", { minimumFractionDigits: 2 }) : "0.00"} USD
                  </p>
                  <p className="text-xs font-mono text-muted-foreground break-all">{activeWallet}</p>
                  {portfolio?.networksScanned && (
                    <p className="text-[11px] text-muted-foreground pt-1">
                      Redes consultadas: {portfolio.networksScanned.join(" · ")}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 self-start lg:self-center">
                  <button
                    type="button"
                    onClick={() => loadPortfolio(activeWallet)}
                    disabled={portfolioLoading}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-secondary text-xs font-medium hover:opacity-90 disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${portfolioLoading ? "animate-spin" : ""}`} />
                    Actualizar balance
                  </button>
                  {user.provider !== "metamask" && (
                    <button
                      type="button"
                      onClick={() =>
                        connectWallet().catch((e: any) => setWalletError(e?.message || "Error al conectar MetaMask"))
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:opacity-90"
                    >
                      <Wallet className="w-3.5 h-3.5" />
                      Conectar MetaMask
                    </button>
                  )}
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary text-xs font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    {portfolio?.liveOnChain ? t.tokens.onChainMode : t.tokens.relayerMode}
                  </span>
                </div>
              </div>

              {/* Inspector rápido de cualquier dirección EVM */}
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={customWallet}
                  onChange={(e) => setCustomWallet(e.target.value)}
                  placeholder="Inspeccionar otra dirección EVM (0x...) o dejar vacío para tu wallet conectada"
                  className="flex-1 h-9 px-3 rounded-lg border border-input bg-background text-xs font-mono focus:outline-none focus:ring-2 focus:ring-ring"
                />
                {customWallet && (
                  <button
                    type="button"
                    onClick={() => setCustomWallet("")}
                    className="h-9 px-3 rounded-lg border border-border text-xs font-medium hover:bg-secondary"
                  >
                    Usar mi wallet
                  </button>
                )}
              </div>

              {walletError && (
                <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-500">
                  {walletError}
                </div>
              )}

              {portfolioLoading ? (
                <div className="h-32 rounded-xl border border-border bg-card animate-pulse" />
              ) : (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                      Activos Mainnet (Valor Real USD)
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {portfolio?.holdings.map((h) => (
                        <div key={`${h.symbol}-${h.network}`} className="rounded-xl border border-border bg-card p-5 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-lg">{h.symbol}</span>
                            <span className="text-xs text-muted-foreground">{h.network}</span>
                          </div>
                          <p className="text-2xl font-mono font-semibold">{h.balance.toLocaleString("en-US")}</p>
                          <p className="text-xs text-muted-foreground">
                            ≈ ${h.valueUsd.toLocaleString("en-US", { minimumFractionDigits: 2 })} USD ({formatPrice(h.price)})
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {portfolio?.testnetHoldings && portfolio.testnetHoldings.length > 0 && (
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                        Ecosistema XETCore · Testnet (No suma al balance USD Mainnet)
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {portfolio.testnetHoldings.map((h) => (
                          <div key={`${h.symbol}-${h.network}`} className="rounded-xl border border-dashed border-border bg-card/60 p-5 space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-lg">{h.symbol}</span>
                              <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-500 font-medium">
                                {h.network}
                              </span>
                            </div>
                            <p className="text-2xl font-mono font-semibold">{h.balance.toLocaleString("en-US")}</p>
                            <p className="text-xs text-muted-foreground">{h.name} · Sin valor fiduciario en testnet</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TRANSACTIONS */}
      {tab === "transacciones" && (
        <div>
          {!user ? (
            <div className="rounded-xl border border-border bg-card p-10 text-center space-y-4 max-w-lg mx-auto">
              <h2 className="text-xl font-semibold">{t.tokens.txTitle}</h2>
              <p className="text-sm text-muted-foreground">{t.tokens.txDesc}</p>
              <Link
                to="/login?redirect=/tokens"
                className="inline-flex items-center h-10 px-5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90"
              >
                {t.nav.login}
              </Link>
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-card overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted-foreground uppercase">
                    <th className="py-3 px-4">{t.tokens.colHash}</th>
                    <th className="py-3 px-4">{t.tokens.colType}</th>
                    <th className="py-3 px-4">{t.tokens.colGuild}</th>
                    <th className="py-3 px-4 text-right">{t.tokens.colAmount}</th>
                    <th className="py-3 px-4 text-right">{t.tokens.colStatus}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {(portfolio?.transactions || []).map((tx) => (
                    <tr key={tx.hash} className="hover:bg-secondary/40">
                      <td className="py-3.5 px-4 font-mono text-xs">
                        <a
                          href={`https://amoy.polygonscan.com/tx/${tx.hash}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-emerald-500 hover:underline"
                        >
                          <span>
                            {tx.hash.slice(0, 10)}...{tx.hash.slice(-6)}
                          </span>
                          <ExternalLink className="w-3 h-3 opacity-80" />
                        </a>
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
