# Free Leash · tienda + panel + estudio de reels

Sitio estático (HTML, CSS y JavaScript, sin build ni dependencias) para vender la correa de cintura **Free Leash 3 en 1** (bolso + correa corta + correa larga elástica 57–110 cm) en cuatro colores.

Incluye tres páginas:

| Página | Qué hace |
|---|---|
| `index.html` | Tienda: portada con video, ficha con selector de color, carrito lateral, checkout y secciones de contenido |
| `panel.html` | Panel de visitas: origen del tráfico, país/ciudad, dispositivo, conversión y exportación CSV |
| `reels.html` | Estudio de reels: genera y descarga video en 9:16, 4:5, 1:1 y 16:9, por color y con tres versiones de copy (ES/EN) |

---

## Ver en local

```bash
python -m http.server 8080
```

Abre http://localhost:8080 (tienda), `/panel.html` y `/reels.html`. También funciona abriendo `index.html` directamente, pero conviene servirlo para que el video y `localStorage` se comporten igual que en producción.

## Estructura

```
index.html · panel.html · reels.html
assets/
  css/    styles.css (tienda) · panel.css · reels.css
  js/     app.js (tienda) · analytics.js · panel.js · reels.js
  img/    verde.jpg azul.jpg rosa.jpg navy.jpg        → fotos de la tienda
  img/social/  mismas 4 referencias en versión estudio → fotos de los reels
  video/  hero.mp4 (portada, 6 MB) · campana-1.mp4 · campana-2.mp4 · pósters
```

---

## Configuración

### Tienda — `assets/js/app.js`, objeto `CONFIG`

| Clave | Valor actual | Qué controla |
|---|---|---|
| `price` | `19.95` | Precio de lista (el impuesto va incluido) |
| `compareAt` | `29.95` | Precio tachado de la ficha |
| `roundTotalToDollar` | `true` | Redondeo del total a dólar entero: 1 unidad = $20.00 |
| `store.label` / `lat` / `lng` | Miami, FL | Punto de reparto para el envío local |
| `store.radiusKm` | `5` | Radio de envío gratis (5 km ≈ 3.11 mi) |
| `store.fee` | `4.95` | Envío estándar fuera del radio con 1–2 unidades |
| `freeFromUnits` | `3` | Desde esta cantidad el envío es gratis (“más de 2”) |
| `defaultState` | `"FL"` | Estado preseleccionado en el checkout |
| `storageKey` | `freeleash_cart_v1` | Clave del carrito en `localStorage` |

Los colores (nombre, hex, imagen) están en `CONFIG.colors`; las versiones de copy de los reels, en `VERSIONS` dentro de `assets/js/reels.js`.

### Impuestos

Los precios ya incluyen el impuesto de venta de EE. UU.: el checkout lo calcula por estado con las tasas combinadas de [Tax Foundation, *State and Local Sales Tax Rates, 2026*](https://taxfoundation.org/data/all/state/sales-tax-rates/) (1 de enero de 2026) y el cliente solo ve el total redondeado. La tabla está en `assets/js/app.js` (`US_STATES`).

### Envío

- Gratis si el pedido lleva **3 unidades o más**.
- Gratis si el destino está **a 5 km o menos** de `CONFIG.store`.
- Fuera del radio con 1–2 unidades: `store.fee`.
- La distancia se obtiene del código postal con [zippopotam.us](https://zippopotam.us) y se mide en línea recta (haversine). Es el centro del ZIP, no la dirección exacta.

### Analítica — `window.FL_ANALYTICS_CONFIG`

```html
<script>
  window.FL_ANALYTICS_CONFIG = { endpoint: "" }; // vacío = modo local
</script>
```

- **Modo local**: las visitas se guardan en el navegador (`fl_analytics_v1`); el panel muestra solo lo registrado en ese navegador.
- **Colector**: si pones una URL que acepte `POST` JSON y devuelva la lista de eventos por `GET`, el panel muestra el tráfico real de todos los visitantes.

La geolocalización aproximada usa [ipwho.is](https://ipwho.is) y falla en silencio (la visita se registra sin país).

### Reels — `assets/js/reels.js`

| Ajuste | Dónde | Notas |
|---|---|---|
| Formatos | `reels.html` (`data-ratio`) | 9:16 1080×1920 · 4:5 1080×1350 · 1:1 1080×1080 · 16:9 1920×1080 |
| Fuente visual | `state.source` | `video` (campaña) o `fotos` (packshots de `img/social/`, rotando los 4 colores) |
| Versiones | `VERSIONS` | V1 directo, V2 problema (panel de color), V3 beneficio (píldoras) |
| Idiomas | `VERSIONS.es` / `VERSIONS.en` + `I18N` | Interfaz y copy; se recuerda en `fl_reels_lang` |
| Duración | selector | 6, 10 o 15 s (grabación en tiempo real) |
| Salida | automática | MP4 H.264 si el navegador lo soporta; si no, WebM |

---

## Datos de ejemplo que debes reemplazar

| Dato | Valor actual | Dónde |
|---|---|---|
| Valoración y reseñas | 4.8 · 127 opiniones + 3 reseñas marcadas como ejemplo | `index.html` |
| Email de contacto | `hola@freeleash.example` | `index.html` (footer y contacto) |
| Precio anterior | $29.95 | `CONFIG.compareAt` |
| Ubicación de la tienda | Miami, FL | `CONFIG.store` |
| Pasarela de pago | **sin conectar**: el pedido no cobra nada | `assets/js/app.js` (`checkoutForm`) |
| Fotos de producto | derivadas del material de campaña; `img/social/` son generadas | `assets/img/` |

## Publicar en GitHub Pages

El repositorio es público, así que basta con **Settings → Pages → Source: Deploy from a branch → `main` / `/ (root)`**. Queda en `https://leonnnc.github.io/freeleash/`.

## Limitaciones conocidas

- El checkout es una demo: valida el formulario, calcula envío e impuestos y muestra número de pedido, pero no cobra. Para cobrar hay que conectar Stripe, PayPal u otro proveedor.
- Sin backend no hay pedidos guardados ni stock: el carrito vive en `localStorage`.
- El panel de visitas solo agrega datos con un colector configurado.
- Los reels se graban en tiempo real: 10 s de video = 10 s de espera, con la pestaña visible. Los videos de campaña traen subtítulos en inglés quemados.
- Las fotos de `img/social/` son generadas por IA a partir del material de campaña: el diseño del producto se mantiene, pero pueden diferir en detalles mínimos.
