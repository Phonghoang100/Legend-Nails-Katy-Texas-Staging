/* Ambient motion with a button that hides it. Nothing here runs under "reduce motion".
   Legend Nails: words rise, two rows drift, clips play while visible. The rest is in motion.css. */
(function () {
  "use strict";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var root = document.documentElement, KEY = document.body.dataset.key + "-motion", off = false;
  try { off = localStorage.getItem(KEY) === "off"; } catch (err) { /* storage blocked */ }
  var h = document.querySelector("h1 [data-words]");
  if (h && !h.children.length) { /* spaces stay between the words, so screen readers read a normal sentence */
    var words = h.textContent.trim().split(/\s+/); h.textContent = "";
    words.forEach(function (w, i) { var s = document.createElement("span"); s.className = "word"; s.style.setProperty("--i", i); s.textContent = w; h.append(s, " "); });
  }
  /* enough copies of the moving rows to fill the screen twice, so they loop without a gap; hidden from screen readers */
  document.querySelectorAll(".ticker ul, .reel__row, .rv__track").forEach(function (r) { var set = [].slice.call(r.children), half = Math.max(1, Math.ceil(Math.max(innerWidth, screen.width) / Math.max(1, r.scrollWidth))), n = 2 * half - 1; while (n--) set.forEach(function (c) { var d = c.cloneNode(true); d.classList.add("copy"); d.querySelectorAll("[role]").forEach(function (x) { x.removeAttribute("role"); x.removeAttribute("aria-label"); }); d.setAttribute("aria-hidden", "true"); if (d.alt) d.alt = ""; r.appendChild(d); }); });
  /* four-point sparkles from the salon's logo, on the dark areas only */
  document.querySelectorAll(".glow").forEach(function (g) {
    for (var i = 0; i < (innerWidth < 700 ? 8 : 16); i++) {
      var v = document.createElementNS("http://www.w3.org/2000/svg", "svg"); v.setAttribute("viewBox", "0 0 20 20"); v.setAttribute("aria-hidden", "true"); v.setAttribute("class", "twinkle"); v.innerHTML = '<path d="M10 0c.8 6 4 9.200 10 10-6 .8-9.200 4-10 10-.8-6-4-9.200-10-10 6-.8 9.200-4 10-10z"/>';
      v.style.cssText = "--s:" + (10 + Math.random() * 20).toFixed(0) + "px;--x:" + (2 + Math.random() * 95).toFixed(1) + "%;--y:" + (4 + Math.random() * 90).toFixed(1) + "%;--d:" + (3 + Math.random() * 3.5).toFixed(1) + "s;--w:-" + (Math.random() * 6).toFixed(1) + "s"; g.appendChild(v);
    }
  });
  /* the rating counts up and the stars fill when they come into view */
  document.querySelectorAll("[data-score]").forEach(function (box) {
    var num = box.querySelector(".rv__num"), end = +box.dataset.score; if (off || !("IntersectionObserver" in window)) { box.classList.add("on"); return; }
    var seenOnce = new IntersectionObserver(function (es) { if (!es[0].isIntersecting) return; seenOnce.disconnect(); box.classList.add("on"); var t0 = performance.now(); (function step(t) { var k = Math.min(1, Math.max(0, (t - t0) / 1500)); num.textContent = (end * (1 - Math.pow(1 - k, 3))).toFixed(1); if (k < 1) requestAnimationFrame(step); })(t0); }, { threshold: .4 }); seenOnce.observe(box);
  });
  /* short silent clips play only while on screen and only if motion is wanted */
  var clips = [].slice.call(document.querySelectorAll("video[data-play]")), seen = new Set();
  function clip() { clips.forEach(function (v) { if (!off && seen.has(v)) { var p = v.play(); if (p) p.catch(function () {}); } else v.pause(); }); }
  if ("IntersectionObserver" in window) { var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) seen.add(x.target); else seen.delete(x.target); }); clip(); }, { threshold: .2 }); clips.forEach(function (v) { io.observe(v); }); }
  var b = document.createElement("button"); b.type = "button"; b.className = "motion-btn";
  b.innerHTML = '<svg class="pause" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z"/></svg><svg class="play" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l10 6-10 6z"/></svg>';
  function apply() { root.classList.toggle("motion-off", off); b.setAttribute("aria-label", off ? "Show animations" : "Hide animations"); clip(); }
  b.addEventListener("click", function () { off = !off; try { localStorage.setItem(KEY, off ? "off" : "on"); } catch (err) { /* storage blocked */ } apply(); });
  document.body.appendChild(b); apply();
})();
