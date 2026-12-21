/* Not Your Bible Chat — Blog Index, Pagination, Search Modal & Newsletter */
(function () {
  "use strict";

  const PAGE_SIZE = 9;
  const FORMSPREE_ENDPOINT = "https://formspree.io/f/mrpkerqd";

  const SLUG_IMAGES = {
    "church-hurt": "../img/editorial/healing.webp",
    "anxiety-and-peace": "../img/editorial/ocean.webp",
    "when-god-seems-silent": "../img/editorial/stars.webp",
    "doubt-and-faith": "../img/editorial/mountain.webp",
    "grief-and-loss": "../img/editorial/rain.webp",
    "forgiveness-and-boundaries": "../img/editorial/sunrise.webp"
  };
  const FALLBACK_IMAGES = [
    "../img/editorial/bible.webp",
    "../img/editorial/library.webp",
    "../img/editorial/morning.webp",
    "../img/editorial/journal.webp",
    "../img/editorial/forest.webp",
    "../img/editorial/books.webp"
  ];

  function imageForSlug(slug, idx) {
    if (SLUG_IMAGES[slug]) return SLUG_IMAGES[slug];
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

  // Newsletter form (Formspree, disabled until valid email)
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

    newsForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = newsEmail.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;
      newsBtn.disabled = true;
      newsStatus.className = "b-news-status";
      newsStatus.textContent = "Subscribing…";
      try {
        const res = await fetch(FORMSPREE_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            _subject: '"Not your bible chat" — Blog newsletter signup',
            email,
            source: "Blog newsletter",
            page_url: location.href
          })
        });
        if (!res.ok) throw new Error("Formspree error");
        newsForm.reset();
        newsStatus.textContent = "Thank you — you are subscribed.";
      } catch (_) {
        newsStatus.className = "b-news-status error";
        newsStatus.textContent = "Could not subscribe right now. Email draghiciu75@gmail.com.";
      } finally {
        syncBtn();
      }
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
    [...localArts, ...remoteArts].forEach((a) => {
      if (!a || !a.slug || seen.has(a.slug)) return;
      seen.add(a.slug);
      items.push({
        slug: a.slug,
        title: a.title || a.slug,
        dek: a.dek || "",
        date: a.date || "December 14, 2026",
        image: a.image || ""
      });
    });
    (window.NYBC_EDITORIAL_DATA || []).forEach((x) => {
      if (!x || !x.slug || seen.has(x.slug)) return;
      seen.add(x.slug);
      items.push({
        slug: x.slug,
        title: x.article?.en?.title || x.slug,
        dek: x.article?.en?.dek || "",
        date: x.date || "December 14, 2026",
        image: x.image || ""
      });
    });
    return items;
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
        ? allItems.filter((it) => (it.title + " " + it.dek + " " + it.slug).toLowerCase().includes(q))
        : allItems.slice(0, 6);
      resultsEl.innerHTML = "";
      if (!hits.length) {
        const p = document.createElement("p");
        p.style.cssText = "margin:8px 0;color:#6b7280;font-size:0.9rem;";
        p.textContent = "No matching articles found.";
        resultsEl.appendChild(p);
        return;
      }
      hits.forEach((it) => {
        const a = document.createElement("a");
        a.className = "b-modal-item";
        a.href = "article.html?slug=" + encodeURIComponent(it.slug);
        const st = document.createElement("strong");
        st.textContent = it.title;
        const sp = document.createElement("span");
        sp.textContent = it.dek;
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

  // Feed rendering + pagination (only on blog/index.html)
  (async () => {
    const allItems = await loadAllArticles();
    wireSearchModal(allItems);

    const feedEl = document.getElementById("bFeed");
    if (!feedEl) return;

    const params = new URLSearchParams(location.search);
    const rawTopic = (params.get("topic") || "").toLowerCase().trim();
    let filtered = allItems;
    if (rawTopic && rawTopic !== "all") {
      const norm = rawTopic.replace(/_/g, "-");
      const matches = allItems.filter((it) =>
        it.slug.toLowerCase().includes(norm) ||
        (it.title + " " + it.dek).toLowerCase().includes(rawTopic.replace(/[_-]/g, " "))
      );
      filtered = matches;
      const topicBar = document.getElementById("bTopicBar");
      const topicLbl = document.getElementById("bTopicLbl");
      if (topicBar && topicLbl) {
        topicLbl.textContent = `Showing articles for topic: "${rawTopic}" (${filtered.length})`;
        topicBar.classList.add("open");
      }
    }

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    let currentPage = Math.min(totalPages, Math.max(1, parseInt(params.get("page") || "1", 10) || 1));

    const prevBtn = document.getElementById("bPagePrev");
    const nextBtn = document.getElementById("bPageNext");
    const pageInput = document.getElementById("bPageInput");
    const pageTotal = document.getElementById("bPageTotal");

    const calSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>';

    function renderPage(pageNum) {
      currentPage = Math.min(totalPages, Math.max(1, pageNum));
      feedEl.innerHTML = "";
      const start = (currentPage - 1) * PAGE_SIZE;
      const slice = filtered.slice(start, start + PAGE_SIZE);

      if (!slice.length) {
        const empty = document.createElement("div");
        empty.className = "b-empty";
        empty.textContent = "No articles found for this topic yet.";
        feedEl.appendChild(empty);
      } else {
        slice.forEach((item, idx) => {
          const href = "article.html?slug=" + encodeURIComponent(item.slug);
          const art = document.createElement("article");
          art.className = "b-post";

          const mediaLink = document.createElement("a");
          mediaLink.className = "b-post-media";
          mediaLink.href = href;
          const img = document.createElement("img");
          img.src = item.image || imageForSlug(item.slug, start + idx);
          img.alt = item.title;
          img.loading = idx < 2 ? "eager" : "lazy";
          img.width = 350;
          img.height = 250;
          mediaLink.appendChild(img);

          const body = document.createElement("div");
          body.className = "b-post-body";

          const dateRow = document.createElement("div");
          dateRow.className = "b-post-date";
          dateRow.innerHTML = calSvg;
          const dateSpan = document.createElement("span");
          dateSpan.textContent = "Published on · " + item.date;
          dateRow.appendChild(dateSpan);

          const h2 = document.createElement("h2");
          h2.className = "b-post-title";
          const titleLink = document.createElement("a");
          titleLink.href = href;
          titleLink.textContent = item.title;
          h2.appendChild(titleLink);

          const p = document.createElement("p");
          p.className = "b-post-excerpt";
          p.textContent = item.dek;

          const cta = document.createElement("a");
          cta.className = "b-read-btn";
          cta.href = href;
          cta.textContent = "Read More";

          body.append(dateRow, h2, p, cta);
          art.append(mediaLink, body);
          feedEl.appendChild(art);
        });
      }

      if (pageInput) pageInput.value = String(currentPage);
      if (pageTotal) pageTotal.textContent = "of " + totalPages;
      if (prevBtn) prevBtn.disabled = currentPage <= 1;
      if (nextBtn) nextBtn.disabled = currentPage >= totalPages;
    }

    if (prevBtn) prevBtn.addEventListener("click", () => { renderPage(currentPage - 1); window.scrollTo({ top: 0, behavior: "smooth" }); });
    if (nextBtn) nextBtn.addEventListener("click", () => { renderPage(currentPage + 1); window.scrollTo({ top: 0, behavior: "smooth" }); });
    if (pageInput) {
      pageInput.addEventListener("change", () => {
        const n = parseInt(pageInput.value, 10);
        if (Number.isFinite(n)) renderPage(n);
        else pageInput.value = String(currentPage);
      });
    }

    renderPage(currentPage);
  })();
})();
