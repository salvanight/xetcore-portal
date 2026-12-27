const SEP = "\n[[[XET_SEP]]]\n";

function toGoogleLang(lang) {
  if (lang === "zh") return "zh-CN";
  if (lang === "en") return "en";
  return "es";
}

export async function translateTextArray(texts, targetLang) {
  if (!Array.isArray(texts) || texts.length === 0) return texts;
  const tl = toGoogleLang(targetLang);

  // Batch in chunks <= 3500 chars to keep GET URLs safe & fast
  const results = new Array(texts.length);
  const chunks = [];
  let currentIndices = [];
  let currentLen = 0;

  for (let i = 0; i < texts.length; i++) {
    const str = String(texts[i] || "");
    if (currentLen + str.length + SEP.length > 3200 && currentIndices.length > 0) {
      chunks.push(currentIndices);
      currentIndices = [];
      currentLen = 0;
    }
    currentIndices.push(i);
    currentLen += str.length + SEP.length;
  }
  if (currentIndices.length > 0) chunks.push(currentIndices);

  await Promise.all(
    chunks.map(async (indices) => {
      const joined = indices.map((idx) => String(texts[idx] || "")).join(SEP);
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 4500);
      try {
        const url =
          "https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=" +
          encodeURIComponent(tl) +
          "&dt=t&q=" +
          encodeURIComponent(joined);
        const res = await fetch(url, { signal: ctrl.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const translatedFull = Array.isArray(data?.[0])
          ? data[0].map((seg) => seg[0] || "").join("")
          : joined;
        const parts = translatedFull.split(/\s*\[\[\[XET_SEP\]\]\]\s*/);
        if (parts.length === indices.length) {
          indices.forEach((origIdx, j) => {
            results[origIdx] = parts[j].trim() || texts[origIdx];
          });
        } else {
          indices.forEach((origIdx) => {
            results[origIdx] = texts[origIdx];
          });
        }
      } catch {
        indices.forEach((origIdx) => {
          results[origIdx] = texts[origIdx];
        });
      } finally {
        clearTimeout(timer);
      }
    })
  );

  return results;
}

export async function translatePostsList(posts, targetLang) {
  if (!["es", "en", "zh"].includes(targetLang)) return posts;

  // Smart skip: curated RSS posts are originally EN; official XETCore posts are originally ES
  const toTranslateIndices = [];
  const flatTexts = [];

  posts.forEach((p, idx) => {
    const nativeLang = p.curatedByBot ? "en" : "es";
    if (nativeLang !== targetLang) {
      toTranslateIndices.push(idx);
      flatTexts.push(p.title, p.excerpt);
    }
  });

  if (flatTexts.length === 0) return posts;

  const translated = await translateTextArray(flatTexts, targetLang);
  const cloned = posts.map((p) => ({ ...p }));

  toTranslateIndices.forEach((postIdx, k) => {
    cloned[postIdx] = {
      ...cloned[postIdx],
      title: translated[k * 2] || cloned[postIdx].title,
      excerpt: translated[k * 2 + 1] || cloned[postIdx].excerpt,
      translatedTo: targetLang,
    };
  });

  return cloned;
}

export async function translateSinglePost(post, targetLang) {
  if (!post || !["es", "en", "zh"].includes(targetLang)) return post;
  const nativeLang = post.curatedByBot ? "en" : "es";
  if (nativeLang === targetLang) return post;

  const inputs = [post.title, post.excerpt, ...(post.content || [])];
  const translated = await translateTextArray(inputs, targetLang);

  return {
    ...post,
    title: translated[0] || post.title,
    excerpt: translated[1] || post.excerpt,
    content: (post.content || []).map((c, i) => translated[2 + i] || c),
    translatedTo: targetLang,
  };
}
