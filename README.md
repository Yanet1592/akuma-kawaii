# Akuma Kawaii 🖤💗

Tienda online ficticia de **anime y cultura japonesa** con estética *kawaii oscura*. Es un proyecto de front-end construido con HTML5 semántico, CSS3 y JavaScript vanilla.

**Demo:** <https://yanet1592.github.io/akuma-kawaii/>

## Secciones

El sitio está dividido en páginas separadas, todas con la misma cabecera, navegación y footer:

- **Inicio** (`index.html`): presentación de la tienda, accesos a cada sección y reseñas de clientes organizadas con CSS Grid.
- **Productos** (`productos.html`): catálogo cargado con `fetch` desde la API REST de [Kitsu](https://kitsu.io/), más una colección local. Cada tarjeta muestra imagen, título y precio.
- **Videos** (`videos.html`): videos sobre la historia de Japón y del anime, más una pieza musical, integrados con iframes de YouTube.
- **Contacto** (`contacto.html`): datos de contacto centrados y formulario con validación en JavaScript que envía a Formspree.
- **Carrito:** se abre desde el header en cualquier página, permite agregar productos, cambiar cantidades, eliminar ítems, ver el total y simular la compra. Se guarda en `localStorage`.

## Tecnologías

- HTML5 semántico (`header`, `nav`, `main`, `section`, `footer`).
- CSS externo con Flexbox (productos), Grid (reseñas), media queries (contacto y móvil), Google Fonts (Montserrat y Press Start 2P) y fondos con degradados.
- JavaScript: validación de formularios, manipulación del DOM, `fetch`, carrito y `localStorage`.
- [Formspree](https://formspree.io/) para el formulario.
- GitHub Pages como hosting gratuito.

## Estructura

```text
/
├── index.html
├── productos.html
├── videos.html
├── contacto.html
├── css/
│   └── styles.css
├── js/
│   └── script.js
├── assets/
│   ├── logo.svg
│   ├── kawaii-pattern.svg
│   ├── akuma/
│   └── products/
└── README.md
```

## Cómo ejecutarlo

Se puede abrir `index.html` directamente, aunque se recomienda un servidor local para que `fetch` funcione sin restricciones:

```bash
python -m http.server 5500
```

Luego abrir <http://localhost:5500>.

## Datos del proyecto

- **API:** Kitsu (`https://kitsu.io/api/edge`).
- **Formulario:** endpoint real de Formspree `mvkzavyo`.
- **Carrito persistente:** clave `akuma.cart.v1` en `localStorage`.
- **Contacto:** el celular `+54 9 11 5555-0198` es ficticio, al igual que las reseñas y los precios.

Proyecto educativo de front-end · Yanet · Talento Tech.
