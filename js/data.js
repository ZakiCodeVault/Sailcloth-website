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

/* Carpas en render 3D (vitrina de la sección "Vista 3D").
   Medidas tomadas de los renders: ancho × fondo, altura máxima y pared lateral. */
window.SAILCLOTH_TENTS = [
  {
    id: "carpa-1-pico",
    name: "Carpa 1 pico",
    size: "15.4 × 15.4 m",
    image: "public/renders/carpa-1-pico.jpg?v=1",
    specs: ["15.4 × 15.4 m", "1 pico · altura 7.1 m", "Pared lateral 2.4 m", "Postes cada 3 m"],
  },
  {
    id: "carpa-2-picos",
    name: "Carpa 2 picos",
    size: "21.4 × 15.4 m",
    image: "public/renders/carpa-2-picos.jpg?v=1",
    specs: ["21.4 × 15.4 m", "2 picos · altura 7.1 m", "Pared lateral 2.4 m", "Postes cada 3 m"],
  },
  {
    id: "carpa-3-picos",
    name: "Carpa 3 picos",
    size: "27.4 × 15.4 m",
    image: "public/renders/carpa-3-picos.jpg?v=1",
    specs: ["27.4 × 15.4 m", "3 picos · altura 7.1 m", "Pared lateral 2.4 m", "Postes cada 3 m"],
  },
  {
    id: "carpa-4-picos",
    name: "Carpa 4 picos",
    size: "33.4 × 15.4 m",
    image: "public/renders/carpa-4-picos.jpg?v=1",
    specs: ["33.4 × 15.4 m", "4 picos · altura 7.1 m", "Pared lateral 2.4 m", "Postes cada 3 m"],
  },
  {
    id: "carpa-5-picos-paredes",
    name: "Carpa 5 picos con paneles",
    size: "39.4 × 15.4 m",
    image: "public/renders/carpa-5-picos-paredes.jpg?v=1",
    specs: ["39.4 × 15.4 m", "5 picos · altura 7.1 m", "Paneles laterales 2.4 m", "Postes cada 3 m"],
  },
];
