import { getAllCombinedPosts } from "../posts.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "s-maxage=43200, stale-while-revalidate=86400");
  const { slug } = req.query || {};
  const { combined } = await getAllCombinedPosts(false);
  const post = combined.find((p) => p.slug === slug || p.id === slug);
  if (!post) {
    return res.status(404).json({ error: "Publicación no encontrada" });
  }
  res.status(200).json({ post });
}
