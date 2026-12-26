import React, { useEffect, useState } from "react";
import { ArrowLeft, Calendar, Clock, Eye, Mail, Search, Tag } from "lucide-react";
import { Link } from "../lib/router";
import { api, type BlogPost } from "../lib/api";

export function BlogPage({ category, slug }: { category?: string; slug?: string }) {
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
        .getBlogPost(slug)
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
        .getBlogPosts({ category, q: search || undefined })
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
  }, [category, slug, search]);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterMsg(null);
    try {
      const res = await api.subscribeNewsletter(newsletterEmail);
      setNewsletterMsg(res.message);
      setNewsletterEmail("");
    } catch (err) {
      setNewsletterMsg(err instanceof Error ? err.message : "Error al suscribirse");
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
          <h1 className="text-2xl font-bold">Publicación no encontrada</h1>
          <Link to="/publicaciones" className="text-sm underline">
            Volver al Blog
          </Link>
        </div>
      );
    }
    return (
      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <Link to="/publicaciones" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4" /> Volver a publicaciones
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
              <Eye className="w-3.5 h-3.5" /> {selectedPost.views} lecturas
            </span>
          </div>
        </div>
        <div className="space-y-5 text-base leading-relaxed text-foreground/90">
          {selectedPost.content.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 pt-4 border-t border-border">
          {selectedPost.tags.map((t) => (
            <span key={t} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-secondary text-xs">
              <Tag className="w-3 h-3" /> {t}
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
            Blog {category ? `· ${decodeURIComponent(category)}` : ""}
          </h1>
          <p className="text-muted-foreground">
            Artículos técnicos sobre Dual-L3, Fincoterms, XET-A1, θ̂Lang, ATP Terminal y gobernanza DAO.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar artículos..."
            className="w-full h-10 pl-9 pr-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Posts Column */}
        <div className="lg:col-span-3 space-y-5">
          {loading ? (
            [1, 2, 3].map((i) => <div key={i} className="h-44 rounded-xl border border-border bg-card animate-pulse" />)
          ) : posts.length === 0 ? (
            <div className="rounded-xl border border-border bg-card p-10 text-center space-y-3">
              <p className="text-muted-foreground">No se encontraron publicaciones para este filtro.</p>
              <Link to="/publicaciones" className="text-sm underline">
                Ver todas las publicaciones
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
                  <span className="px-2.5 py-0.5 rounded-full bg-secondary text-secondary-foreground font-medium">
                    {post.category}
                  </span>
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

        {/* Sidebar */}
        <aside className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-5 space-y-3">
            <h3 className="font-semibold text-sm">Categorías</h3>
            <ul className="space-y-1.5 text-sm">
              <li>
                <Link
                  to="/publicaciones"
                  className={`flex items-center justify-between px-2.5 py-1.5 rounded-md ${
                    !category ? "bg-secondary font-medium" : "text-muted-foreground hover:bg-secondary/50"
                  }`}
                >
                  <span>Todas</span>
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
              <span>Suscríbete</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Recibe lanzamientos del ecosistema XETCore y propuestas DAO en tu correo.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="tu@correo.com"
                className="w-full h-9 px-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <button
                type="submit"
                className="w-full h-9 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90"
              >
                Suscribirse
              </button>
            </form>
            {newsletterMsg && <p className="text-xs text-emerald-600 dark:text-emerald-400">{newsletterMsg}</p>}
          </div>
        </aside>
      </div>
    </div>
  );
}
