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
    "church-hurt": { topic: "community", label: "Community", image: "../img/editorial/healing.webp", date: "December 14, 2026" },
    "anxiety-and-peace": { topic: "practice", label: "Practice", image: "../img/editorial/ocean.webp", date: "December 14, 2026" },
    "when-god-seems-silent": { topic: "doubt", label: "Doubt", image: "../img/editorial/stars.webp", date: "December 14, 2026" },
    "doubt-and-faith": { topic: "doubt", label: "Doubt", image: "../img/editorial/mountain.webp", date: "December 14, 2026" },
    "grief-and-loss": { topic: "reading", label: "Reading", image: "../img/editorial/rain.webp", date: "December 14, 2026" },
    "forgiveness-and-boundaries": { topic: "practice", label: "Practice", image: "../img/editorial/sunrise.webp", date: "December 14, 2026" }
  };

  const v = entry[type].en;
  const meta = SLUG_META[entry.slug] || { topic: "reading", label: "Reading", image: "../img/editorial/bible.webp", date: "December 14, 2026" };
  const $ = (id) => document.getElementById(id);
  document.documentElement.lang = "en";
  document.title = v.title + " | Not Your Bible Chat";
  if ($("title")) $("title").textContent = v.title;
  if ($("dek")) $("dek").textContent = v.dek;
  if ($("crumbTitle")) $("crumbTitle").textContent = v.title;
  if ($("kind")) $("kind").textContent = type === "article" ? "Blog" : "Podcast";
  const items = type === "article" ? (v.paras || []) : (v.script || []);
  const wordCount = [v.dek || "", ...items].join(" ").trim().split(/\s+/).filter(Boolean).length;
  const estMins = Math.max(2, Math.ceil(wordCount / 200));
  if ($("readtime")) $("readtime").textContent = type === "article" ? `${estMins} min read` : "Editorial script";
  const dateEl = $("pubdate");
  if (dateEl) dateEl.textContent = entry.date || meta.date;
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
  items.forEach((t) => {
    const p = document.createElement("p");
    p.textContent = t;
    body.appendChild(p);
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
