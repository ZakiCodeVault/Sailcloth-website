/* Catálogo de productos.
   units: cuántas unidades existen (inventario). Ajustar al inventario real. */
window.SAILCLOTH_PRODUCTS = [
  {
    id: "carpa-velera",
    name: "Carpa Velera",
    short: "Velera",
    description: "Lona blanca con picos estilo velero. Ideal para bodas en jardín, playa o montaña, de día o de noche.",
    specs: ["Modular a la medida", "Día y noche", "Todo Costa Rica"],
    image: "public/photos/los-suenos.jpg?v=2",
    focus: "50% 92%", // encuadre de la foto en la tarjeta
    model: "public/models/carpa-velera.glb?v=3",
    poster: "public/models/posters/carpa-velera.webp?v=3",
    units: 2,
  },
  {
    id: "carpa-elegante",
    name: "Carpa Elegante",
    short: "Elegante",
    description: "Carpa tensada de picos altos para bodas, XV años y eventos corporativos. Un salón bajo el cielo.",
    specs: ["Picos tensados", "Bodas y XV años", "Corporativos"],
    image: "public/photos/carpa-elegante.jpg?v=2",
    model: "public/models/carpa-elegante.glb?v=3",
    poster: "public/models/posters/carpa-elegante.webp?v=3",
    units: 1,
  },
  {
    id: "bano-lujo",
    name: "Baño de Lujo",
    short: "Baño de lujo",
    description: "Sanitario y lavamanos de losa, grifería de lujo, aire acondicionado y espejos con iluminación LED.",
    specs: ["Aire acondicionado", "Espejos LED", "Iluminación ext./int."],
    image: "public/photos/bano-lujo.jpg?v=2",
    model: "public/models/bano-lujo.glb?v=3",
    poster: "public/models/posters/bano-lujo.webp?v=3",
    units: 2,
  },
];

/* Fechas ocupadas (se editan aquí).
   start_date / end_date: "AAAA-MM-DD", incluyen montaje y desmontaje. qty: unidades ocupadas. */
window.SAILCLOTH_BOOKED = [
  { product_id: "carpa-velera",   start_date: "2026-11-29", end_date: "2026-12-01", qty: 2 },
  { product_id: "carpa-velera",   start_date: "2026-12-06", end_date: "2026-12-07", qty: 1 },
  { product_id: "carpa-velera",   start_date: "2026-12-19", end_date: "2026-12-21", qty: 2 },
  { product_id: "carpa-elegante", start_date: "2026-12-02", end_date: "2026-12-04", qty: 1 },
  { product_id: "carpa-elegante", start_date: "2026-12-12", end_date: "2026-12-13", qty: 1 },
  { product_id: "bano-lujo",      start_date: "2026-11-29", end_date: "2026-12-01", qty: 1 },
  { product_id: "bano-lujo",      start_date: "2026-12-09", end_date: "2026-12-10", qty: 2 },
];
