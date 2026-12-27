import React, { useEffect, useState } from "react";
import { ArrowLeft, Calendar, Clock, Eye, Mail, Search, Tag, ExternalLink, Bot } from "lucide-react";
import { Link } from "../lib/router";
import { api, type BlogPost } from "../lib/api";
import { useI18n } from "../lib/i18n";

export function BlogPage({ category, slug }: { category?: string; slug?: string }) {
  const { t, lang } = useI18n();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<{ name: string; count: number }[]>([]);
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterMsg, setNewsletterMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);

    if (slug) {
      api
        .getBlogPost(slug, lang)
        .then((res) => {
          if (active) setSelectedPost(res.post);
        })
        .catch(() => {
          if (active) setSelectedPost(null);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    } else {
      setSelectedPost(null);
      api
        .getBlogPosts({ category, q: search || undefined, lang })
        .then((res) => {
          if (!active) return;
          setPosts(res.posts);
          setCategories(res.categories);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }

    return () => {
      active = false;
    };
  }, [category, slug, search, lang]);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterMsg(null);
    try {
      const res = await api.subscribeNewsletter(newsletterEmail);
      setNewsletterMsg(res.message);
      setNewsletterEmail("");
    } catch (err) {
      setNewsletterMsg(err instanceof Error ? err.message : "Error");
    }
  };

  if (slug) {
    if (loading) {
      return (
        <div className="max-w-3xl mx-auto px-4 py-12">
          <div className="h-64 rounded-xl border border-border bg-card animate-pulse" />
        </div>
      );
    }
    if (!selectedPost) {
      return (
        <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
          <h1 className="text-2xl font-bold">{t.blog.notFound}</h1>
          <Link to="/publicaciones" className="text-sm underline">
            {t.blog.backBlog}
          </Link>
        </div>
      );
    }
    return (
      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <Link to="/publicaciones" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4" /> {t.blog.back}
        </Link>
        <div className="space-y-4">
          <span className="px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-xs font-medium">
            {selectedPost.category}
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">{selectedPost.title}</h1>
          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
            <span>{selectedPost.author}</span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> {selectedPost.publishedAt}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {selectedPost.readTime}
            </span>
            <span className="inline-flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" /> {selectedPost.views} {t.blog.reads}
            </span>
          </div>
        </div>
        <div className="space-y-5 text-base leading-relaxed text-foreground/90">
          {selectedPost.content.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
        {selectedPost.sourceUrl && (
          <div className="rounded-xl border border-border bg-secondary/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Bot className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>
                Curado automáticamente cada 12h · Fuente original:{" "}
                <strong className="text-foreground">{selectedPost.sourceName || "Fuente externa"}</strong>
              </span>
            </div>
            <a
              href={selectedPost.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:opacity-90 shrink-0 self-start"
            >
              <span>Leer artículo original</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}
        <div className="flex flex-wrap gap-2 pt-4 border-t border-border">
          {selectedPost.tags.map((tag) => (
            <span key={tag} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-secondary text-xs">
              <Tag className="w-3 h-3" /> {tag}
            </span>
          ))}
        </div>
      </article>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">
            {t.blog.title} {category ? `· ${decodeURIComponent(category)}` : ""}
          </h1>
          <p className="text-muted-foreground">{t.blog.subtitle}</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.blog.searchPlaceholder}
            className="w-full h-10 pl-9 pr-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 space-y-5">
          {loading ? (
            [1, 2, 3].map((i) => <div key={i} className="h-44 rounded-xl border border-border bg-card animate-pulse" />)
          ) : posts.length === 0 ? (
            <div className="rounded-xl border border-border bg-card p-10 text-center space-y-3">
              <p className="text-muted-foreground">{t.blog.noResults}</p>
              <Link to="/publicaciones" className="text-sm underline">
                {t.blog.seeAll}
              </Link>
            </div>
          ) : (
            posts.map((post) => (
              <Link
                key={post.id}
                to={`/publicaciones/${post.slug}`}
                className="block rounded-xl border border-border bg-card p-6 space-y-3 hover:border-foreground/30 transition-colors"
              >
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-secondary text-secondary-foreground font-medium">
                      {post.category}
                    </span>
                    {post.curatedByBot && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[11px] font-medium">
                        <Bot className="w-3 h-3" />
                        {post.sourceName || "Bot 12h"}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span>{post.publishedAt}</span>
                    <span>•</span>
                    <span>{post.readTime}</span>
                  </div>
                </div>
                <h2 className="text-xl font-bold hover:underline">{post.title}</h2>
                <p className="text-sm text-muted-foreground">{post.excerpt}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {post.tags.map((tag) => (
                    <span key={tag} className="text-xs px-2 py-0.5 rounded bg-secondary/70 text-muted-foreground">
                      #{tag}
                    </span>
                  ))}
                </div>
              </Link>
            ))
          )}
        </div>

        <aside className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-5 space-y-3">
            <h3 className="font-semibold text-sm">{t.blog.categories}</h3>
            <ul className="space-y-1.5 text-sm">
              <li>
                <Link
                  to="/publicaciones"
                  className={`flex items-center justify-between px-2.5 py-1.5 rounded-md ${
                    !category ? "bg-secondary font-medium" : "text-muted-foreground hover:bg-secondary/50"
                  }`}
                >
                  <span>{t.blog.all}</span>
                </Link>
              </li>
              {categories.map((c) => {
                const active = category?.toLowerCase() === c.name.toLowerCase();
                return (
                  <li key={c.name}>
                    <Link
                      to={`/publicaciones/categoria/${encodeURIComponent(c.name)}`}
                      className={`flex items-center justify-between px-2.5 py-1.5 rounded-md ${
                        active ? "bg-secondary font-medium" : "text-muted-foreground hover:bg-secondary/50"
                      }`}
                    >
                      <span>{c.name}</span>
                      <span className="text-xs px-1.5 py-0.5 rounded bg-background border border-border">{c.count}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rounded-xl border border-border bg-card p-5 space-y-3">
            <div className="flex items-center gap-2 font-semibold text-sm">
              <Mail className="w-4 h-4" />
              <span>{t.blog.subscribeTitle}</span>
            </div>
            <p className="text-xs text-muted-foreground">{t.blog.subscribeDesc}</p>
            <form onSubmit={handleSubscribe} className="space-y-2">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="you@xetcore.com"
                className="w-full h-9 px-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <button
                type="submit"
                className="w-full h-9 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90"
              >
                {t.blog.subscribeBtn}
              </button>
            </form>
            {newsletterMsg && <p className="text-xs text-emerald-600 dark:text-emerald-400">{newsletterMsg}</p>}
          </div>
        </aside>
      </div>
    </div>
  );
}
