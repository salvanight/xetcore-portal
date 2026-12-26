import { BLOG_POSTS } from "../../_data.js";

export default function handler(req, res) {
  const { slug } = req.query || {};
  const post = BLOG_POSTS.find((p) => p.slug === slug || p.id === slug);
  if (!post) {
    return res.status(404).json({ error: "Publicación no encontrada" });
  }
  res.status(200).json({ post });
}
