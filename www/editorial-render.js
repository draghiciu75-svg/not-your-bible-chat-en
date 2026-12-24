(async () => {
  const builtin = Array.isArray(window.NYBC_EDITORIAL_DATA) ? window.NYBC_EDITORIAL_DATA : [];
  let localArts = [];
  let remoteArts = [];
  try { localArts = JSON.parse(localStorage.getItem("nybc_custom_articles") || "[]") || []; } catch (_) {}
  if (location.protocol.startsWith("http")) {
    try {
      const res = await fetch("../cloud-content.json?v=" + Date.now(), { cache: "no-store" });
      if (res.ok) {
        const doc = await res.json();
        if (Array.isArray(doc.articles)) remoteArts = doc.articles;
      }
    } catch (_) {}
  }

  const map = new Map();
  builtin.forEach((item) => {
    if (item && item.slug) map.set(item.slug, item);
  });
  [...remoteArts, ...localArts].forEach((a) => {
    if (!a || !a.slug) return;
    const prev = map.get(a.slug);
    map.set(a.slug, {
      slug: a.slug,
      date: a.date || prev?.date || "December 14, 2026",
      article: {
        en: {
          title: a.title || prev?.article?.en?.title || a.slug,
          dek: a.dek || prev?.article?.en?.dek || "",
          paras: Array.isArray(a.paras) && a.paras.length ? a.paras : (prev?.article?.en?.paras || []),
          refs: Array.isArray(a.refs) ? a.refs : (prev?.article?.en?.refs || [])
        }
      },
      podcast: {
        en: {
          title: a.podcastTitle || prev?.podcast?.en?.title || a.title || a.slug,
          dek: a.dek || prev?.podcast?.en?.dek || "",
          script: Array.isArray(a.podcastScript) && a.podcastScript.length ? a.podcastScript : (prev?.podcast?.en?.script || [])
        }
      }
    });
  });

  const list = [...map.values()];
  const q = new URLSearchParams(location.search);
  const type = location.pathname.includes("/podcast/") ? "podcast" : "article";
  const slug = q.get("slug") || (list[0] && list[0].slug);
  const entry = map.get(slug) || list[0];
  if (!entry) return;

  const SLUG_META = {
    "church-hurt": { topic: "community", label: "Community", image: "../img/editorial/healing.webp", date: "December 14, 2026", isoDate: "2026-12-14", guide: "../guides/church-hurt.html" },
    "anxiety-and-peace": { topic: "practice", label: "Practice", image: "../img/editorial/ocean.webp", date: "December 14, 2026", isoDate: "2026-12-14", guide: "../guides/anxiety-and-peace.html" },
    "when-god-seems-silent": { topic: "doubt", label: "Doubt", image: "../img/editorial/stars.webp", date: "December 14, 2026", isoDate: "2026-12-14", guide: "../guides/when-god-is-silent.html" },
    "doubt-and-faith": { topic: "doubt", label: "Doubt", image: "../img/editorial/mountain.webp", date: "December 14, 2026", isoDate: "2026-12-14", guide: "../guides/doubt-and-faith.html" },
    "grief-and-loss": { topic: "reading", label: "Reading", image: "../img/editorial/rain.webp", date: "December 14, 2026", isoDate: "2026-12-14", guide: "../guides/grief-and-loss.html" },
    "forgiveness-and-boundaries": { topic: "practice", label: "Practice", image: "../img/editorial/sunrise.webp", date: "December 14, 2026", isoDate: "2026-12-14", guide: "../guides/forgiveness-without-guilt.html" }
  };

  const v = entry[type].en;
  const meta = SLUG_META[entry.slug] || { topic: "reading", label: "Reading", image: "../img/editorial/bible.webp", date: "December 14, 2026", isoDate: "2026-12-14", guide: "" };
  const $ = (id) => document.getElementById(id);
  document.documentElement.lang = "en";
  document.title = v.title + " | Let’s Talk About the Soul";

  // Dynamic SEO metadata: canonical, description, Open Graph & BlogPosting JSON-LD
  const SITE_BASE = "https://draghiciu75-svg.github.io/not-your-bible-chat-en";
  const canonicalUrl = type === "article"
    ? `${SITE_BASE}/blog/article.html?slug=${encodeURIComponent(entry.slug)}`
    : `${SITE_BASE}/podcast/episode.html?slug=${encodeURIComponent(entry.slug)}`;
  const rawImg = entry.image || meta.image;
  const absImg = /^https?:\/\//i.test(rawImg)
    ? rawImg
    : `${SITE_BASE}/${rawImg.replace(/^\.\.\//, "")}`;
  const setMeta = (selector, attr, val) => {
    const el = document.querySelector(selector);
    if (el && val) el.setAttribute(attr, val);
  };
  setMeta("#canonicalLink", "href", canonicalUrl);
  setMeta('meta[name="description"]', "content", v.dek || v.title);
  setMeta('meta[property="og:title"]', "content", v.title);
  setMeta('meta[property="og:description"]', "content", v.dek || v.title);
  setMeta('meta[property="og:url"]', "content", canonicalUrl);
  setMeta('meta[property="og:image"]', "content", absImg);

  const isoDate = entry.isoDate || meta.isoDate || "2026-12-14";
  if (type === "article") {
    const prevLd = document.getElementById("nybcBlogPostingLd");
    if (prevLd) prevLd.remove();
    const ld = document.createElement("script");
    ld.id = "nybcBlogPostingLd";
    ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "BlogPosting",
          headline: v.title,
          description: v.dek || v.title,
          image: absImg,
          author: { "@type": "Person", name: entry.author || "Constantin Daniel Ziegler" },
          publisher: { "@type": "Organization", name: "Let’s Talk About the Soul" },
          datePublished: isoDate,
          dateModified: isoDate,
          mainEntityOfPage: canonicalUrl
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Let’s Talk About the Soul", item: `${SITE_BASE}/` },
            { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_BASE}/blog/` },
            { "@type": "ListItem", position: 3, name: v.title, item: canonicalUrl }
          ]
        }
      ]
    });
    document.head.appendChild(ld);
  }

  if ($("title")) $("title").textContent = v.title;
  if ($("dek")) $("dek").textContent = v.dek;
  if ($("crumbTitle")) $("crumbTitle").textContent = v.title;
  if ($("kind")) $("kind").textContent = type === "article" ? "Blog" : "Podcast";
  const items = type === "article" ? (v.paras || []) : (v.script || []);
  const wordCount = [v.dek || "", ...items].join(" ").trim().split(/\s+/).filter(Boolean).length;
  const estMins = Math.max(2, Math.ceil(wordCount / 200));
  if ($("readtime")) $("readtime").textContent = type === "article" ? `${estMins} min read` : "Editorial script";
  const dateEl = $("pubdate");
  if (dateEl) {
    dateEl.textContent = entry.date || meta.date;
    if (dateEl.tagName === "TIME") dateEl.setAttribute("datetime", isoDate);
  }
  const catEl = $("articleCat");
  if (catEl) {
    const tKey = String(entry.category || entry.topic || meta.topic).toLowerCase().replace(/[\s_]+/g, "-");
    catEl.textContent = entry.categoryLabel || meta.label;
    catEl.href = "./?topic=" + encodeURIComponent(tKey);
  }
  const heroImg = $("heroImg");
  if (heroImg) {
    heroImg.src = entry.image || meta.image;
    heroImg.alt = v.title;
  }

  // Highlighted quote block (uses explicit article quote if present, otherwise highlights article dek cleanly)
  const quoteBox = $("articleQuote");
  const quoteText = $("articleQuoteText");
  const quoteCite = $("articleQuoteCite");
  if (quoteBox && quoteText) {
    const qStr = entry.quote || v.quote || v.dek || "";
    if (qStr) {
      quoteText.textContent = `“${qStr}”`;
      if (quoteCite) quoteCite.textContent = entry.quoteRef || v.quoteRef || "— Constantin Daniel Ziegler";
      quoteBox.hidden = false;
    }
  }

  const body = $("bodycopy");
  body.innerHTML = "";
  const topicParam = entry.slug.replace(/-/g, "_");
  const chatHref = "../index.html?app=1&topic=" + encodeURIComponent(topicParam) + "&lang=en";
  items.forEach((t, idx) => {
    const p = document.createElement("p");
    p.textContent = t;
    body.appendChild(p);
    // Mid-article subtle inline CTA after first paragraph on blog articles
    if (type === "article" && items.length >= 2 && idx === 0 && $("articleOfferBox")) {
      const aside = document.createElement("aside");
      aside.className = "b-inline-cta";
      const cp = document.createElement("p");
      const strong = document.createElement("strong");
      strong.textContent = "Want to talk this through? ";
      cp.append(strong, document.createTextNode("Ask a follow-up question in Bible Chat or read the matching full guide."));
      const links = document.createElement("div");
      links.className = "b-inline-cta-links";
      const aChat = document.createElement("a");
      aChat.href = chatHref;
      aChat.textContent = "Ask a question →";
      links.appendChild(aChat);
      if (meta.guide) {
        const aGuide = document.createElement("a");
        aGuide.href = meta.guide;
        aGuide.textContent = "Read full guide →";
        links.appendChild(aGuide);
      }
      aside.append(cp, links);
      body.appendChild(aside);
    }
  });

  if (type === "article") {
    if (Array.isArray(v.refs) && v.refs.length) {
      const h = document.createElement("h2");
      h.id = "references";
      h.textContent = "References";
      body.appendChild(h);
      const ul = document.createElement("ul");
      v.refs.forEach(([n, u]) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = u;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = n;
        li.appendChild(a);
        ul.appendChild(li);
      });
      body.appendChild(ul);
    }

    const askBtn = $("articleAskBtn");
    if (askBtn) {
      const topicParam = entry.slug.replace(/-/g, "_");
      askBtn.href = "../index.html?app=1&topic=" + encodeURIComponent(topicParam) + "&lang=en";
    }

    // Populate inline Table of Contents from any <h2> headings in the article
    const tocBox = $("tocBox");
    const tocList = $("tocList");
    if (tocBox && tocList) {
      const headings = [...body.querySelectorAll("h2")];
      if (headings.length) {
        tocList.innerHTML = "";
        headings.forEach((h, idx) => {
          if (!h.id) h.id = "section-" + (idx + 1);
          const li = document.createElement("li");
          const a = document.createElement("a");
          a.href = "#" + h.id;
          a.textContent = h.textContent;
          li.appendChild(a);
          tocList.appendChild(li);
        });
        tocBox.hidden = false;
      }
    }
  } else {
    const p = document.createElement("p");
    p.className = "note";
    p.textContent = "Script prepared for recording. Audio will be published after production.";
    body.appendChild(p);
  }

  document.querySelectorAll("[data-lang]").forEach((a) => { a.hidden = true; });
  if ($("back")) {
    $("back").href = "./?topic=all";
    if (type !== "article") {
      $("back").href = "./";
      $("back").textContent = "← Podcast";
    }
  }
})();
