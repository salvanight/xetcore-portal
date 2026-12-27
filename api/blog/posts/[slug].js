import { getAllCombinedPosts } from "../posts.js";
import { translateSinglePost } from "../_translate.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "s-maxage=43200, stale-while-revalidate=86400");
  const { slug, lang: rawLang } = req.query || {};
  const lang = ["es", "en", "zh"].includes(String(rawLang)) ? String(rawLang) : "es";
  const { combined } = await getAllCombinedPosts(false);
  const post = combined.find((p) => p.slug === slug || p.id === slug);
  if (!post) {
    return res.status(404).json({ error: "Publicación no encontrada" });
  }
  const localized = await translateSinglePost(post, lang);
  res.status(200).json({ post: localized, lang });
}
