/* Catálogo de productos.
   units: unidades disponibles; si es más de 1 se muestra el campo "Cantidad". */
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
