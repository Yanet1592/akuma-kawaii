/* ==========================================================================
   Akuma Kawaii — script.js
   Catálogo vía Kitsu API (REST), carrito persistente con localStorage,
   validación del formulario y envío a Formspree.
   ========================================================================== */

"use strict";

/* --------------------------------------------------------------------------
   Configuración
   -------------------------------------------------------------------------- */
const CONFIG = {
  apiBase: "https://kitsu.io/api/edge",
  apiLimitAnime: 8,
  apiLimitManga: 4,
  cartKey: "akuma.cart.v1",
  maxQty: 99,
};

/* Imágenes locales de respaldo si una imagen remota falla */
const CATEGORY_FALLBACK_IMAGES = {
  "Figuras": "assets/products/figura.svg",
  "Pósters": "assets/products/poster.svg",
  "Manga": "assets/products/manga.svg",
  "Hogar": "assets/products/matcha.svg",
  "Ropa": "assets/products/haori.svg",
  "Accesorios": "assets/products/maneki.svg",
  "Peluches": "assets/akuma/peluche-akuma.jpg",
  "Audio": "assets/akuma/audifonos-gato.jpg",
  default: "assets/products/figura.svg",
};

/* Colección local: piezas propias que acompañan al catálogo de la API */
const LOCAL_PRODUCTS = [
  {
    id: "local-1",
    title: "Peluche Akuma Kawaii",
    price: 44.9,
    category: "Peluches",
    image: "assets/akuma/peluche-akuma.jpg",
  },
  {
    id: "local-2",
    title: "Audífonos Gato Gamer",
    price: 79.9,
    category: "Audio",
    image: "assets/akuma/audifonos-gato.jpg",
  },
  {
    id: "local-3",
    title: "Vaso de Poción Mágica",
    price: 29.9,
    category: "Hogar",
    image: "assets/akuma/pocion-magica.jpg",
  },
  {
    id: "local-4",
    title: "Figura Akuma Sakura",
    price: 64.9,
    category: "Figuras",
    image: "assets/products/figura.svg",
  },
  {
    id: "local-5",
    title: "Póster Torii Sunset",
    price: 24.9,
    category: "Pósters",
    image: "assets/products/poster.svg",
  },
  {
    id: "local-6",
    title: "Manga Hanami — Vol. 1",
    price: 16.9,
    category: "Manga",
    image: "assets/products/manga.svg",
  },
  {
    id: "local-7",
    title: "Bowl de ramen artesanal",
    price: 39.9,
    category: "Hogar",
    image: "assets/products/ramen.svg",
  },
  {
    id: "local-8",
    title: "Set de matcha ceremonial",
    price: 54.5,
    category: "Hogar",
    image: "assets/products/matcha.svg",
  },
  {
    id: "local-9",
    title: "Haori Sakura de algodón",
    price: 89,
    category: "Ropa",
    image: "assets/products/haori.svg",
  },
  {
    id: "local-10",
    title: "Maneki-neko de la suerte",
    price: 34.9,
    category: "Accesorios",
    image: "assets/products/maneki.svg",
  },
];

/* --------------------------------------------------------------------------
   Estado y utilidades
   -------------------------------------------------------------------------- */
const state = {
  products: [],
  cart: [],
  usingFallback: false,
  cartOpen: false,
  lastFocus: null,
  closeTimer: null,
};

const els = {};

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const formatPrice = (value) => money.format(Number(value) || 0);

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (char) => {
    const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return entities[char];
  });

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function getFallbackImage(category) {
  return CATEGORY_FALLBACK_IMAGES[category] || CATEGORY_FALLBACK_IMAGES.default;
}

function cacheDom() {
  els.header = document.getElementById("site-header");
  els.menuToggle = document.getElementById("menu-toggle");
  els.navList = document.getElementById("primary-nav");
  els.cartToggle = document.getElementById("cart-toggle");
  els.cartCount = document.getElementById("cart-count");

  els.cartDrawer = document.getElementById("cart-drawer");
  els.cartOverlay = document.getElementById("cart-overlay");
  els.cartClose = document.getElementById("cart-close");
  els.cartTitleCount = document.getElementById("cart-title-count");
  els.cartList = document.getElementById("cart-list");
  els.cartEmpty = document.getElementById("cart-empty");
  els.cartFoot = document.getElementById("cart-foot");
  els.cartTotal = document.getElementById("cart-total");
  els.checkoutBtn = document.getElementById("checkout-btn");
  els.continueShopping = document.getElementById("continue-shopping");
  els.emptyShop = document.getElementById("empty-shop");
  els.cartSuccess = document.getElementById("cart-success");
  els.successClose = document.getElementById("success-close");

  els.productGrid = document.getElementById("product-grid");
  els.resultsInfo = document.getElementById("results-info");

  els.contactForm = document.getElementById("contact-form");
  els.formStatus = document.getElementById("form-status");
  els.submitBtn = document.getElementById("submit-btn");

  els.year = document.getElementById("year");
}

/* --------------------------------------------------------------------------
   Carrito: persistencia
   -------------------------------------------------------------------------- */
function readCart() {
  try {
    const raw = localStorage.getItem(CONFIG.cartKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((item) => item && item.id !== undefined && Number.isFinite(Number(item.price)))
      .map((item) => ({
        id: String(item.id),
        title: String(item.title || "Producto"),
        price: Math.max(0, Number(item.price) || 0),
        image: typeof item.image === "string" ? item.image : "",
        category: typeof item.category === "string" ? item.category : "",
        qty: clamp(parseInt(item.qty, 10) || 1, 1, CONFIG.maxQty),
      }));
  } catch (error) {
    console.warn("No se pudo leer el carrito guardado:", error);
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CONFIG.cartKey, JSON.stringify(state.cart));
  } catch (error) {
    console.warn("No se pudo guardar el carrito:", error);
  }
}

const getCartCount = () => state.cart.reduce((total, item) => total + item.qty, 0);

const getCartTotal = () =>
  state.cart.reduce((total, item) => total + item.price * item.qty, 0);

/* --------------------------------------------------------------------------
   Carrito: operaciones
   -------------------------------------------------------------------------- */
function addToCart(product) {
  const existing = state.cart.find((item) => item.id === String(product.id));

  if (existing) {
    existing.qty = clamp(existing.qty + 1, 1, CONFIG.maxQty);
  } else {
    state.cart.push({
      id: String(product.id),
      title: product.title,
      price: Number(product.price) || 0,
      image: product.image || getFallbackImage(product.category),
      category: product.category || "",
      qty: 1,
    });
  }

  saveCart();
  updateCartUI();
  pulseBadge();
}

function removeCartItem(id) {
  const item = state.cart.find((entry) => entry.id === id);
  if (!item) return;

  state.cart = state.cart.filter((entry) => entry.id !== id);
  saveCart();
  updateCartUI();
  els.cartClose.focus();
}

function changeQty(id, delta) {
  const item = state.cart.find((entry) => entry.id === id);
  if (!item) return;

  const next = clamp(item.qty + delta, 1, CONFIG.maxQty);
  if (next === item.qty) return;

  item.qty = next;
  saveCart();
  refreshCartRow(id);
  updateCartSummary();
}

function setQty(id, value) {
  const item = state.cart.find((entry) => entry.id === id);
  if (!item) return;

  const parsed = parseInt(value, 10);
  const next = Number.isFinite(parsed) ? clamp(parsed, 1, CONFIG.maxQty) : item.qty;
  item.qty = next;
  saveCart();
  refreshCartRow(id);
  updateCartSummary();
}

function pulseBadge() {
  if (!els.cartCount) return;
  els.cartCount.classList.remove("is-bumping");
  void els.cartCount.offsetWidth;
  els.cartCount.classList.add("is-bumping");
}

/* --------------------------------------------------------------------------
   Carrito: render
   -------------------------------------------------------------------------- */
function updateCartUI() {
  const count = getCartCount();

  if (els.cartCount) els.cartCount.textContent = String(count);
  if (els.cartTitleCount) els.cartTitleCount.textContent = `(${count})`;
  if (els.cartToggle) {
    els.cartToggle.setAttribute(
      "aria-label",
      `Abrir carrito, ${count} ${count === 1 ? "producto" : "productos"}`
    );
  }

  renderCart();
  updateCartSummary();
}

function updateCartSummary() {
  const count = getCartCount();
  const total = getCartTotal();
  const isEmpty = state.cart.length === 0;

  if (els.cartCount) els.cartCount.textContent = String(count);
  if (els.cartTitleCount) els.cartTitleCount.textContent = `(${count})`;
  if (els.cartToggle) {
    els.cartToggle.setAttribute(
      "aria-label",
      `Abrir carrito, ${count} ${count === 1 ? "producto" : "productos"}`
    );
  }

  if (els.cartEmpty) els.cartEmpty.hidden = !isEmpty;
  if (els.cartFoot) els.cartFoot.hidden = isEmpty;
  if (els.cartTotal) els.cartTotal.textContent = formatPrice(total);
}

function cartItemTemplate(item) {
  const safeId = escapeHtml(item.id);
  const safeTitle = escapeHtml(item.title);
  const safeImage = escapeHtml(item.image || getFallbackImage(item.category));

  return `
    <li class="cart-item" data-cart-row="${safeId}">
      <img class="cart-item__img" src="${safeImage}" alt="" width="74" height="74" loading="lazy" data-category="${escapeHtml(item.category)}">
      <div class="cart-item__info">
        <div class="cart-item__top">
          <h3 class="cart-item__title">${safeTitle}</h3>
          <button type="button" class="remove-btn" data-cart-action="remove" data-id="${safeId}" aria-label="Quitar ${safeTitle} del carrito">
            <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M4 7h16M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M6 7l1 13h10l1-13M10 11v5M14 11v5"></path>
            </svg>
          </button>
        </div>
        <p class="cart-item__unit">${formatPrice(item.price)} c/u</p>
        <div class="cart-item__bottom">
          <div class="qty" role="group" aria-label="Cantidad de ${safeTitle}">
            <button type="button" data-cart-action="decrease" data-id="${safeId}" aria-label="Restar una unidad de ${safeTitle}">−</button>
            <input type="number" min="1" max="${CONFIG.maxQty}" value="${item.qty}" inputmode="numeric" data-qty data-id="${safeId}" aria-label="Cantidad de ${safeTitle}">
            <button type="button" data-cart-action="increase" data-id="${safeId}" aria-label="Sumar una unidad de ${safeTitle}">+</button>
          </div>
          <span class="cart-item__total" data-line-total>${formatPrice(item.price * item.qty)}</span>
        </div>
      </div>
    </li>
  `;
}

function renderCart() {
  if (!els.cartList) return;
  els.cartList.innerHTML = state.cart.map(cartItemTemplate).join("");
}

function refreshCartRow(id) {
  const item = state.cart.find((entry) => entry.id === id);
  if (!item || !els.cartList) return;

  const row = Array.from(els.cartList.querySelectorAll(".cart-item")).find(
    (element) => element.dataset.cartRow === id
  );
  if (!row) {
    renderCart();
    return;
  }

  const input = row.querySelector("[data-qty]");
  const lineTotal = row.querySelector("[data-line-total]");
  if (input) input.value = String(item.qty);
  if (lineTotal) lineTotal.textContent = formatPrice(item.price * item.qty);
}

/* --------------------------------------------------------------------------
   Carrito: abrir / cerrar / comprar
   -------------------------------------------------------------------------- */
function openCart() {
  if (!els.cartDrawer || state.cartOpen) return;

  closeMenu();
  clearTimeout(state.closeTimer);
  state.cartOpen = true;
  state.lastFocus = document.activeElement;
  els.cartSuccess.hidden = true;

  els.cartOverlay.hidden = false;
  els.cartDrawer.hidden = false;
  document.body.classList.add("no-scroll");
  els.cartToggle.setAttribute("aria-expanded", "true");

  requestAnimationFrame(() => {
    els.cartDrawer.classList.add("is-open");
    els.cartOverlay.classList.add("is-open");
  });

  window.setTimeout(() => els.cartClose.focus(), 80);
}

function closeCart() {
  if (!els.cartDrawer || !state.cartOpen) return;

  state.cartOpen = false;
  els.cartDrawer.classList.remove("is-open");
  els.cartOverlay.classList.remove("is-open");
  els.cartToggle.setAttribute("aria-expanded", "false");
  document.body.classList.remove("no-scroll");

  clearTimeout(state.closeTimer);
  state.closeTimer = window.setTimeout(() => {
    els.cartDrawer.hidden = true;
    els.cartOverlay.hidden = true;
    els.cartSuccess.hidden = true;

    if (state.lastFocus && typeof state.lastFocus.focus === "function") {
      state.lastFocus.focus();
    }
  }, 390);
}

function finishPurchase() {
  if (state.cart.length === 0) return;

  state.cart = [];
  saveCart();
  updateCartUI();

  els.cartSuccess.hidden = false;
  els.successClose.focus();
}

function scrollToProducts() {
  closeCart();
  const section = document.getElementById("productos");
  if (!section) {
    window.location.href = "productos.html";
    return;
  }
  window.setTimeout(() => {
    section.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  }, 120);
}

/* --------------------------------------------------------------------------
   Productos: API y render
   -------------------------------------------------------------------------- */
/* Precio determinista a partir de la puntuación y la popularidad en Kitsu */
function priceFromRating(base, extra, rating, users) {
  const score = clamp(Number.isFinite(rating) ? rating : 75, 0, 100);
  const popularity = Math.max(0, Number.isFinite(users) ? users : 0);
  const scarcity = ((100 - score) / 100) * extra;
  const demand = Math.min(popularity / 250000, 1) * 4;
  return Math.round((base + scarcity + demand) * 10) / 10;
}

function getKitsuTitle(attributes) {
  const titles = attributes && attributes.titles;
  const title =
    (titles && (titles.en || titles.en_us)) ||
    (attributes && attributes.canonicalTitle) ||
    "Título desconocido";
  return String(title).trim();
}

/* Convierte un anime o manga de Kitsu en un producto de la tienda */
function mapKitsuItem(item, kind) {
  if (!item || item.id === undefined) return null;

  const attributes = item.attributes || {};
  const poster = attributes.posterImage || {};
  const image = poster.large || poster.original || poster.medium || poster.small || "";
  if (!image || attributes.nsfw === true) return null;

  const score = Number(attributes.averageRating);
  const users = Number(attributes.userCount);
  const title = getKitsuTitle(attributes);
  const isPoster = kind === "poster";

  return {
    id: `kitsu-${kind}-${item.id}`,
    title: `${isPoster ? "Póster" : "Manga"} «${title}»`,
    price: isPoster
      ? priceFromRating(18.9, 9, score, users)
      : priceFromRating(11.9, 5, score, users),
    category: isPoster ? "Pósters" : "Manga",
    image,
    remote: true,
  };
}

async function fetchKitsu(path, signal) {
  const response = await fetch(`${CONFIG.apiBase}${path}`, {
    signal,
    headers: { Accept: "application/vnd.api+json" },
  });

  if (!response.ok) {
    throw new Error(`Kitsu respondió con ${response.status}`);
  }

  const payload = await response.json();
  if (!payload || !Array.isArray(payload.data)) {
    throw new Error("Kitsu devolvió una respuesta inesperada");
  }

  return payload.data;
}

function renderSkeletons() {
  if (!els.productGrid) return;

  els.productGrid.setAttribute("aria-busy", "true");
  els.productGrid.innerHTML = Array.from(
    { length: 8 },
    () => `
      <article class="skeleton-card" aria-hidden="true">
        <div class="skeleton skeleton-card__media"></div>
        <div class="skeleton-card__body">
          <div class="skeleton skeleton-line skeleton-line--short"></div>
          <div class="skeleton skeleton-line"></div>
          <div class="skeleton skeleton-line skeleton-line--price"></div>
        </div>
      </article>
    `
  ).join("");
}

function renderProducts() {
  if (!els.productGrid) return;

  const total = state.products.length;
  els.productGrid.setAttribute("aria-busy", "false");

  if (total === 0) {
    els.productGrid.innerHTML = `
      <div class="empty-state">
        <h3>No hay productos disponibles</h3>
        <p>No pudimos cargar el catálogo. Recargá la página para volver a intentarlo.</p>
      </div>
    `;
    if (els.resultsInfo) els.resultsInfo.textContent = "0 productos disponibles.";
    return;
  }

  const suffix = state.usingFallback
    ? " · colección local (la API no está disponible)"
    : " · incluye pósters y mangas de Kitsu";
  if (els.resultsInfo) {
    els.resultsInfo.textContent = `Mostrando ${total} productos${suffix}.`;
  }

  els.productGrid.innerHTML = state.products
    .map((product, index) => productCardTemplate(product, index))
    .join("");
}

function productCardTemplate(product, index) {
  const image = product.image || getFallbackImage(product.category);

  return `
    <article class="product-card" style="--i:${index}">
      <div class="product-card__media">
        <img
          src="${escapeHtml(image)}"
          alt="${escapeHtml(product.title)}"
          width="300"
          height="300"
          loading="lazy"
          decoding="async"
          data-category="${escapeHtml(product.category)}">
      </div>
      <div class="product-card__body">
        <h3 class="product-card__title">${escapeHtml(product.title)}</h3>
        <div class="product-card__foot">
          <span class="product-card__price">${formatPrice(product.price)}</span>
          <button type="button" class="add-btn" data-add="${escapeHtml(product.id)}"
            aria-label="Agregar ${escapeHtml(product.title)} al carrito">
            <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M6 8h12l-1.2 11.2a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.8L6 8Z"></path>
              <path d="M9 8V6a3 3 0 0 1 6 0v2"></path>
              <path d="M12 12v4M10 14h4"></path>
            </svg>
          </button>
        </div>
      </div>
    </article>
  `;
}

async function loadProducts() {
  renderSkeletons();

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 15000);
  let apiProducts = [];

  try {
    const [animeResult, mangaResult] = await Promise.allSettled([
      fetchKitsu(
        `/anime?page%5Blimit%5D=${CONFIG.apiLimitAnime}&sort=-userCount`,
        controller.signal
      ),
      fetchKitsu(
        `/manga?page%5Blimit%5D=${CONFIG.apiLimitManga}&sort=-userCount`,
        controller.signal
      ),
    ]);

    if (animeResult.status === "fulfilled") {
      apiProducts = apiProducts.concat(
        animeResult.value
          .map((item) => mapKitsuItem(item, "poster"))
          .filter(Boolean)
      );
    } else {
      console.warn("No se pudo cargar anime desde Kitsu:", animeResult.reason);
    }

    if (mangaResult.status === "fulfilled") {
      apiProducts = apiProducts.concat(
        mangaResult.value
          .map((item) => mapKitsuItem(item, "manga"))
          .filter(Boolean)
      );
    } else {
      console.warn("No se pudo cargar manga desde Kitsu:", mangaResult.reason);
    }
  } catch (error) {
    console.warn("No se pudo cargar el catálogo de Kitsu:", error);
  } finally {
    clearTimeout(timeout);
  }

  state.products = [
    ...LOCAL_PRODUCTS.map((product) => ({ ...product })),
    ...apiProducts,
  ];
  state.usingFallback = apiProducts.length === 0;

  renderProducts();
}

/* --------------------------------------------------------------------------
   Formulario de contacto
   -------------------------------------------------------------------------- */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;

function getFieldError(name, value) {
  const text = String(value || "").trim();

  if (name === "name") {
    if (!text) return "Ingresá tu nombre.";
    if (text.length < 2) return "El nombre debe tener al menos 2 caracteres.";
  }

  if (name === "email") {
    if (!text) return "Ingresá tu correo electrónico.";
    if (!EMAIL_PATTERN.test(text)) {
      return "Ingresá un correo válido, por ejemplo nombre@correo.com.";
    }
  }

  if (name === "message") {
    if (!text) return "Escribí tu mensaje.";
    if (text.length < 10) return "El mensaje debe tener al menos 10 caracteres.";
  }

  return "";
}

function getFieldElements(name) {
  if (!els.contactForm) return null;
  return {
    input: els.contactForm.querySelector(`[name="${name}"]`),
    error: document.getElementById(`${name}-error`),
  };
}

function setFieldError(name, message) {
  const field = getFieldElements(name);
  if (!field || !field.input) return;

  field.input.setAttribute("aria-invalid", message ? "true" : "false");
  if (field.error) field.error.textContent = message;
}

function validateField(name) {
  const field = getFieldElements(name);
  if (!field || !field.input) return true;

  const message = getFieldError(name, field.input.value);
  setFieldError(name, message);
  return !message;
}

function validateContactForm() {
  const names = ["name", "email", "message"];
  let firstInvalid = null;

  names.forEach((name) => {
    const valid = validateField(name);
    if (!valid && !firstInvalid) {
      firstInvalid = getFieldElements(name).input;
    }
  });

  if (firstInvalid) firstInvalid.focus();
  return !firstInvalid;
}

function clearFieldErrors() {
  ["name", "email", "message"].forEach((name) => setFieldError(name, ""));
  if (els.formStatus) {
    els.formStatus.textContent = "";
    els.formStatus.className = "form-status";
  }
}

async function submitContactForm(event) {
  event.preventDefault();

  if (!els.contactForm) return;

  if (!validateContactForm()) {
    els.formStatus.className = "form-status is-error";
    els.formStatus.textContent = "Revisá los campos marcados antes de enviar.";
    return;
  }

  const endpoint = els.contactForm.getAttribute("action") || "";

  if (endpoint.includes("YOUR_FORM_ID")) {
    els.formStatus.className = "form-status is-info";
    els.formStatus.textContent =
      "Formulario validado. Para activar el envío real, reemplazá YOUR_FORM_ID por tu ID de Formspree.";
    return;
  }

  const originalLabel = els.submitBtn.textContent;
  els.submitBtn.disabled = true;
  els.submitBtn.textContent = "Enviando…";
  els.formStatus.className = "form-status";
  els.formStatus.textContent = "";

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      body: new FormData(els.contactForm),
      headers: { Accept: "application/json" },
    });

    if (response.ok) {
      els.contactForm.reset();
      clearFieldErrors();
      els.formStatus.className = "form-status is-success";
      els.formStatus.textContent =
        "¡Mensaje enviado! Gracias por escribirnos; te respondemos dentro de las 24 h hábiles.";
    } else {
      let detail = "";
      try {
        const data = await response.json();
        if (Array.isArray(data.errors)) {
          detail = data.errors.map((error) => error.message).join(" ");
        }
      } catch (parseError) {
        detail = "";
      }

      els.formStatus.className = "form-status is-error";
      els.formStatus.textContent =
        detail || "No pudimos enviar el mensaje. Revisá los datos o escribinos a hola@akumakawaii.com.";
    }
  } catch (error) {
    els.formStatus.className = "form-status is-error";
    els.formStatus.textContent =
      "Hubo un problema de conexión. Probá de nuevo o escribinos a hola@akumakawaii.com.";
  } finally {
    els.submitBtn.disabled = false;
    els.submitBtn.textContent = originalLabel;
  }
}

/* --------------------------------------------------------------------------
   Header, menú móvil y scrollspy
   -------------------------------------------------------------------------- */
function closeMenu() {
  els.header.classList.remove("nav-open");
  els.menuToggle.setAttribute("aria-expanded", "false");
  els.menuToggle.setAttribute("aria-label", "Abrir menú de navegación");
}

function toggleMenu() {
  const isOpen = els.header.classList.toggle("nav-open");
  els.menuToggle.setAttribute("aria-expanded", String(isOpen));
  els.menuToggle.setAttribute(
    "aria-label",
    isOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación"
  );
}

function initHeader() {
  els.menuToggle.addEventListener("click", toggleMenu);

  els.navList.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", (event) => {
    if (!els.header.classList.contains("nav-open")) return;
    if (!els.header.contains(event.target)) closeMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && els.header.classList.contains("nav-open")) {
      closeMenu();
      els.menuToggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 960) closeMenu();
  });

  const onScroll = () => {
    els.header.classList.toggle("is-scrolled", window.scrollY > 8);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

/* --------------------------------------------------------------------------
   Eventos de productos y carrito
   -------------------------------------------------------------------------- */
function initCartEvents() {
  els.cartToggle.addEventListener("click", openCart);
  els.cartClose.addEventListener("click", closeCart);
  els.cartOverlay.addEventListener("click", closeCart);
  els.continueShopping.addEventListener("click", closeCart);
  els.emptyShop.addEventListener("click", scrollToProducts);
  els.checkoutBtn.addEventListener("click", finishPurchase);
  els.successClose.addEventListener("click", () => {
    els.cartSuccess.hidden = true;
    closeCart();
  });

  els.cartList.addEventListener("click", (event) => {
    const actionButton = event.target.closest("[data-cart-action]");
    if (!actionButton) return;

    const { cartAction, id } = actionButton.dataset;

    if (cartAction === "remove") {
      removeCartItem(id);
    } else if (cartAction === "increase") {
      changeQty(id, 1);
    } else if (cartAction === "decrease") {
      changeQty(id, -1);
    }
  });

  els.cartList.addEventListener("change", (event) => {
    const input = event.target.closest("[data-qty]");
    if (!input) return;
    setQty(input.dataset.id, input.value);
  });

  /* Imagen rota en el carrito: usar respaldo local */
  els.cartList.addEventListener(
    "error",
    (event) => {
      const image = event.target;
      if (!(image instanceof HTMLImageElement) || image.dataset.fallbackApplied) return;
      image.dataset.fallbackApplied = "true";
      image.src = getFallbackImage(image.dataset.category);
    },
    true
  );

  document.addEventListener("keydown", (event) => {
    if (!state.cartOpen) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeCart();
      return;
    }

    if (event.key !== "Tab") return;

    const focusable = Array.from(
      els.cartDrawer.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), textarea, select, [tabindex]:not([tabindex="-1"])'
      )
    ).filter((element) => element.offsetParent !== null);

    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
}

function initProductEvents() {
  if (!els.productGrid) return;

  els.productGrid.addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-add]");
    if (!addButton) return;

    const product = state.products.find((item) => item.id === addButton.dataset.add);
    if (!product) return;

    addToCart(product);
    addButton.classList.add("is-added");
    window.setTimeout(() => addButton.classList.remove("is-added"), 900);
  });

  /* Imagen remota rota en las cards: usar respaldo local por categoría */
  els.productGrid.addEventListener(
    "error",
    (event) => {
      const image = event.target;
      if (!(image instanceof HTMLImageElement) || image.dataset.fallbackApplied) return;
      image.dataset.fallbackApplied = "true";
      image.src = getFallbackImage(image.dataset.category);
    },
    true
  );
}

function initContactForm() {
  if (!els.contactForm) return;

  ["name", "email", "message"].forEach((name) => {
    const field = getFieldElements(name);
    if (!field || !field.input) return;

    field.input.addEventListener("blur", () => validateField(name));
    field.input.addEventListener("input", () => {
      if (field.input.getAttribute("aria-invalid") === "true") {
        validateField(name);
      }
    });
  });

  els.contactForm.addEventListener("submit", submitContactForm);
}

/* --------------------------------------------------------------------------
   Inicialización
   -------------------------------------------------------------------------- */
function init() {
  cacheDom();

  if (els.year) els.year.textContent = String(new Date().getFullYear());

  state.cart = readCart();
  updateCartUI();

  initHeader();
  initCartEvents();
  initProductEvents();
  initContactForm();

  if (els.productGrid) loadProducts();
}

init();
