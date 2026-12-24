/* Let’s Talk About the Soul — Blog Index, Featured Hero, Topic Filters,
   Related Notes, Search Modal & Live Substack Subscribe */
(function () {
  "use strict";

  const PAGE_SIZE = 9;
  const SUBSTACK_URL = "https://dandraghiciu.substack.com";
  const AUTHOR_NAME = "Constantin Daniel Ziegler";

  const TOPICS = [
    { key: "all", label: "All" },
    { key: "reading", label: "Reading" },
    { key: "practice", label: "Practice" },
    { key: "doubt", label: "Doubt" },
    { key: "community", label: "Community" },
    { key: "the-chat", label: "The chat" }
  ];

  const SLUG_META = {
    "church-hurt": { topic: "community", label: "Community", image: "../img/editorial/healing.webp", date: "December 14, 2026" },
    "anxiety-and-peace": { topic: "practice", label: "Practice", image: "../img/editorial/ocean.webp", date: "December 14, 2026" },
    "when-god-seems-silent": { topic: "doubt", label: "Doubt", image: "../img/editorial/stars.webp", date: "December 14, 2026" },
    "doubt-and-faith": { topic: "doubt", label: "Doubt", image: "../img/editorial/mountain.webp", date: "December 14, 2026" },
    "grief-and-loss": { topic: "reading", label: "Reading", image: "../img/editorial/rain.webp", date: "December 14, 2026" },
    "forgiveness-and-boundaries": { topic: "practice", label: "Practice", image: "../img/editorial/sunrise.webp", date: "December 14, 2026" }
  };

  const FALLBACK_IMAGES = [
    "../img/editorial/bible.webp",
    "../img/editorial/library.webp",
    "../img/editorial/morning.webp",
    "../img/editorial/journal.webp",
    "../img/editorial/forest.webp",
    "../img/editorial/books.webp"
  ];

  function normalizeTopicKey(raw) {
    const s = String(raw || "").toLowerCase().trim().replace(/[\s_]+/g, "-");
    if (!s || s === "all") return "all";
    if (s === "chat" || s === "the-chat" || s === "thechat") return "the-chat";
    if (TOPICS.some((t) => t.key === s)) return s;
    return s;
  }

  function topicLabelFor(key) {
    const found = TOPICS.find((t) => t.key === key);
    return found ? found.label : (key ? key.charAt(0).toUpperCase() + key.slice(1) : "Reading");
  }

  function estimateReadTime(paras, dek) {
    const text = [dek || "", ...(Array.isArray(paras) ? paras : [])].join(" ").trim();
    const words = text ? text.split(/\s+/).length : 0;
    const mins = Math.max(2, Math.ceil(words / 200));
    return `${mins} min read`;
  }

  function imageForItem(item, idx) {
    if (item.image) return item.image;
    if (SLUG_META[item.slug]?.image) return SLUG_META[item.slug].image;
    return FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length];
  }

  // Mobile nav toggle
  const menuBtn = document.getElementById("bMenuBtn");
  const subnav = document.getElementById("bSubnav");
  if (menuBtn && subnav) {
    menuBtn.addEventListener("click", () => {
      const open = subnav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
  }

  // Live Substack Subscribe Form (opens Substack with pre-filled email — never a fake local list)
  const newsForm = document.getElementById("bNewsForm");
  const newsEmail = document.getElementById("bNewsEmail");
  const newsBtn = document.getElementById("bNewsBtn");
  const newsStatus = document.getElementById("bNewsStatus");
  if (newsForm && newsEmail && newsBtn) {
    const syncBtn = () => {
      const v = newsEmail.value.trim();
      newsBtn.disabled = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    };
    newsEmail.addEventListener("input", syncBtn);
    syncBtn();

    newsForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = newsEmail.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;
      const targetUrl = SUBSTACK_URL + "/subscribe?email=" + encodeURIComponent(email);
      window.open(targetUrl, "_blank", "noopener,noreferrer");
      newsForm.reset();
      syncBtn();
      if (newsStatus) newsStatus.textContent = "Opening Substack to complete your subscription…";
    });
  }

  async function loadAllArticles() {
    let localArts = [];
    let remoteArts = [];
    try { localArts = JSON.parse(localStorage.getItem("nybc_custom_articles") || "[]") || []; } catch (_) {}
    if (location.protocol.startsWith("http")) {
      try {
        const r = await fetch("../cloud-content.json?v=" + Date.now(), { cache: "no-store" });
        if (r.ok) {
          const d = await r.json();
          if (Array.isArray(d.articles)) remoteArts = d.articles;
        }
      } catch (_) {}
    }

    const seen = new Set();
    const items = [];

    const pushItem = (raw, idx) => {
      if (!raw || !raw.slug || seen.has(raw.slug)) return;
      seen.add(raw.slug);
      const fallback = SLUG_META[raw.slug] || { topic: "reading", label: "Reading", date: "December 14, 2026" };
      const topicKey = normalizeTopicKey(raw.category || raw.topic || fallback.topic);
      const paras = raw.paras || raw.article?.en?.paras || [];
      const dek = raw.dek || raw.article?.en?.dek || "";
      items.push({
        slug: raw.slug,
        title: raw.title || raw.article?.en?.title || raw.slug,
        dek,
        paras,
        topicKey: topicKey === "all" ? "reading" : topicKey,
        topicLabel: raw.categoryLabel || topicLabelFor(topicKey === "all" ? "reading" : topicKey),
        date: raw.date || fallback.date || "December 14, 2026",
        readTime: raw.readTime || estimateReadTime(paras, dek),
        author: raw.author || AUTHOR_NAME,
        image: imageForItem(raw, idx)
      });
    };

    [...localArts, ...remoteArts].forEach((a, i) => pushItem(a, i));
    (window.NYBC_EDITORIAL_DATA || []).forEach((x, i) => pushItem(x, items.length + i));
    return items;
  }

  function buildCard(item, eager) {
    const href = "article.html?slug=" + encodeURIComponent(item.slug);
    const a = document.createElement("a");
    a.className = "b-card";
    a.href = href;

    const media = document.createElement("div");
    media.className = "b-card-media";
    const img = document.createElement("img");
    img.src = item.image;
    img.alt = item.title;
    img.loading = eager ? "eager" : "lazy";
    img.width = 340;
    img.height = 196;
    media.appendChild(img);

    const body = document.createElement("div");
    body.className = "b-card-body";

    const meta = document.createElement("div");
    meta.className = "b-meta-row";
    const cat = document.createElement("span");
    cat.className = "b-cat-pill";
    cat.textContent = item.topicLabel;
    const dateSpan = document.createElement("span");
    dateSpan.textContent = `${item.date} · ${item.readTime}`;
    meta.append(cat, dateSpan);

    const h3 = document.createElement("h3");
    h3.className = "b-card-title";
    h3.textContent = item.title;

    const p = document.createElement("p");
    p.className = "b-card-dek";
    p.textContent = item.dek;

    body.append(meta, h3, p);

    const foot = document.createElement("div");
    foot.className = "b-card-foot";
    const author = document.createElement("span");
    author.textContent = item.author;
    const more = document.createElement("span");
    more.className = "b-card-more";
    more.textContent = "Read →";
    foot.append(author, more);

    a.append(media, body, foot);
    return a;
  }

  // Search modal
  function wireSearchModal(allItems) {
    const backdrop = document.getElementById("bSearchBackdrop");
    const openBtn = document.getElementById("bSearchOpen");
    const closeBtn = document.getElementById("bSearchClose");
    const form = document.getElementById("bSearchForm");
    const input = document.getElementById("bSearchInput");
    const resultsEl = document.getElementById("bSearchResults");
    if (!backdrop || !openBtn || !input || !resultsEl) return;

    const renderMatches = (query) => {
      const q = String(query || "").toLowerCase().trim();
      const hits = q
        ? allItems.filter((it) => (it.title + " " + it.dek + " " + it.topicLabel + " " + it.slug).toLowerCase().includes(q))
        : allItems.slice(0, 6);
      resultsEl.innerHTML = "";
      if (!hits.length) {
        const p = document.createElement("p");
        p.style.cssText = "margin:8px 0;color:#6b7280;font-size:0.9rem;";
        p.textContent = "No matching notes found.";
        resultsEl.appendChild(p);
        return;
      }
      hits.forEach((it) => {
        const a = document.createElement("a");
        a.className = "b-modal-item";
        a.href = "article.html?slug=" + encodeURIComponent(it.slug);
        const st = document.createElement("strong");
        st.textContent = `${it.title}`;
        const sp = document.createElement("span");
        sp.textContent = `${it.topicLabel} · ${it.readTime} — ${it.dek}`;
        a.append(st, sp);
        resultsEl.appendChild(a);
      });
    };

    const openModal = () => {
      backdrop.classList.add("open");
      renderMatches(input.value);
      setTimeout(() => input.focus(), 30);
    };
    const closeModal = () => backdrop.classList.remove("open");

    openBtn.addEventListener("click", openModal);
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    backdrop.addEventListener("click", (e) => { if (e.target === backdrop) closeModal(); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && backdrop.classList.contains("open")) closeModal();
    });
    input.addEventListener("input", () => renderMatches(input.value));
    if (form) form.addEventListener("submit", (e) => { e.preventDefault(); renderMatches(input.value); });
  }

  // Render Related Notes on article.html
  function renderRelatedNotes(allItems) {
    const grid = document.getElementById("bRelatedGrid");
    const sec = document.getElementById("bRelatedSec");
    if (!grid || !sec) return;
    const params = new URLSearchParams(location.search);
    const curSlug = params.get("slug") || (allItems[0] && allItems[0].slug);
    const current = allItems.find((x) => x.slug === curSlug) || allItems[0];
    if (!current) return;

    const others = allItems.filter((x) => x.slug !== current.slug);
    const sameTopic = others.filter((x) => x.topicKey === current.topicKey);
    const rest = others.filter((x) => x.topicKey !== current.topicKey);
    const picked = [...sameTopic, ...rest].slice(0, 3);
    if (!picked.length) return;

    grid.innerHTML = "";
    picked.forEach((item) => grid.appendChild(buildCard(item, false)));
    sec.hidden = false;
  }

  // Boot index + article helpers
  (async () => {
    const allItems = await loadAllArticles();
    wireSearchModal(allItems);
    renderRelatedNotes(allItems);

    const featuredEl = document.getElementById("bFeatured");
    const filtersEl = document.getElementById("bFilters");
    const gridEl = document.getElementById("bCardsGrid");
    if (!gridEl) return;

    const params = new URLSearchParams(location.search);
    let activeTopic = normalizeTopicKey(params.get("topic") || "all");
    let currentPage = Math.max(1, parseInt(params.get("page") || "1", 10) || 1);

    const prevBtn = document.getElementById("bPagePrev");
    const nextBtn = document.getElementById("bPageNext");
    const pageInput = document.getElementById("bPageInput");
    const pageTotal = document.getElementById("bPageTotal");

    function renderFeatured(item) {
      if (!featuredEl) return;
      if (!item) {
        featuredEl.hidden = true;
        return;
      }
      featuredEl.hidden = false;
      const href = "article.html?slug=" + encodeURIComponent(item.slug);
      featuredEl.innerHTML = "";

      const media = document.createElement("a");
      media.className = "b-featured-media";
      media.href = href;
      const img = document.createElement("img");
      img.src = item.image;
      img.alt = item.title;
      img.width = 560;
      img.height = 320;
      media.appendChild(img);

      const body = document.createElement("div");
      body.className = "b-featured-body";

      const meta = document.createElement("div");
      meta.className = "b-meta-row";
      const cat = document.createElement("span");
      cat.className = "b-cat-pill";
      cat.textContent = item.topicLabel;
      const info = document.createElement("span");
      info.textContent = `${item.date} · ${item.readTime}`;
      meta.append(cat, info);

      const h2 = document.createElement("h2");
      h2.className = "b-featured-title";
      const tl = document.createElement("a");
      tl.href = href;
      tl.textContent = item.title;
      h2.appendChild(tl);

      const dek = document.createElement("p");
      dek.className = "b-featured-dek";
      dek.textContent = item.dek;

      const author = document.createElement("div");
      author.className = "b-featured-author";
      author.textContent = `By ${item.author}`;

      const cta = document.createElement("a");
      cta.className = "b-read-btn";
      cta.href = href;
      cta.textContent = "Read article →";

      body.append(meta, h2, dek, author, cta);
      featuredEl.append(media, body);
    }

    function renderFilters(matchCount) {
      if (!filtersEl) return;
      filtersEl.innerHTML = "";
      TOPICS.forEach((t) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "b-filter-pill" + (activeTopic === t.key ? " active" : "");
        btn.setAttribute("aria-pressed", String(activeTopic === t.key));
        btn.textContent = t.label;
        btn.addEventListener("click", () => {
          activeTopic = t.key;
          currentPage = 1;
          try {
            const nextUrl = new URL(location.href);
            nextUrl.searchParams.set("topic", t.key);
            nextUrl.searchParams.delete("page");
            history.replaceState(null, "", nextUrl.toString());
          } catch (_) {}
          renderView();
        });
        filtersEl.appendChild(btn);
      });

      const countSpan = document.createElement("span");
      countSpan.className = "b-filter-count";
      countSpan.textContent = `${matchCount} ${matchCount === 1 ? "note" : "notes"}`;
      filtersEl.appendChild(countSpan);
    }

    function renderView() {
      const filtered = activeTopic === "all"
        ? allItems
        : allItems.filter((it) => it.topicKey === activeTopic);

      renderFilters(filtered.length);

      // Show featured hero card on page 1 when viewing All
      let listForGrid = filtered;
      if (activeTopic === "all" && currentPage === 1 && filtered.length > 0) {
        renderFeatured(filtered[0]);
        listForGrid = filtered.slice(1);
      } else {
        renderFeatured(null);
      }

      const totalPages = Math.max(1, Math.ceil(listForGrid.length / PAGE_SIZE));
      currentPage = Math.min(totalPages, Math.max(1, currentPage));
      const start = (currentPage - 1) * PAGE_SIZE;
      const slice = listForGrid.slice(start, start + PAGE_SIZE);

      gridEl.innerHTML = "";
      if (!slice.length) {
        const empty = document.createElement("div");
        empty.className = "b-empty";
        const msg = document.createElement("div");
        msg.textContent = `No notes published under "${topicLabelFor(activeTopic)}" yet.`;
        const resetBtn = document.createElement("button");
        resetBtn.type = "button";
        resetBtn.textContent = "Show all notes";
        resetBtn.addEventListener("click", () => {
          activeTopic = "all";
          currentPage = 1;
          try {
            const nextUrl = new URL(location.href);
            nextUrl.searchParams.set("topic", "all");
            history.replaceState(null, "", nextUrl.toString());
          } catch (_) {}
          renderView();
        });
        empty.append(msg, resetBtn);
        gridEl.appendChild(empty);
      } else {
        slice.forEach((item, idx) => gridEl.appendChild(buildCard(item, idx < 3)));
      }

      if (pageInput) pageInput.value = String(currentPage);
      if (pageTotal) pageTotal.textContent = "of " + totalPages;
      if (prevBtn) prevBtn.disabled = currentPage <= 1;
      if (nextBtn) nextBtn.disabled = currentPage >= totalPages;
    }

    if (prevBtn) prevBtn.addEventListener("click", () => { currentPage -= 1; renderView(); window.scrollTo({ top: 0, behavior: "smooth" }); });
    if (nextBtn) nextBtn.addEventListener("click", () => { currentPage += 1; renderView(); window.scrollTo({ top: 0, behavior: "smooth" }); });
    if (pageInput) {
      pageInput.addEventListener("change", () => {
        const n = parseInt(pageInput.value, 10);
        if (Number.isFinite(n)) { currentPage = n; renderView(); }
        else pageInput.value = String(currentPage);
      });
    }

    renderView();
  })();
})();
