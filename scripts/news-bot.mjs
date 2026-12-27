import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FEED_OUTPUT_PATH = path.resolve(__dirname, "../api/_news-feed.json");

const RSS_SOURCES = [
  {
    name: "CoinDesk",
    url: "https://www.coindesk.com/arc/outboundfeeds/rss/",
    defaultCategory: "Noticias",
    defaultTags: ["Crypto", "Mercados", "Web3"],
    limit: 3,
  },
  {
    name: "Cointelegraph",
    url: "https://cointelegraph.com/rss",
    defaultCategory: "Tecnología",
    defaultTags: ["Blockchain", "L2", "DeFi"],
    limit: 3,
  },
  {
    name: "Supply Chain Dive",
    url: "https://www.supplychaindive.com/feeds/news/",
    defaultCategory: "Análisis",
    defaultTags: ["Logística", "Supply Chain", "Comercio"],
    limit: 3,
  },
  {
    name: "FreightWaves",
    url: "https://www.freightwaves.com/feed",
    defaultCategory: "Noticias",
    defaultTags: ["Transporte", "Puertos", "Fincoterms"],
    limit: 2,
  },
];

function decodeEntities(str = "") {
  return String(str)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;|&#8217;|&#x27;/gi, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&nbsp;/gi, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

function stripHtml(raw = "") {
  // Decode entities first (twice for double-escaped feeds like Supply Chain Dive), then strip all HTML
  let text = decodeEntities(decodeEntities(raw));
  text = text
    .replace(/<figure[\s\S]*?<\/figure>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ");
  // Second pass in case anything remained encoded
  text = decodeEntities(text).replace(/<[^>]+>/g, " ");
  return text.replace(/\s+/g, " ").trim();
}

function cleanExcerpt(text, maxLen = 360) {
  if (!text) return "";
  if (text.length <= maxLen) return text;
  const slice = text.slice(0, maxLen);
  const lastSpace = slice.lastIndexOf(" ");
  return `${(lastSpace > 80 ? slice.slice(0, lastSpace) : slice).trimEnd()}...`;
}

function slugify(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}

function extractTag(block, tagName) {
  const regex = new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\\/${tagName}>`, "i");
  const match = block.match(regex);
  return match ? stripHtml(match[1]) : "";
}

function classifyCategory(title, desc, fallback) {
  const hay = `${title} ${desc}`.toLowerCase();
  if (/(arbitrum|polygon|zk|rollup|ethereum|smart contract|layer 2|solidity|protocol)/.test(hay)) {
    return "Tecnología";
  }
  if (/(supply chain|freight|port|tariff|export|import|logistics|shipping|trade|cargo|container)/.test(hay)) {
    return "Análisis";
  }
  if (/(tutorial|guide|sdk|api|developer|rust|wasm)/.test(hay)) {
    return "Programación";
  }
  return fallback;
}

function parseRssItems(xml, source) {
  const itemMatches = xml.match(/<item[\s\S]*?<\/item>/gi) || [];
  const parsed = [];

  for (const block of itemMatches.slice(0, source.limit)) {
    const title = extractTag(block, "title");
    const link = extractTag(block, "link");
    const rawDesc = extractTag(block, "description") || extractTag(block, "content:encoded");
    const pubDateRaw = extractTag(block, "pubDate") || extractTag(block, "dc:date");

    if (!title || !link) continue;

    const cleanSummary = cleanExcerpt(rawDesc || title, 360);

    const pubDate = pubDateRaw && !Number.isNaN(Date.parse(pubDateRaw))
      ? new Date(pubDateRaw).toISOString().slice(0, 10)
      : new Date().toISOString().slice(0, 10);

    const slug = `news-${slugify(title)}`;
    const category = classifyCategory(title, cleanSummary, source.defaultCategory);

    parsed.push({
      id: slug,
      slug,
      title,
      excerpt: cleanSummary,
      content: [
        cleanSummary,
        `Resumen curado automáticamente por el Bot de Noticias XETCore (actualización cada 12 horas) a partir del reporte original publicado por ${source.name}.`,
        `Relevancia para el ecosistema XETCore: monitorear la evolución de mercados digitales, redes L2 (Arbitrum / Polygon) y cadenas de suministro globales permite calibrar los parámetros de FincotermFactory y el Relayer Dual-L3.`,
      ],
      category,
      author: `XETCore News Bot · vía ${source.name}`,
      sourceName: source.name,
      sourceUrl: link,
      curatedByBot: true,
      publishedAt: pubDate,
      readTime: "2 min",
      views: 120,
      featured: false,
      tags: [...source.defaultTags, "Curado 12h"],
    });
  }

  return parsed;
}

async function fetchFeed(source) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(source.url, {
      signal: ctrl.signal,
      headers: {
        "User-Agent": "XETCore-NewsBot/1.0 (+https://www.xetcore.com)",
        Accept: "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xml = await res.text();
    const items = parseRssItems(xml, source);
    console.log(`[✅] ${source.name}: ${items.length} artículos curados`);
    return items;
  } catch (err) {
    console.warn(`[⚠️] ${source.name} omitido:`, err.message);
    return [];
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  console.log(`[🤖] Iniciando XETCore News Bot (cadencia 12h)...`);
  let existing = [];
  if (fs.existsSync(FEED_OUTPUT_PATH)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(FEED_OUTPUT_PATH, "utf8"));
      if (Array.isArray(parsed.posts)) existing = parsed.posts;
    } catch {
      existing = [];
    }
  }

  const results = await Promise.all(RSS_SOURCES.map(fetchFeed));
  const incoming = results.flat();

  // Deduplicate by sourceUrl or slug, newest first
  const seen = new Set();
  const merged = [];
  for (const post of [...incoming, ...existing]) {
    const key = post.sourceUrl || post.slug;
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(post);
  }

  merged.sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)));
  const trimmed = merged.slice(0, 30);

  const output = {
    lastRunAt: new Date().toISOString(),
    schedule: "every 12 hours (0 */12 * * *)",
    totalCurated: trimmed.length,
    posts: trimmed,
  };

  fs.writeFileSync(FEED_OUTPUT_PATH, JSON.stringify(output, null, 2) + "\n", "utf8");
  console.log(`[💾] Guardados ${trimmed.length} artículos curados en api/_news-feed.json`);
}

main().catch((err) => {
  console.error("[❌] Error en news-bot:", err);
  process.exit(1);
});
