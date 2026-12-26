import { BLOG_POSTS } from "../_data.js";

export default function handler(req, res) {
  const { category, q } = req.query || {};
  let posts = [...BLOG_POSTS];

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
    count: BLOG_POSTS.filter((p) => p.category === name).length,
  }));

  res.status(200).json({ posts, categories, total: posts.length });
}
