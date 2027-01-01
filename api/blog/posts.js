import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BLOG_POSTS } from "../_data.js";
import { translatePostsList, translateSinglePost } from "./_translate.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FEED_PATH = path.resolve(__dirname, "../_news-feed.json");

const TWELVE_HOURS_MS = 12 * 60 * 60 * 1000;
let liveCuratedCache = null;
let liveCuratedAt = 0;

const RSS_SOURCES = [
  { name: "CoinDesk", url: "https://www.coindesk.com/arc/outboundfeeds/rss/", defaultCategory: "Noticias", defaultTags: ["Crypto", "Mercados", "Web3"], limit: 3 },
  { name: "Cointelegraph", url: "https://cointelegraph.com/rss", defaultCategory: "Tecnología", defaultTags: ["Blockchain", "L2", "DeFi"], limit: 3 },
  { name: "Supply Chain Dive", url: "https://www.supplychaindive.com/feeds/news/", defaultCategory: "Análisis", defaultTags: ["Logística", "Supply Chain", "Comercio"], limit: 3 },
  { name: "FreightWaves", url: "https://www.freightwaves.com/feed", defaultCategory: "Noticias", defaultTags: ["Transporte", "Puertos", "Fincoterms"], limit: 2 },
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
  let text = decodeEntities(decodeEntities(raw));
  text = text
    .replace(/<figure[\s\S]*?<\/figure>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ");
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
  const match = block.match(new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\\/${tagName}>`, "i"));
  return match ? stripHtml(match[1]) : "";
}

function classifyCategory(title, desc, fallback) {
  const hay = `${title} ${desc}`.toLowerCase();
  if (/(arbitrum|polygon|zk|rollup|ethereum|smart contract|layer 2|solidity|protocol)/.test(hay)) return "Tecnología";
  if (/(supply chain|freight|port|tariff|export|import|logistics|shipping|trade|cargo|container)/.test(hay)) return "Análisis";
  if (/(tutorial|guide|sdk|api|developer|rust|wasm)/.test(hay)) return "Programación";
  return fallback;
}

async function fetchRssSource(source) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4500);
  try {
    const res = await fetch(source.url, {
      signal: ctrl.signal,
      headers: { "User-Agent": "XETCore-NewsBot/1.0 (+https://www.xetcore.com)" },
    });
    if (!res.ok) return [];
    const xml = await res.text();
    const blocks = xml.match(/<item[\s\S]*?<\/item>/gi) || [];
    const out = [];
    for (const block of blocks.slice(0, source.limit)) {
      const title = extractTag(block, "title");
      const link = extractTag(block, "link");
      const rawDesc = extractTag(block, "description") || extractTag(block, "content:encoded");
      const pubRaw = extractTag(block, "pubDate") || extractTag(block, "dc:date");
      if (!title || !link) continue;
      const summary = cleanExcerpt(rawDesc || title, 360);
      const publishedAt = pubRaw && !Number.isNaN(Date.parse(pubRaw))
        ? new Date(pubRaw).toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10);
      const slug = `news-${slugify(title)}`;
      out.push({
        id: slug,
        slug,
        title,
        excerpt: summary,
        content: [
          summary,
          `Resumen curado automáticamente cada 12 horas por XETCore News Bot a partir del reporte original de ${source.name}.`,
          `Relevancia XETCore: seguimiento continuo de mercados cripto, redes L2 (Arbitrum / Polygon) y comercio exterior global.`,
        ],
        category: classifyCategory(title, summary, source.defaultCategory),
        author: `XETCore News Bot · vía ${source.name}`,
        sourceName: source.name,
        sourceUrl: link,
        curatedByBot: true,
        publishedAt,
        readTime: "2 min",
        views: 120,
        featured: false,
        tags: [...source.defaultTags, "Curado 12h"],
      });
    }
    return out;
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

function readSeedFeed() {
  try {
    if (fs.existsSync(FEED_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(FEED_PATH, "utf8"));
      return { posts: Array.isArray(parsed.posts) ? parsed.posts : [], lastRunAt: parsed.lastRunAt || null };
    }
  } catch {}
  return { posts: [], lastRunAt: null };
}

export async function getAllCombinedPosts(forceRefresh = false) {
  const now = Date.now();
  const seed = readSeedFeed();

  if (forceRefresh || !liveCuratedCache || now - liveCuratedAt >= TWELVE_HOURS_MS) {
    const fetched = (await Promise.all(RSS_SOURCES.map(fetchRssSource))).flat();
    if (fetched.length > 0) {
      const seen = new Set();
      const mergedCurated = [];
      for (const p of [...fetched, ...seed.posts]) {
        const k = p.sourceUrl || p.slug;
        if (seen.has(k)) continue;
        seen.add(k);
        mergedCurated.push(p);
      }
      liveCuratedCache = mergedCurated.slice(0, 30);
      liveCuratedAt = now;
    } else if (!liveCuratedCache) {
      liveCuratedCache = seed.posts;
      liveCuratedAt = now;
    }
  }

  const combined = [...BLOG_POSTS, ...(liveCuratedCache || [])].sort((a, b) =>
    String(b.publishedAt).localeCompare(String(a.publishedAt))
  );

  return {
    combined,
    lastBotRunAt: new Date(liveCuratedAt || Date.now()).toISOString(),
    curatedCount: (liveCuratedCache || []).length,
  };
}

const translatedListCache = {};

export default async function handler(req, res) {
  // Vercel Edge CDN automatically revalidates every 12 hours (43200s) per query (?lang=es|en|zh)
  res.setHeader("Cache-Control", "s-maxage=43200, stale-while-revalidate=86400");
  const { category, q, refresh, slug, lang: rawLang } = req.query || {};
  const lang = ["es", "en", "zh"].includes(String(rawLang)) ? String(rawLang) : "es";

  const { combined, lastBotRunAt, curatedCount } = await getAllCombinedPosts(refresh === "1");

  if (slug) {
    const post = combined.find((p) => p.slug === slug || p.id === slug);
    if (!post) {
      return res.status(404).json({ error: "Publicación no encontrada" });
    }
    const localized = await translateSinglePost(post, lang);
    return res.status(200).json({ post: localized, lang });
  }

  const cacheEntry = translatedListCache[lang];
  let localizedAll;
  if (refresh !== "1" && cacheEntry && cacheEntry.lastBotRunAt === lastBotRunAt) {
    localizedAll = cacheEntry.posts;
  } else {
    localizedAll = await translatePostsList(combined, lang);
    translatedListCache[lang] = { lastBotRunAt, posts: localizedAll };
  }

  let posts = [...localizedAll];

  if (category && category !== "todas") {
    const normalized = String(category).toLowerCase();
    posts = posts.filter((p) => p.category.toLowerCase() === normalized);
  }
  if (q) {
    const term = String(q).toLowerCase();
    posts = posts.filter(
      (p) =>
        p.title.toLowerCase().includes(term) ||
        p.excerpt.toLowerCase().includes(term) ||
        p.tags.some((t) => t.toLowerCase().includes(term))
    );
  }

  const categories = ["Tecnología", "Programación", "Tutorial", "Análisis", "Noticias"].map((name) => ({
    name,
    count: localizedAll.filter((p) => p.category === name).length,
  }));

  res.status(200).json({
    posts,
    categories,
    total: posts.length,
    lang,
    schedule: "every 12 hours (s-maxage=43200)",
    lastBotRunAt,
    curatedCount,
  });
}
