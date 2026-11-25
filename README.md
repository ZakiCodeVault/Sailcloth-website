# Sailcloth Eventos — sitio web

Sitio estático (HTML/CSS/JS) con showroom 3D y reservas por producto.

## Ver en local
```bash
python3 -m http.server 5173 --directory sailcloth
```
Abrir http://localhost:5173

## Estructura
- `index.html` — página completa (hero, productos, showroom 360°, galería, reservas, contacto)
- `css/styles.css` — identidad visual (Playfair Display, Pinyon Script, Montserrat; verde noche, crema y dorado)
- `js/data.js` — catálogo e **inventario** (`units`) de cada producto
- `js/store.js` — lógica de disponibilidad y reservas
- `js/config.js` — número de WhatsApp y meses reservables
- `public/models/*.glb` — modelos 3D generados a partir de las fotos reales del Instagram
- `public/photos/` — fotos reales de @sailcloth_eventos.cr en alta resolución, recortadas sin textos
- `public/hd/` — originales en alta resolución descargados de Instagram (con sus textos)

## Disponibilidad (todo en código)
- Inventario por producto: `units` en `js/data.js`.
- Fechas ocupadas: lista `SAILCLOTH_BOOKED` en `js/data.js` (producto, inicio, fin, unidades). Edítala y el calendario se actualiza.
- Cuando un cliente reserva, el sitio valida el cupo día por día, bloquea esas fechas en su navegador y abre WhatsApp con el resumen para confirmar. Para que otros clientes las vean ocupadas, agrégalas a `SAILCLOTH_BOOKED`.

## Despliegue con Docker / Coolify

El `Dockerfile` sirve el sitio estático con nginx en el puerto 80.

- En Coolify: *New Resource → Public Repository* (o GitHub App), Build Pack **Dockerfile**, puerto expuesto **80**.
- Local: `docker build -t sailcloth . && docker run -p 8080:80 sailcloth` → http://localhost:8080
