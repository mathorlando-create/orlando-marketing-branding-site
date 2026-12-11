/* Faixa "Quem confia no nosso trabalho" — carrossel de logos.
   Páginas = quantos logos cabem por vez (--per-view no CSS). Setas e pontos
   levam de página em página; avança sozinho a cada 4,5 s e para quando a
   pessoa passa o mouse, toca, foca com o teclado ou pede menos movimento. */
(function () {
  var root = document.querySelector("[data-trust-carousel]");
  if (!root) return;
  var viewport = root.querySelector(".trust-viewport");
  var items = Array.prototype.slice.call(root.querySelectorAll(".trust-item"));
  var prev = root.querySelector(".trust-prev");
  var next = root.querySelector(".trust-next");
  var dotsWrap = root.querySelector(".trust-dots");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var INTERVAL = 4500;
  var timer = null, paused = false, stopped = reduce, page = 0, pages = 1;

  function perView() {
    var v = parseFloat(getComputedStyle(root).getPropertyValue("--per-view"));
    return v > 0 ? v : 5;
  }
  function maxScroll() { return Math.max(0, viewport.scrollWidth - viewport.clientWidth); }
  function currentPage() {
    if (pages <= 1) return 0;
    if (viewport.scrollLeft >= maxScroll() - 2) return pages - 1;
    return Math.min(pages - 1, Math.round(viewport.scrollLeft / viewport.clientWidth));
  }
  function render() {
    page = currentPage();
    var dots = dotsWrap.children;
    for (var i = 0; i < dots.length; i++) dots[i].setAttribute("aria-current", i === page ? "true" : "false");
    prev.disabled = page === 0;
    next.disabled = page === pages - 1;
  }
  function goTo(p, smooth) {
    var target = Math.min(p * viewport.clientWidth, maxScroll());
    viewport.scrollTo({ left: target, behavior: (smooth && !reduce) ? "smooth" : "auto" });
  }
  function build() {
    pages = Math.max(1, Math.ceil(items.length / perView()));
    var many = pages > 1;
    prev.hidden = next.hidden = dotsWrap.hidden = !many;
    dotsWrap.innerHTML = "";
    for (var i = 0; i < pages; i++) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "trust-dot";
      b.setAttribute("aria-label", "Página " + (i + 1) + " de " + pages);
      (function (n) { b.addEventListener("click", function () { stopped = true; stop(); goTo(n, true); }); })(i);
      dotsWrap.appendChild(b);
    }
    render();
  }
  function tick() {
    if (paused || stopped || document.hidden || pages <= 1) return;
    goTo(page >= pages - 1 ? 0 : page + 1, true);
  }
  function start() { if (!timer && !stopped) timer = setInterval(tick, INTERVAL); }
  function stop() { clearInterval(timer); timer = null; }

  prev.addEventListener("click", function () { stopped = true; stop(); goTo(Math.max(0, page - 1), true); });
  next.addEventListener("click", function () { stopped = true; stop(); goTo(Math.min(pages - 1, page + 1), true); });
  viewport.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { e.preventDefault(); stopped = true; stop(); goTo(Math.min(pages - 1, page + 1), true); }
    if (e.key === "ArrowLeft") { e.preventDefault(); stopped = true; stop(); goTo(Math.max(0, page - 1), true); }
  });
  var raf = null;
  viewport.addEventListener("scroll", function () {
    if (raf) return;
    raf = requestAnimationFrame(function () { raf = null; render(); });
  }, { passive: true });
  root.addEventListener("mouseenter", function () { paused = true; });
  root.addEventListener("mouseleave", function () { paused = false; });
  root.addEventListener("focusin", function () { paused = true; });
  root.addEventListener("focusout", function (e) { if (!root.contains(e.relatedTarget)) paused = false; });
  viewport.addEventListener("touchstart", function () { stopped = true; stop(); }, { passive: true });

  var lastPer = perView();
  window.addEventListener("resize", function () {
    var pv = perView();
    if (pv !== lastPer) { lastPer = pv; build(); goTo(0, false); } else { render(); }
  });
  build();
  start();
})();
