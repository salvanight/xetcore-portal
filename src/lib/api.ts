export interface TokenItem {
  id: string;
  symbol: string;
  name: string;
  network: string;
  contractAddress: string;
  price: number;
  change24h: number;
  volume24h: number;
  marketCap: number;
  totalSupply: number;
  onChainSynced: boolean;
  priceSource?: string;
  category: string;
  sparkline: number[];
}

export interface TokensResponse {
  updatedAt: string;
  feedProvider?: string;
  liveFeed?: boolean;
  cached?: boolean;
  networks: {
    arbitrumBlock: number | null;
    polygonBlock: number | null;
    guildsSupported: number;
  };
  tokens: TokenItem[];
}

export interface PortfolioHolding {
  symbol: string;
  name: string;
  balance: number;
  price: number;
  valueUsd: number;
  network: string;
  isTestnet?: boolean;
}

export interface PortfolioTx {
  hash: string;
  type: string;
  guild: string;
  network: string;
  amount: string;
  status: string;
  timestamp: string;
}

export interface PortfolioResponse {
  address: string;
  liveOnChain: boolean;
  networksScanned?: string[];
  totalUsd: number;
  xetTestnetBalance?: number;
  holdings: PortfolioHolding[];
  testnetHoldings?: PortfolioHolding[];
  transactions: PortfolioTx[];
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string[];
  category: string;
  author: string;
  sourceName?: string;
  sourceUrl?: string;
  curatedByBot?: boolean;
  publishedAt: string;
  readTime: string;
  views: number;
  featured: boolean;
  tags: string[];
}

export interface BlogResponse {
  posts: BlogPost[];
  categories: { name: string; count: number }[];
  total: number;
}

export interface DaoProposal {
  id: string;
  title: string;
  description: string;
  category: string;
  author: string;
  status: "active" | "closed";
  result?: "approved" | "rejected";
  createdAt: string;
  endsAt: string;
  votesFor: number;
  votesAgainst: number;
  votesAbstain: number;
  quorum: number;
  voters?: Record<string, string>;
}

export interface DaoResponse {
  metrics: {
    totalMembers: number;
    activeProposals: number;
    approvedProposals: number;
    avgParticipation: number;
  };
  proposals: DaoProposal[];
}

export interface HealthResponse {
  status: string;
  relayerAddress: string;
  networks: {
    arbitrum: { rpc: string; oracle: string; latestBlock: number | string };
    polygon: { rpc: string; oracle: string; latestBlock: number | string };
  };
  guildRouter: Record<string, string>;
}

export interface FincotermTemplateItem {
  templateId: string;
  guildId: string;
  incoterm: string;
  currency: string;
  tranchePcts: number[];
  conditionCount: number;
  implementation: string;
  creator: string;
  createdAt: number;
  usageCount: number;
}

export interface TemplatesCatalogResponse {
  factoryAddress: string | null;
  totalDeployments: number;
  templates: FincotermTemplateItem[];
}

export interface CreateOrReuseResponse {
  success: boolean;
  txHash: string;
  gasUsed: number;
  instance: string;
  templateId: string;
  action: "CREATED_NEW_TEMPLATE" | "REUSED_EXISTING_TEMPLATE";
  wasNewTemplate: boolean;
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    ...init,
  });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.error || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getHealth: () => fetchJson<HealthResponse>("/health"),
  getTokens: (refresh = false) => fetchJson<TokensResponse>(refresh ? "/api/tokens?refresh=1" : "/api/tokens"),
  getPortfolio: (address: string) => fetchJson<PortfolioResponse>(`/api/portfolio/${address}`),
  getBlogPosts: (params?: { category?: string; q?: string; lang?: string }) => {
    const qs = new URLSearchParams();
    if (params?.category) qs.set("category", params.category);
    if (params?.q) qs.set("q", params.q);
    if (params?.lang) qs.set("lang", params.lang);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return fetchJson<BlogResponse>(`/api/blog/posts${suffix}`);
  },
  getBlogPost: (slug: string, lang?: string) =>
    fetchJson<{ post: BlogPost }>(`/api/blog/posts/${slug}${lang ? `?lang=${lang}` : ""}`),
  subscribeNewsletter: (email: string) =>
    fetchJson<{ success: boolean; message: string }>("/api/blog/subscribe", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
  getDaoProposals: () => fetchJson<DaoResponse>("/api/dao/proposals"),
  createDaoProposal: (payload: { title: string; description: string; category: string; author: string }) =>
    fetchJson<{ success: boolean; proposal: DaoProposal }>("/api/dao/proposals", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  voteDaoProposal: (id: string, payload: { voter: string; choice: "for" | "against" | "abstain"; weight?: number }) =>
    fetchJson<{ success: boolean; proposal: DaoProposal }>(`/api/dao/proposals/${id}/vote`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  submitSupport: (payload: { name: string; email: string; subject: string; message: string }) =>
    fetchJson<{ success: boolean; ticket: { id: string } }>("/api/support", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  getTemplates: () => fetchJson<TemplatesCatalogResponse>("/api/templates"),
  createOrReuseFincoterm: (payload: {
    guildId: string;
    incoterm: string;
    currency: string;
    tranchePcts: number[];
    totalValue: string;
    originCountry?: string;
    destCountry?: string;
  }) =>
    fetchJson<CreateOrReuseResponse>("/api/fincoterms/create-or-reuse", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
