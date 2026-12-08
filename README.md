# Akuma Kawaii 🖤💗

Tienda online de **anime y cultura otaku** con estética *kawaii oscura*, construida con **HTML5 semántico, CSS3 y JavaScript vanilla**. Incluye catálogo cargado desde una API REST, carrito persistente, formulario de contacto con Formspree, diseño responsivo y buenas prácticas de SEO y accesibilidad.

> **Demo en vivo:** **https://yanet1592.github.io/akuma-kawaii/** (publicado con GitHub Pages).

---

## ✨ Funcionalidades

- **HTML semántico:** `header`, `nav`, `main`, `section` y `footer`.
- **Navegación interna:** lista desordenada con enlaces a Inicio, Productos, Reseñas, Galería, Videos y Contacto, con scroll suave y sección activa.
- **Catálogo con Fetch API:** consume la API REST de [Kitsu](https://kitsu.io/) para traer anime y manga populares y los convierte en productos de la tienda (pósters y tomos) con imagen, título, precio y valoración.
  - **Colección local:** peluche, audífonos gamer, vaso de poción, figuras, ramen, matcha, haori y maneki-neko.
  - Buscador en tiempo real y filtros por categoría.
  - Botón “Ver más productos”.
  - **Fallback local:** si la API no responde, el sitio sigue mostrando la colección local para no quedar vacío.
- **Carrito dinámico:**
  - Agregar productos desde las tarjetas.
  - Editar cantidades (+ / − o escribiendo el número) y eliminar productos.
  - Contador en el header y totales (subtotal, envío y total) actualizados en tiempo real.
  - **Persistencia con `localStorage`** (clave `akuma.cart.v1`), sobrevive a recargas y cierres.
  - Compra simulada con número de pedido (`AKM-#####`) y mensaje de confirmación.
  - Envío gratis a partir de $75.
- **Formulario de contacto:** nombre, correo y mensaje; validación con JavaScript (campos requeridos, formato de email, longitud mínima) y envío AJAX a **Formspree** (`mvkzavyo`).
- **Diseño responsivo:** Flexbox para las cards de productos, CSS Grid para reseñas, media queries para contacto, header móvil y carrito a pantalla completa en celulares.
- **Multimedia:** galería de imágenes propias, video de YouTube embebido, ilustraciones SVG locales, portadas reales de anime/manga desde Kitsu y un **iframe de Google Maps** en Contacto.
- **Navegación completa:** Inicio, Productos, Galería, Videos, Reseñas y Contacto, con scroll suave y sección activa.
- **Identidad kawaii oscura:** paleta noche/morado/rosa neón, tipografías Montserrat + Press Start 2P, mascota chibi y textura de corazones y estrellas en el hero.
- **SEO:** `title`, `description`, `keywords`, `canonical`, Open Graph, Twitter Card, `theme-color` y datos estructurados JSON-LD (`Store`).
- **Accesibilidad:** skip link, textos `alt`, etiquetas asociadas, `aria-live`, foco visible, navegación por teclado, cierre del carrito con `Esc`, trampa de foco en el carrito y respeto por `prefers-reduced-motion`.

---

## 📁 Estructura del proyecto

```text
/
├── index.html              # Estructura semántica y contenido
├── css/
│   └── styles.css          # Estilos, Flexbox, Grid, media queries
├── js/
│   └── script.js           # API Kitsu, carrito, validación y Formspree
├── assets/
│   ├── favicon.svg         # Demonio kawaii
│   ├── kawaii-pattern.svg  # Corazones y estrellas del hero
│   ├── akuma/              # Imágenes propias optimizadas
│   │   ├── chibi-akuma.jpg
│   │   ├── peluche-akuma.jpg
│   │   ├── audifonos-gato.jpg
│   │   └── pocion-magica.jpg
│   └── products/           # Ilustraciones locales
│       ├── figura.svg
│       ├── poster.svg
│       ├── manga.svg
│       ├── ramen.svg
│       ├── matcha.svg
│       ├── haori.svg
│       └── maneki.svg
├── netlify.toml            # Configuración de despliegue en Netlify
├── robots.txt
├── sitemap.xml
└── README.md
```

---

## 🔌 Catálogo y API

El sitio consulta dos endpoints públicos de Kitsu:

```text
https://kitsu.io/api/edge/anime?page[limit]=12&sort=-userCount
https://kitsu.io/api/edge/manga?page[limit]=8&sort=-userCount
```

Cada anime se transforma en un **póster** y cada manga en un **tomo**. El precio se calcula de forma determinista a partir de la puntuación y la popularidad del título, para que el catálogo sea estable entre recargas. Las portadas se usan como imagen del producto y los datos se escapan antes de insertarse en el DOM.

Si la API falla o no hay conexión, se muestra la **colección local** (10 productos, entre imágenes propias y SVG) y se avisa mediante un toast. El estado se indica en `#results-info`.

---

## 🚀 Cómo ejecutarlo localmente

El proyecto no necesita build ni dependencias. Podés abrir `index.html` directamente, aunque se recomienda usar un servidor local para que `fetch` y el iframe funcionen sin restricciones:

```bash
# Opción 1: Python (incluido en la mayoría de los sistemas)
python -m http.server 5500
# Luego abrir http://localhost:5500

# Opción 2: Node.js
npx serve .
```

También podés usar la extensión **Live Server** de VS Code (clic derecho → *Open with Live Server*).

---

## 📬 Formulario de contacto (Formspree)

El formulario ya está conectado a un endpoint real de Formspree:

```html
<form id="contact-form" ... action="https://formspree.io/f/mvkzavyo" method="POST" novalidate>
```

1. El JavaScript valida nombre, correo y mensaje antes de enviar.
2. Si todo es válido, hace `fetch` con `FormData` y muestra el resultado en `#form-status`.
3. El campo oculto `_gotcha` es un honeypot anti-spam y `_subject` personaliza el asunto del correo.

> Para usar tu propio formulario, creá uno en [formspree.io](https://formspree.io/), copiá el ID y reemplazá `mvkzavyo` en el atributo `action`.

---

## 🐙 Publicación actual (GitHub Pages)

El sitio está publicado y funcionando en:

**https://yanet1592.github.io/akuma-kawaii/**

- **Repositorio:** <https://github.com/Yanet1592/akuma-kawaii>
- **Rama:** `main` · **Carpeta:** `/ (root)`
- **Hosting:** GitHub Pages (gratuito)

Para actualizar el sitio después de un cambio:

```bash
git add .
git commit -m "Descripción del cambio"
git push
```

GitHub Pages vuelve a compilar en 1–2 minutos.

### Cómo se activó

1. En el repositorio: **Settings → Pages**.
2. En *Build and deployment*: **Deploy from a branch**.
3. Rama **main** y carpeta **/ (root)** → **Save**.
4. La URL queda como `https://USUARIO.github.io/REPO/`.

> Las rutas de imágenes, CSS y JS son relativas, así que funcionan igual en un subdirectorio como `/akuma-kawaii/`. Las URLs absolutas de SEO ya apuntan a la dirección publicada.

---

## 🌐 Alternativa: Netlify (opcional)

### Opción A: arrastrar y soltar

1. Entrá a [app.netlify.com/drop](https://app.netlify.com/drop).
2. Arrastrá la carpeta completa del proyecto.
3. Netlify te da una URL pública al instante.
4. Opcional: en *Site settings → Change site name* elegí un subdominio propio.

### Opción B: conectar el repositorio de GitHub

1. En Netlify: *Add new site → Import an existing project* → elegí el repositorio.
2. Build command: **vacío**. Publish directory: **`.`** (el `netlify.toml` ya lo define).
3. Deploy.
4. Si usás otra URL, actualizá `canonical`, Open Graph, JSON-LD, `robots.txt` y `sitemap.xml`.

---

## 🔧 Personalización rápida

| Qué cambiar | Dónde |
|---|---|
| Nombre, textos y datos de contacto | `index.html` |
| Colores, fuentes y espaciados | Variables `:root` en `css/styles.css` |
| URL canónica, Open Graph y JSON-LD | `<head>` de `index.html` (usar la URL real del hosting) |
| Endpoints y cantidad de anime/manga | `CONFIG.apiBase`, `CONFIG.apiLimitAnime` y `CONFIG.apiLimitManga` en `js/script.js` |
| Colección local y precios | `LOCAL_PRODUCTS` en `js/script.js` |
| Envío gratis / costo de envío | `CONFIG.shippingThreshold` y `CONFIG.shippingCost` en `js/script.js` |
| Clave del carrito | `CONFIG.cartKey` en `js/script.js` |
| ID de Formspree | Atributo `action` del formulario en `index.html` |

### Limpiar el carrito manualmente

Desde la consola del navegador:

```js
localStorage.removeItem("akuma.cart.v1");
location.reload();
```

---

## ✅ Correspondencia con la consigna

| Punto de la consigna | Implementación |
|---|---|
| 1. HTML semántico + README | `header`, `nav`, `main`, `section`, `footer` + este archivo |
| 2. Formulario de contacto con Formspree | Sección `#contacto`, `action` real de Formspree, AJAX y validación |
| 3. CSS externo, Google Fonts y backgrounds | `css/styles.css`; Montserrat + Press Start 2P; degradados en hero, productos, reseñas y footer |
| 4. Flexbox, Grid y media queries | `.product-grid` (Flexbox), `.reviews-grid` (Grid), breakpoints 1100/960/820/640/560/540 px |
| 5. Multimedia y navegación | Galería, video de YouTube, imágenes propias, SVGs, portadas de Kitsu, iframe de mapa y `<ul>` de navegación |
| 6. Hosting gratuito | Instrucciones para Netlify y GitHub Pages + `netlify.toml` |
| 7. JavaScript, DOM y Fetch API | `js/script.js`: fetch a Kitsu, render de cards, validación y mensajes |
| 8. Carrito dinámico + almacenamiento | `localStorage`, contador en tiempo real |
| 9. Edición, eliminación y total | Controles de cantidad, botón de eliminar y totales dinámicos |
| 10. SEO y accesibilidad | Metaetiquetas, JSON-LD, `alt`, foco, teclado, `aria-live` |

---

## 🧪 Prueba rápida del flujo completo

1. Esperá a que carguen los productos (o la colección local si no hay red).
2. Buscá “gato” o filtrá por **Peluches**: el catálogo se actualiza al instante.
3. Agregá 2–3 productos: el badge del carrito se actualiza y aparece un toast.
4. Abrí el carrito, cambiá cantidades, eliminá un producto y verificá el total.
5. Recargá la página: el carrito sigue intacto.
6. Presioná “Finalizar compra”: se muestra el pedido `AKM-#####` y el carrito se vacía.
7. En Contacto, probá enviar vacío, con email inválido y con datos válidos (los dos primeros deben mostrar errores).
8. Reducí la ventana a 375 px: menú hamburguesa, cards a una columna, reseñas apiladas y carrito a pantalla completa.

---

## 🛠️ Tecnologías y créditos

- HTML5, CSS3 y JavaScript (ES6+), sin frameworks ni dependencias.
- Tipografías: [Montserrat](https://fonts.google.com/specimen/Montserrat) y [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P) vía Google Fonts.
- Catálogo remoto: [Kitsu API](https://kitsu.io/) (anime y manga).
- Imágenes de la marca, ilustraciones SVG, logotipo y patrones: creación propia para este proyecto.
- Formularios: [Formspree](https://formspree.io/).
- Mapa: Google Maps Embed.

Proyecto educativo de front-end. La tienda, los precios, las direcciones y las reseñas son ficticios; las portadas pertenecen a sus respectivos titulares y se usan con fines demostrativos.
