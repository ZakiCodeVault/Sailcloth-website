(function () {
  "use strict";

  const P = window.SAILCLOTH_PRODUCTS;
    const CFG = window.SAILCLOTH_CONFIG;
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const byId = (id) => P.find((p) => p.id === id);
  const goTo = (sel) => $(sel).scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });

  /* ---------- Navegación ---------- */
  const nav = $("#nav");
  const toggle = $("#navToggle");
  const links = $("#navLinks");
  const onScroll = () => nav.classList.toggle("scrolled", scrollY > 30);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  const setMenu = (open) => { links.classList.toggle("open", open); toggle.setAttribute("aria-expanded", open); };
  toggle.addEventListener("click", () => setMenu(!links.classList.contains("open")));
  links.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Aviso breve ---------- */
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 3600);
  }

  /* ---------- Titular palabra por palabra ---------- */
  $$(".split").forEach((el) => {
    let i = 0;
    const wrap = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 1) return wrap(n);
      if (n.nodeType !== 3) return;
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach((w) => {
        if (!w.trim()) return frag.append(w);
        const outer = document.createElement("span");
        const inner = document.createElement("span");
        outer.className = "w";
        inner.textContent = w;
        inner.style.setProperty("--i", i++);
        outer.append(inner);
        frag.append(outer);
      });
      n.replaceWith(frag);
    });
    wrap(el);
  });

  /* ---------- Productos ---------- */
  $("#productList").innerHTML = P.map((p) => `
    <article class="card reveal">
      <figure class="card-media"><img src="${p.image}" alt="${esc(p.name)}" loading="lazy"${p.focus ? ` style="object-position:${p.focus}"` : ""} /></figure>
      <div class="card-body">
        <h3>${esc(p.name)}</h3>
        <div class="card-actions">
          <button type="button" class="btn btn-dark" data-book="${p.id}">Consultar fecha</button>
          <button type="button" class="link" data-view="${p.id}">Ver en 3D</button>
        </div>
      </div>
    </article>`).join("");

  document.addEventListener("click", (e) => {
    const view = e.target.closest("[data-view]");
    const book = e.target.closest("[data-book]");
    if (view) { goTo(`#pieza-${view.dataset.view}`); showModel(view.dataset.view); }
    if (book) { selectProduct(book.dataset.book); goTo("#reservar"); }
  });

  /* ---------- Animaciones al hacer scroll ---------- */
  const revealIO = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add("in");
    revealIO.unobserve(en.target);
  }), { threshold: 0.12 });
  $$(".reveal").forEach((el) => revealIO.observe(el));

  // Fotos con cortina: se observa el contenedor porque un elemento con
  // clip-path cerrado no cuenta como visible para IntersectionObserver.
  const wipeIO = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (!en.isIntersecting) return;
    $$(":scope > .wipe", en.target).forEach((w) => w.classList.add("in"));
    wipeIO.unobserve(en.target);
  }), { threshold: 0.08 });
  new Set($$(".wipe").map((w) => w.parentElement)).forEach((el) => wipeIO.observe(el));

  // Movimiento suave de la foto principal
  const parallaxEls = $$("[data-parallax]");
  if (!reduceMotion && parallaxEls.length) {
    let ticking = false;
    const update = () => {
      parallaxEls.forEach((el) => {
        const r = el.getBoundingClientRect();
        const offset = (r.top + r.height / 2 - innerHeight / 2) * parseFloat(el.dataset.parallax);
        el.style.translate = `0 ${offset.toFixed(1)}px`;
      });
      ticking = false;
    };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* ---------- Visor de fotos ---------- */
  const lightbox = $("#lightbox");
  $("#mosaic").addEventListener("click", (e) => {
    const fig = e.target.closest("figure");
    if (!fig) return;
    const img = $("img", fig);
    $("#lbImg").src = img.src;
    $("#lbImg").alt = img.alt;
    $("#lbCap").textContent = $("figcaption", fig)?.textContent || "";
    lightbox.showModal();
  });
  $("#lbClose").addEventListener("click", () => lightbox.close());
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox) lightbox.close(); });

  /* ---------- Vista 3D: vitrina que gira sola ---------- */
  const vitrina = $("#vitrina");
  vitrina.innerHTML = P.map((p, i) => `
    <article class="pieza reveal" id="pieza-${p.id}" style="--d:${i * 0.12}s">
      <div class="pieza-stage">
        <model-viewer src="${p.model}" poster="${p.poster}" alt="Modelo 3D de ${esc(p.name)} girando"
          auto-rotate auto-rotate-delay="0" rotation-per-second="18deg" interaction-prompt="none"
          camera-orbit="30deg 80deg auto" field-of-view="22deg" disable-zoom disable-pan
          shadow-intensity="1" shadow-softness="1" exposure="1.4" tone-mapping="neutral" environment-image="legacy"
          loading="lazy" reveal="auto"></model-viewer>
      </div>
      <h3>${esc(p.name)}</h3>
      <button type="button" class="link" data-book="${p.id}">Consultar fecha</button>
    </article>`).join("");
  $$(".pieza", vitrina).forEach((el) => revealIO.observe(el));

  function showModel(id) {
    const el = $(`#pieza-${id}`);
    if (!el) return;
    el.classList.remove("flash");
    void el.offsetWidth;
    el.classList.add("flash");
  }

  /* ---------- Calendario (todas las fechas disponibles) ---------- */
  const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const todayIso = iso(today);
  const maxDate = new Date(today.getFullYear(), today.getMonth() + CFG.monthsAhead, 0, 12);
  const state = { product: P[0].id, month: new Date(today.getFullYear(), today.getMonth(), 1, 12), start: null, end: null };
  const qtyInput = $("#bkQty");
  const product = () => byId(state.product);
  const qty = () => Math.max(1, parseInt(qtyInput.value, 10) || 1);
  const fmt = (k, year) => { const d = new Date(k + "T12:00:00"); return `${d.getDate()} de ${MONTHS[d.getMonth()]}${year ? ` de ${d.getFullYear()}` : ""}`; };
  const fmtRange = (a, b) => (a === b ? `el ${fmt(a, true)}` : `del ${fmt(a)} al ${fmt(b, true)}`);

  const pills = $("#productPills");
  pills.innerHTML = P.map((p) => `<button type="button" role="radio" data-pill="${p.id}" aria-checked="false">${esc(p.name)}</button>`).join("");
  pills.addEventListener("click", (e) => { const b = e.target.closest("[data-pill]"); if (b) selectProduct(b.dataset.pill); });

  function selectProduct(id) {
    state.product = id;
    $$("button", pills).forEach((b) => b.setAttribute("aria-checked", b.dataset.pill === id));
    const units = product().units;
    $("#qtyField").hidden = units < 2;
    qtyInput.max = units;
    if (qty() > units) qtyInput.value = units;
    renderCalendar();
    renderStatus();
  }

  function renderCalendar() {
    const m = state.month;
    $("#calTitle").textContent = `${MONTHS[m.getMonth()]} ${m.getFullYear()}`;
    $("#calPrev").disabled = m.getFullYear() === today.getFullYear() && m.getMonth() === today.getMonth();
    $("#calNext").disabled = new Date(m.getFullYear(), m.getMonth() + 1, 1) > maxDate;
    const lead = (m.getDay() + 6) % 7; // semana inicia en lunes
    const days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    const lo = state.start;
    const hi = state.end || state.start;
    let html = '<span class="day empty"></span>'.repeat(lead);
    for (let d = 1; d <= days; d++) {
      const date = new Date(m.getFullYear(), m.getMonth(), d, 12);
      const key = iso(date);
      const out = key < todayIso || date > maxDate;
      const cls = ["day"];
      if (key === todayIso) cls.push("today");
      if (lo && key >= lo && key <= hi) cls.push(key === lo || key === hi ? "sel" : "in-range");
      html += `<button type="button" class="${cls.join(" ")}" data-day="${key}" aria-label="${d} de ${MONTHS[m.getMonth()]}"${out ? " disabled" : ""}>${d}</button>`;
    }
    $("#calDays").innerHTML = html;
  }

  $("#calDays").addEventListener("click", (e) => {
    const b = e.target.closest("[data-day]");
    if (!b || b.disabled) return;
    const k = b.dataset.day;
    if (!state.start || state.end || k < state.start) { state.start = k; state.end = null; }
    else state.end = k;
    renderCalendar();
    renderStatus();
  });
  $("#calPrev").addEventListener("click", () => { state.month.setMonth(state.month.getMonth() - 1); renderCalendar(); });
  $("#calNext").addEventListener("click", () => { state.month.setMonth(state.month.getMonth() + 1); renderCalendar(); });

  function renderStatus() {
    const box = $("#availability");
    const name = esc(product().name);
    box.className = "status";
    if (!state.start) {
      box.innerHTML = `<p><strong>${name}</strong>Elige en el calendario el día de tu evento.</p>`;
    } else {
      box.classList.add("ok");
      box.innerHTML = `<p><strong>Disponible</strong>${name} ${fmtRange(state.start, state.end || state.start)}.</p>`;
    }
    renderWhatsApp();
  }

  /* ---------- Botones de WhatsApp con el mensaje ya escrito ---------- */
  const waIcon = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.6-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 2C6.5 2 2 6.5 2 12c0 1.8.5 3.5 1.3 4.9L2 22l5.2-1.4c1.4.8 3 1.2 4.8 1.2 5.5 0 10-4.5 10-10S17.5 2 12 2z"/></svg>';
  const waBox = $("#waButtons");
  waBox.innerHTML = CFG.whatsapp.map((w, i) => `
    <a class="btn ${i === 0 ? "btn-dark" : "btn-outline"} btn-block wa-btn" data-wa="${w.number}" target="_blank" rel="noopener">
      ${waIcon}<span>${esc(w.label)} · ${esc(w.display)}</span>
    </a>`).join("");

  function waMessage() {
    const p = product();
    const guests = $("#bkGuests").value;
    const place = $("#bkPlace").value.trim();
    const lines = [
      "Hola Sailcloth, quiero reservar:",
      `• Producto: ${p.name}${p.units > 1 && qty() > 1 ? ` (x${qty()})` : ""}`,
      `• Fecha: ${state.start ? fmtRange(state.start, state.end || state.start) : "por definir"}`,
      `• Evento: ${$("#bkType").value}${guests ? ` · ${guests} invitados` : ""}`,
    ];
    if (place) lines.push(`• Lugar: ${place}`);
    return lines.join("\n");
  }

  function renderWhatsApp() {
    const text = encodeURIComponent(waMessage());
    $$("[data-wa]", waBox).forEach((a) => { a.href = `https://wa.me/${a.dataset.wa}?text=${text}`; });
  }
  ["#bkType", "#bkPlace", "#bkGuests", "#bkQty"].forEach((sel) => $(sel).addEventListener("input", renderWhatsApp));

  selectProduct(state.product);
})();
