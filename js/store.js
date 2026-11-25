/* Lógica de disponibilidad (todo en código, sin base de datos).
   Ocupación = fechas fijas de js/data.js (SAILCLOTH_BOOKED)
             + reservas hechas desde este navegador (localStorage). */
(function () {
  const LS_KEY = "sailcloth_reservas_v2";

  const iso = (d) => d.toISOString().slice(0, 10);
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

  let local = null; // reservas hechas en este navegador
  function readLocal() {
    if (local) return local;
    try { local = JSON.parse(localStorage.getItem(LS_KEY)) || []; } catch (_) { local = []; }
    return local;
  }
  function writeLocal() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(local)); } catch (_) { /* sin almacenamiento: queda en memoria */ }
  }

  /** Reservas (producto, fechas y cantidad) de un producto. */
  async function listBookings(productId) {
    const fixed = window.SAILCLOTH_BOOKED || [];
    return [...fixed, ...readLocal()].filter((b) => b.product_id === productId);
  }

  /** Unidades ocupadas por día: { 'YYYY-MM-DD': n } */
  function usageByDay(bookings) {
    const map = {};
    for (const b of bookings) {
      for (let d = new Date(b.start_date + "T12:00:00"); iso(d) <= b.end_date; d = addDays(d, 1)) {
        map[iso(d)] = (map[iso(d)] || 0) + Number(b.qty || 1);
      }
    }
    return map;
  }

  /** Valida cupo día por día y guarda la reserva. */
  async function createBooking(data) {
    const product = window.SAILCLOTH_PRODUCTS.find((p) => p.id === data.product_id);
    const usage = usageByDay(await listBookings(data.product_id));
    for (let d = new Date(data.start_date + "T12:00:00"); iso(d) <= data.end_date; d = addDays(d, 1)) {
      if ((usage[iso(d)] || 0) + data.qty > product.units) throw new Error("Una de las fechas ya no está disponible.");
    }
    readLocal().push({ product_id: data.product_id, start_date: data.start_date, end_date: data.end_date, qty: data.qty });
    writeLocal();
  }

  window.SailclothStore = { listBookings, usageByDay, createBooking, iso, addDays };
})();
