(function () {
  "use strict";

  const P = window.SAILCLOTH_PRODUCTS;
  const S = window.SailclothStore;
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
        <p>${esc(p.description)}</p>
        <ul class="specs">${p.specs.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
        <div class="card-actions">
          <button type="button" class="btn btn-dark" data-book="${p.id}">Consultar fecha</button>
          <button type="button" class="link" data-view="${p.id}">Ver en 3D</button>
        </div>
      </div>
    </article>`).join("");

  document.addEventListener("click", (e) => {
    const view = e.target.closest("[data-view]");
    const book = e.target.closest("[data-book]");
    if (view) { showModel(view.dataset.view); goTo("#showroom"); }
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

  /* ---------- Vista 3D ---------- */
  const viewer = $("#viewer");
  const tabs = $("#viewerTabs");
  let currentModel = "carpa-elegante";
  tabs.innerHTML = P.map((p) => `<button type="button" role="tab" data-model="${p.id}" aria-selected="false">${esc(p.short)}</button>`).join("");
  tabs.addEventListener("click", (e) => { const b = e.target.closest("[data-model]"); if (b) showModel(b.dataset.model); });

  function showModel(id) {
    const p = byId(id);
    if (!p) return;
    currentModel = id;
    $$("button", tabs).forEach((b) => b.setAttribute("aria-selected", b.dataset.model === id));
    viewer.src = p.model;
    viewer.alt = `Modelo 3D de ${p.name}`;
  }
  viewer.addEventListener("progress", (e) => {
    const bar = $("#stageProgress");
    const k = e.detail.totalProgress;
    bar.style.width = `${Math.round(k * 100)}%`;
    bar.style.opacity = k >= 1 ? 0 : 1;
  });
  viewer.addEventListener("error", () => toast("No se pudo cargar el modelo 3D."));
  $("#viewerBook").addEventListener("click", () => { selectProduct(currentModel); goTo("#reservar"); });
  $("#viewerSpin").addEventListener("click", (e) => {
    const on = !viewer.autoRotate;
    viewer.autoRotate = on;
    e.currentTarget.textContent = on ? "Pausar giro" : "Girar";
    e.currentTarget.setAttribute("aria-pressed", on);
  });
  showModel(currentModel);

  /* ---------- Calendario y disponibilidad ---------- */
  const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const todayIso = S.iso(today);
  const maxDate = new Date(today.getFullYear(), today.getMonth() + CFG.monthsAhead, 0, 12);
  const state = { product: P[0].id, month: new Date(today.getFullYear(), today.getMonth(), 1, 12), usage: {}, start: null, end: null };
  const qtyInput = $("#bkQty");
  const product = () => byId(state.product);
  const freeUnits = (day) => product().units - (state.usage[day] || 0);
  const qty = () => Math.max(1, parseInt(qtyInput.value, 10) || 1);
  const fmt = (k) => { const d = new Date(k + "T12:00:00"); return `${d.getDate()} de ${MONTHS[d.getMonth()]}`; };
  const fmtRange = (a, b) => (a === b ? `el ${fmt(a)}` : `del ${fmt(a)} al ${fmt(b)}`);

  const pills = $("#productPills");
  pills.innerHTML = P.map((p) => `<button type="button" role="radio" data-pill="${p.id}" aria-checked="false">${esc(p.name)}</button>`).join("");
  pills.addEventListener("click", (e) => { const b = e.target.closest("[data-pill]"); if (b) selectProduct(b.dataset.pill); });

  async function selectProduct(id) {
    state.product = id;
    state.start = state.end = null;
    $$("button", pills).forEach((b) => b.setAttribute("aria-checked", b.dataset.pill === id));
    // El campo de unidades solo tiene sentido si hay más de una
    const units = product().units;
    $("#qtyField").hidden = units < 2;
    qtyInput.max = units;
    if (qty() > units) qtyInput.value = units;
    await loadUsage();
  }

  async function loadUsage() {
    try {
      state.usage = S.usageByDay(await S.listBookings(state.product));
    } catch (_) {
      state.usage = {};
      toast("No pudimos cargar la disponibilidad.");
    }
    renderCalendar();
    renderStatus();
  }

  function renderCalendar() {
    const m = state.month;
    const units = product().units;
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
      const key = S.iso(date);
      const free = freeUnits(key);
      const out = key < todayIso || date > maxDate;
      const cls = ["day"];
      if (free <= 0) cls.push("busy");
      else if (free < units) cls.push("few");
      if (key === todayIso) cls.push("today");
      if (lo && key >= lo && key <= hi) cls.push(key === lo || key === hi ? "sel" : "in-range");
      const label = `${d} de ${MONTHS[m.getMonth()]}: ${free <= 0 ? "ocupado" : `${free} de ${units} libres`}`;
      html += `<button type="button" class="${cls.join(" ")}" data-day="${key}" aria-label="${label}"${out || free <= 0 ? " disabled" : ""}>${d}</button>`;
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
  qtyInput.addEventListener("input", renderStatus);

  /** Revisa el rango elegido día por día. */
  function checkRange() {
    const end = state.end || state.start;
    let minFree = Infinity;
    let conflict = null;
    for (let d = new Date(state.start + "T12:00:00"); S.iso(d) <= end; d = S.addDays(d, 1)) {
      const f = freeUnits(S.iso(d));
      minFree = Math.min(minFree, f);
      if (f < qty() && !conflict) conflict = S.iso(d);
    }
    return { ok: !conflict, minFree, conflict, end };
  }

  function renderStatus() {
    const box = $("#availability");
    const btn = $("#bkSubmit");
    const name = esc(product().name);
    box.className = "status";
    btn.disabled = true;
    if (!state.start) {
      box.innerHTML = `<p><strong>${name}</strong>Toca en el calendario el primer día de tu evento.</p>`;
      return;
    }
    if (!state.end) {
      box.innerHTML = `<p><strong>${name}</strong>Inicio: ${fmt(state.start)}. Ahora toca el último día (o el mismo, si es un solo día).</p>`;
      return;
    }
    const r = checkRange();
    if (r.ok) {
      box.classList.add("ok");
      const left = product().units > 1 ? ` Quedan ${r.minFree} de ${product().units}.` : "";
      box.innerHTML = `<p><strong>Disponible</strong>${name} ${fmtRange(state.start, r.end)}.${left}</p>`;
      btn.disabled = false;
    } else {
      box.classList.add("no");
      box.innerHTML = `<p><strong>No disponible</strong>El ${fmt(r.conflict)} ya está ocupado. Prueba otras fechas.</p>`;
    }
  }

  /* ---------- Reserva ---------- */
  $("#bookingForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    const msg = $("#formMsg");
    const btn = $("#bkSubmit");
    const name = f.name.value.trim();
    const phone = f.phone.value.trim();
    const phoneOk = phone.replace(/\D/g, "").length >= 8;
    msg.className = "form-msg";
    msg.textContent = "";
    f.name.classList.toggle("invalid", !name);
    f.phone.classList.toggle("invalid", !phoneOk);
    if (!name || !phoneOk) {
      msg.classList.add("err");
      msg.textContent = "Escribe tu nombre y un número de WhatsApp válido.";
      return;
    }

    await loadUsage(); // vuelve a revisar justo antes de reservar
    const r = state.start && state.end ? checkRange() : { ok: false };
    if (!r.ok) {
      msg.classList.add("err");
      msg.textContent = "Esas fechas ya no están disponibles. Elige otras.";
      return;
    }

    const data = {
      product_id: state.product, start_date: state.start, end_date: r.end, qty: qty(),
      name, phone, event_type: f.eventType.value,
      guests: f.guests.value ? +f.guests.value : null, place: f.place.value.trim() || null,
    };
    btn.disabled = true;
    btn.textContent = "Reservando…";
    try {
      await S.createBooking(data);
      const p = product();
      const range = fmtRange(data.start_date, data.end_date);
      const text = [
        "Hola Sailcloth, acabo de reservar en la web:",
        `• ${p.name}${data.qty > 1 ? ` x${data.qty}` : ""}`,
        `• Fechas: ${range}`,
        `• Evento: ${data.event_type}${data.guests ? ` (${data.guests} invitados)` : ""}`,
        `• Lugar: ${data.place || "por definir"}`,
        `• Nombre: ${name}`,
      ].join("\n");
      msg.classList.add("ok");
      msg.textContent = `Listo, ${name.split(" ")[0]}. Apartamos ${p.name} ${range}. Confírmalo por WhatsApp para coordinar el montaje.`;
      $(".wa-confirm", f)?.remove();
      const a = document.createElement("a");
      a.className = "btn btn-dark btn-block wa-confirm";
      a.href = `https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(text)}`;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = "Confirmar por WhatsApp";
      msg.after(a);
      toast("Fechas apartadas");
      state.start = state.end = null;
      f.reset();
      await loadUsage();
    } catch (err) {
      msg.classList.add("err");
      msg.textContent = err.message || "No se pudo reservar. Intenta de nuevo.";
    } finally {
      btn.textContent = "Reservar fechas";
      renderStatus();
    }
  });

  selectProduct(state.product);
})();
