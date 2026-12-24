// Like, share and comment under each verse card.
// Likes stay on the visitor's device (no public counter). Comments are sent privately via Formspree.
(function () {
  "use strict";
  var ENDPOINT = "https://formspree.io/f/mrpkerqd";
  var KEY = "nybc_verse_likes";
  function likes() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) { return {}; } }
  // Verse of the day: rotates through the cards below, by the visitor's local date.
  var grid = document.querySelector(".nybc-verse-grid");
  if (grid) {
    var cards = grid.querySelectorAll(".nybc-verse[data-verse]");
    if (cards.length) {
      var now = new Date();
      var day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
      var today = cards[day % cards.length].cloneNode(true);
      today.id = "verse-of-day";
      today.dataset.verse = "day-" + day;
      today.classList.add("nybc-verse-today");
      today.querySelector(".nybc-verse-tag").textContent =
        "Verse of the day · " + now.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
      grid.parentNode.insertBefore(today, grid);
    }
  }

  document.querySelectorAll(".nybc-verse[data-verse]").forEach(function (card) {
    var id = card.dataset.verse;
    var ref = card.querySelector("cite").textContent;
    var like = card.querySelector("[data-like]");
    var share = card.querySelector("[data-share]");
    var toggle = card.querySelector("[data-comment]");
    var form = card.querySelector("form");
    var status = card.querySelector(".nybc-verse-status");

    function paint(on) {
      like.setAttribute("aria-pressed", on ? "true" : "false");
      like.textContent = on ? "♥ Liked" : "♡ Like";
    }
    paint(!!likes()[id]);
    like.addEventListener("click", function () {
      var all = likes();
      var on = like.getAttribute("aria-pressed") !== "true";
      if (on) all[id] = 1; else delete all[id];
      try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (_) {}
      paint(on);
    });

    share.addEventListener("click", function () {
      var url = location.origin + location.pathname + "#" + card.id;
      var text = card.querySelector("blockquote").textContent.trim() + " (" + ref + ")";
      if (navigator.share) {
        navigator.share({ title: "Let’s Talk About the Soul", text: text, url: url }).catch(function () {});
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(text + " " + url).then(
          function () { status.textContent = "Copied. Paste it anywhere."; },
          function () { status.textContent = url; });
      } else {
        status.textContent = url;
      }
    });

    toggle.addEventListener("click", function () {
      form.hidden = !form.hidden;
      toggle.setAttribute("aria-expanded", String(!form.hidden));
      if (!form.hidden) form.querySelector("textarea").focus();
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var data = new FormData(form);
      data.append("_subject", "Verse comment: " + ref);
      data.append("verse", ref);
      var btn = form.querySelector("button");
      btn.disabled = true;
      fetch(ENDPOINT, { method: "POST", body: data, headers: { Accept: "application/json" } })
        .then(function (r) {
          if (!r.ok) throw new Error("send");
          form.reset(); form.hidden = true; toggle.setAttribute("aria-expanded", "false");
          status.textContent = "Thank you. Your comment was sent to Constantin.";
        })
        .catch(function () { status.textContent = "Could not send. Please try again."; })
        .then(function () { btn.disabled = false; });
    });
  });
})();
