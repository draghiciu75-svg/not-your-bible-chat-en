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

  const v = entry[type].en;
  const $ = (id) => document.getElementById(id);
  document.documentElement.lang = "en";
  document.title = v.title + " | Not Your Bible Chat";
  $("title").textContent = v.title;
  $("dek").textContent = v.dek;
  $("kind").textContent = type === "article" ? "Blog" : "Podcast";
  $("readtime").textContent = type === "article" ? "5 min read" : "Editorial script";
  const dateEl = $("pubdate");
  if (dateEl && entry.date) dateEl.textContent = entry.date;

  const body = $("bodycopy");
  body.innerHTML = "";
  const items = type === "article" ? (v.paras || []) : (v.script || []);
  items.forEach((t) => {
    const p = document.createElement("p");
    p.textContent = t;
    body.appendChild(p);
  });

  if (type === "article") {
    if (Array.isArray(v.refs) && v.refs.length) {
      const h = document.createElement("h2");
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
  } else {
    const p = document.createElement("p");
    p.className = "note";
    p.textContent = "Script prepared for recording. Audio will be published after production.";
    body.appendChild(p);
  }

  document.querySelectorAll("[data-lang]").forEach((a) => { a.hidden = true; });
  $("back").href = "./";
  $("back").textContent = type === "article" ? "← Blog" : "← Podcast";
})();
