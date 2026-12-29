/* =========================================================
   Free Leash · Tienda demo
   Configura aquí precios, colores y envío.
   ========================================================= */
const CONFIG = {
  currency: "USD",
  price: 19.95,            // Precio de lista, con impuestos incluidos
  compareAt: 29.95,
  roundTotalToDollar: true, // 1 unidad = $20.00 | 2 unidades = $40.00
  defaultState: "FL",
  storageKey: "freeleash_cart_v1",
  // Envío local: gratis dentro del radio o desde 3 unidades (más de 2)
  store: {
    label: "Miami, FL",
    lat: 25.7617,
    lng: -80.1918,
    radiusKm: 5,          // 5 km ≈ 3.11 mi
    fee: 4.95             // Envío estándar fuera del radio
  },
  freeFromUnits: 3,       // "más de 2 productos" = 3 o más
  colors: {
    verde: { name: "Verde lima", hex: "#C6F135", img: "assets/img/verde.jpg" },
    azul:  { name: "Azul rey",   hex: "#2E6BE6", img: "assets/img/azul.jpg" },
    rosa:  { name: "Rosa fucsia", hex: "#E31C79", img: "assets/img/rosa.jpg" },
    navy:  { name: "Azul marino", hex: "#1E2A44", img: "assets/img/navy.jpg" },
    negro: { name: "Negro", hex: "#141518", img: "assets/img/negro.jpg" }
  }
};

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: CONFIG.currency });
const $  = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ---------------- Estado del carrito ---------------- */
let cart = [];
try {
  const raw = localStorage.getItem(CONFIG.storageKey);
  if (raw) cart = JSON.parse(raw).filter(it => it && CONFIG.colors[it.color] && it.qty > 0);
} catch { cart = []; }

const saveCart = () => {
  try { localStorage.setItem(CONFIG.storageKey, JSON.stringify(cart)); } catch {}
};

const cartCount = () => cart.reduce((n, it) => n + it.qty, 0);
const cartSubtotal = () => cart.reduce((n, it) => n + it.qty * CONFIG.price, 0);

/* ---------------- Impuesto de venta de EE. UU. ----------------
   Tasa combinada estado + promedio local (1 de enero de 2026).
   Fuente: Tax Foundation, "State and Local Sales Tax Rates, 2026"
   https://taxfoundation.org/data/all/state/sales-tax-rates/
   El precio de lista ya incluye el impuesto y el total se redondea
   a dólar entero, así que el cargo es siempre $20.00 por unidad. */
const US_STATES = [
  { c: "AL", n: "Alabama", r: 9.46 }, { c: "AK", n: "Alaska", r: 1.82 },
  { c: "AZ", n: "Arizona", r: 8.52 }, { c: "AR", n: "Arkansas", r: 9.46 },
  { c: "CA", n: "California", r: 8.99 }, { c: "CO", n: "Colorado", r: 7.89 },
  { c: "CT", n: "Connecticut", r: 6.35 }, { c: "DE", n: "Delaware", r: 0.00 },
  { c: "DC", n: "Distrito de Columbia", r: 6.00 }, { c: "FL", n: "Florida", r: 6.98 },
  { c: "GA", n: "Georgia", r: 7.49 }, { c: "HI", n: "Hawái", r: 4.50 },
  { c: "ID", n: "Idaho", r: 6.03 }, { c: "IL", n: "Illinois", r: 8.96 },
  { c: "IN", n: "Indiana", r: 7.00 }, { c: "IA", n: "Iowa", r: 6.94 },
  { c: "KS", n: "Kansas", r: 8.69 }, { c: "KY", n: "Kentucky", r: 6.00 },
  { c: "LA", n: "Luisiana", r: 10.11 }, { c: "ME", n: "Maine", r: 5.50 },
  { c: "MD", n: "Maryland", r: 6.00 }, { c: "MA", n: "Massachusetts", r: 6.25 },
  { c: "MI", n: "Míchigan", r: 6.00 }, { c: "MN", n: "Minnesota", r: 8.14 },
  { c: "MS", n: "Misisipi", r: 7.06 }, { c: "MO", n: "Misuri", r: 8.44 },
  { c: "MT", n: "Montana", r: 0.00 }, { c: "NE", n: "Nebraska", r: 6.98 },
  { c: "NV", n: "Nevada", r: 8.24 }, { c: "NH", n: "Nuevo Hampshire", r: 0.00 },
  { c: "NJ", n: "Nueva Jersey", r: 6.60 }, { c: "NM", n: "Nuevo México", r: 7.67 },
  { c: "NY", n: "Nueva York", r: 8.54 }, { c: "NC", n: "Carolina del Norte", r: 7.00 },
  { c: "ND", n: "Dakota del Norte", r: 7.09 }, { c: "OH", n: "Ohio", r: 7.29 },
  { c: "OK", n: "Oklahoma", r: 9.06 }, { c: "OR", n: "Oregón", r: 0.00 },
  { c: "PA", n: "Pensilvania", r: 6.34 }, { c: "RI", n: "Rhode Island", r: 7.00 },
  { c: "SC", n: "Carolina del Sur", r: 7.49 }, { c: "SD", n: "Dakota del Sur", r: 6.11 },
  { c: "TN", n: "Tennessee", r: 9.61 }, { c: "TX", n: "Texas", r: 8.20 },
  { c: "UT", n: "Utah", r: 7.42 }, { c: "VT", n: "Vermont", r: 6.39 },
  { c: "VA", n: "Virginia", r: 5.77 }, { c: "WA", n: "Washington", r: 9.51 },
  { c: "WV", n: "Virginia Occidental", r: 6.59 }, { c: "WI", n: "Wisconsin", r: 5.72 },
  { c: "WY", n: "Wyoming", r: 5.56 }
];

let selectedState = CONFIG.defaultState;
const isUS = () => ($("#countrySel")?.value ?? "US") === "US";
const stateMeta = () => US_STATES.find(s => s.c === selectedState) || { n: "", r: 0 };
const taxRate = () => stateMeta().r / 100;

/* ---------------- Envío por distancia ----------------
   Gratis si el pedido lleva más de 2 unidades o si el destino está
   dentro del radio de 5 km (3.11 mi) de la tienda. */
let ship = { km: null, mi: null, zip: "", loading: false, error: "" };

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371, toRad = (d) => d * Math.PI / 180;
  const dLat = toRad(lat2 - lat1), dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const shippingFreeByUnits = () => cartCount() >= CONFIG.freeFromUnits;
const shippingFreeByDistance = () => ship.km !== null && ship.km <= CONFIG.store.radiusKm;
const shippingFee = () => {
  if (!cart.length) return 0;
  if (shippingFreeByUnits() || shippingFreeByDistance()) return 0;
  return CONFIG.store.fee;
};

// Total a cobrar: precio de lista (impuesto incluido) redondeado a dólar entero + envío
const cartTotal = () => (cart.length ? Math.round(cartSubtotal()) + shippingFee() : 0);
const roundingAdjust = () => Math.round((Math.round(cartSubtotal()) - cartSubtotal()) * 100) / 100;
// Parte del total que corresponde al impuesto (incluido, no se suma)
const taxIncluded = () => isUS() ? Math.round(cartSubtotal()) * taxRate() / (1 + taxRate()) : 0;

function shippingLabel() {
  if (!cart.length) return "Gratis";
  if (shippingFreeByUnits()) return "Gratis (3+ unidades)";
  if (shippingFreeByDistance()) return "Gratis (dentro de 5 km)";
  if (ship.km !== null) return money.format(CONFIG.store.fee);
  return ship.loading ? "Calculando…" : "Se calcula con tu código postal";
}

function distanceLabel() {
  if (ship.km === null) return "";
  return `${ship.km.toFixed(1)} km (${ship.mi.toFixed(1)} mi)`;
}

function updateZipStatus() {
  const el = $("#zipStatus");
  if (!el) return;
  if (!isUS()) {
    el.textContent = "Los envíos fuera de EE. UU. se cotizan aparte.";
    return;
  }
  if (shippingFreeByUnits()) {
    el.textContent = `Envío gratis por llevar ${cartCount()} unidades.`;
    return;
  }
  if (ship.loading) {
    el.textContent = "Calculando la distancia…";
    return;
  }
  if (ship.km !== null) {
    el.textContent = shippingFreeByDistance()
      ? `Estás a ${distanceLabel()} de ${CONFIG.store.label}: envío gratis.`
      : `Estás a ${distanceLabel()} de ${CONFIG.store.label}: envío estándar ${money.format(CONFIG.store.fee)} (gratis a menos de ${CONFIG.store.radiusKm} km o desde ${CONFIG.freeFromUnits} unidades).`;
    return;
  }
  if (ship.error) {
    el.textContent = `No pudimos calcular la distancia (${ship.error}). Se aplica el envío estándar de ${money.format(CONFIG.store.fee)}.`;
    return;
  }
  el.textContent = "Envío gratis a menos de 5 km (3.1 mi) de la tienda o desde 3 unidades.";
}

async function lookupDistance(zip) {
  const clean = String(zip || "").trim();
  if (!/^\d{5}$/.test(clean) || !isUS()) {
    ship = { km: null, mi: null, zip: "", loading: false, error: "" };
    renderCart();
    return;
  }
  ship = { km: null, mi: null, zip: clean, loading: true, error: "" };
  renderCart();
  if (checkout.classList.contains("is-open")) renderSummary();
  try {
    const res = await fetch(`https://api.zippopotam.us/us/${clean}`);
    if (!res.ok) throw new Error("código postal no encontrado");
    const data = await res.json();
    const place = data.places && data.places[0];
    if (!place) throw new Error("código postal no encontrado");
    const km = haversineKm(CONFIG.store.lat, CONFIG.store.lng, parseFloat(place.latitude), parseFloat(place.longitude));
    ship = { km, mi: km * 0.621371, zip: clean, loading: false, error: "" };
  } catch (err) {
    ship = { km: null, mi: null, zip: clean, loading: false, error: err.message };
  }
  renderCart();
  if (checkout.classList.contains("is-open")) renderSummary();
}

function addItem(color, qty) {
  const existing = cart.find(it => it.color === color);
  if (existing) existing.qty = Math.min(20, existing.qty + qty);
  else cart.push({ color, qty });
  saveCart();
  renderCart();
  toast(`${CONFIG.colors[color].name} · añadido al carrito`);
  window.FLAnalytics?.track("add_to_cart", { color, qty });
}

function setQty(color, qty) {
  const item = cart.find(it => it.color === color);
  if (!item) return;
  item.qty = Math.max(0, Math.min(20, qty));
  if (item.qty === 0) cart = cart.filter(it => it.color !== color);
  saveCart();
  renderCart();
}

function removeItem(color) {
  cart = cart.filter(it => it.color !== color);
  saveCart();
  renderCart();
}

/* ---------------- Render del carrito ---------------- */
const cartBody = $("#cartBody");
const cartFoot = $("#cartFoot");
const cartCountEl = $("#cartCount");

function renderCart() {
  const count = cartCount();
  cartCountEl.textContent = count;
  cartCountEl.dataset.empty = count === 0 ? "true" : "false";

  if (!cart.length) {
    cartBody.innerHTML = `
      <div class="cart-empty">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 7h12l-1.2 12.1a2 2 0 0 1-2 1.9H9.2a2 2 0 0 1-2-1.9L6 7Z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M9 7a3 3 0 0 1 6 0" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>
        <h3>Tu carrito está vacío</h3>
        <p>Elige tu color favorito y empieza a pasear con las manos libres.</p>
        <button class="btn btn--dark" type="button" data-go-shop>Ver Free Leash</button>
      </div>`;
    cartFoot.hidden = true;
    return;
  }

  cartBody.innerHTML = cart.map(it => {
    const c = CONFIG.colors[it.color];
    return `
      <article class="citem" data-color="${it.color}">
        <img class="citem__img" src="${c.img}" alt="Free Leash ${c.name}" width="78" height="78" />
        <div>
          <div class="citem__top">
            <div>
              <h4>Free Leash 3 en 1</h4>
              <p class="citem__color">${c.name}</p>
            </div>
            <span class="citem__price">${money.format(Math.round(CONFIG.price * it.qty))}</span>
          </div>
          <div class="citem__bottom">
            <span class="miniqty">
              <button type="button" data-dec aria-label="Quitar una unidad de ${c.name}">−</button>
              <span>${it.qty}</span>
              <button type="button" data-inc aria-label="Añadir una unidad de ${c.name}">+</button>
            </span>
            <button class="citem__remove" type="button" data-remove>Eliminar</button>
          </div>
        </div>
      </article>`;
  }).join("");

  cartFoot.hidden = false;
  $("#cartShipping").textContent = shippingLabel();
  $("#cartTax").textContent = "Incluidos";
  $("#cartTotal").textContent = money.format(cartTotal());
  updateZipStatus();
}

cartBody.addEventListener("click", e => {
  const row = e.target.closest(".citem");
  if (e.target.closest("[data-go-shop]")) { closeCart(); scrollToSection("#producto"); return; }
  if (!row) return;
  const color = row.dataset.color;
  const item = cart.find(it => it.color === color);
  if (e.target.closest("[data-inc]")) setQty(color, item.qty + 1);
  if (e.target.closest("[data-dec]")) setQty(color, item.qty - 1);
  if (e.target.closest("[data-remove]")) removeItem(color);
});

/* ---------------- Galería + color ---------------- */
const galleryMain = $("#galleryMain");
const galleryBadge = $("#galleryBadge");
const colorNameEl = $("#colorName");
let selectedColor = "verde";

function selectColor(color, { syncGallery = true } = {}) {
  const c = CONFIG.colors[color];
  if (!c) return;
  selectedColor = color;

  $$(".swatch").forEach(btn => {
    const on = btn.dataset.color === color;
    btn.classList.toggle("is-active", on);
    btn.setAttribute("aria-pressed", String(on));
  });
  $$(".thumb").forEach(btn => {
    const on = btn.dataset.color === color;
    btn.classList.toggle("is-active", on);
    btn.setAttribute("aria-selected", String(on));
  });
  if (colorNameEl) colorNameEl.textContent = c.name;
  if (syncGallery && galleryMain) {
    galleryMain.src = c.img;
    galleryMain.alt = `Free Leash ${c.name}`;
    galleryBadge.textContent = c.name;
  }
}

$$(".swatch").forEach(btn => btn.addEventListener("click", () => selectColor(btn.dataset.color)));
$$(".thumb").forEach(btn => btn.addEventListener("click", () => {
  if (galleryMain) {
    galleryMain.src = btn.dataset.img;
    galleryMain.alt = btn.dataset.alt || "Free Leash";
  }
  if (galleryBadge) galleryBadge.textContent = btn.dataset.label;
  selectColor(btn.dataset.color, { syncGallery: false });
}));

/* ---------------- Cantidad ---------------- */
const qtyInput = $("#qty");
const getQty = () => Math.max(1, Math.min(20, parseInt(qtyInput.value, 10) || 1));
$$(".qty__btn").forEach(btn => btn.addEventListener("click", () => {
  qtyInput.value = Math.max(1, Math.min(20, getQty() + Number(btn.dataset.step)));
}));
qtyInput.addEventListener("change", () => { qtyInput.value = getQty(); });

/* ---------------- Carrito: acciones ---------------- */
$("#addToCart").addEventListener("click", () => { addItem(selectedColor, getQty()); openCart(); });

// Añadido rápido desde las tarjetas de color
document.addEventListener("click", e => {
  const trigger = e.target.closest("[data-add-color]");
  if (!trigger) return;
  addItem(trigger.dataset.addColor, 1);
  selectColor(trigger.dataset.addColor);
  openCart();
});
$("#buyNow").addEventListener("click", () => { addItem(selectedColor, getQty()); openCheckout(); });

/* ---------------- Drawer ---------------- */
const drawer = $("#drawer");
function openCart() {
  renderCart();
  drawer.classList.add("is-open");
  drawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("is-locked");
  $(".drawer__panel").focus?.();
}
function closeCart() {
  drawer.classList.remove("is-open");
  drawer.setAttribute("aria-hidden", "true");
  if (!$("#checkout").classList.contains("is-open")) document.body.classList.remove("is-locked");
}
$("#cartOpen").addEventListener("click", openCart);
$$("[data-close-cart]").forEach(el => el.addEventListener("click", closeCart));

/* ---------------- Checkout ---------------- */
const checkout = $("#checkout");
const checkoutForm = $("#checkoutForm");
const successBox = $("#success");

function openCheckout() {
  if (!cart.length) { toast("Añade un producto antes de finalizar la compra"); return; }
  closeCart();
  renderSummary();
  checkout.classList.add("is-open");
  checkout.setAttribute("aria-hidden", "false");
  document.body.classList.add("is-locked");
  checkoutForm.hidden = false;
  successBox.hidden = true;
  $$("input, select", checkoutForm).forEach(f => f.removeAttribute("aria-invalid"));
  const z = $("#zipInput");
  if (z && /^\d{5}$/.test(z.value) && ship.zip !== z.value) lookupDistance(z.value);
  setTimeout(() => $("input[name=name]", checkoutForm)?.focus(), 260);
}
function closeCheckout() {
  checkout.classList.remove("is-open");
  checkout.setAttribute("aria-hidden", "true");
  document.body.classList.remove("is-locked");
}
$("#checkoutBtn").addEventListener("click", openCheckout);
$$("[data-close-checkout]").forEach(el => el.addEventListener("click", closeCheckout));

function renderSummary() {
  const total = cartTotal();

  // El cliente ve un único total: el impuesto de venta del estado se calcula
  // por dentro y ya está incluido en el precio final.
  $("#checkoutSummary").innerHTML = `
    ${cart.map(it => `<div class="row row--muted"><span>${CONFIG.colors[it.color].name} × ${it.qty}</span></div>`).join("")}
    <div class="row row--muted"><span>Envío</span><span>${shippingLabel()}</span></div>
    ${ship.km !== null ? `<div class="row row--muted"><span>Distancia</span><span>${distanceLabel()}</span></div>` : ""}
    <div class="row row--muted"><span>Impuestos</span><span>Incluidos</span></div>
    <div class="row row--total"><span>Total a pagar</span><strong>${money.format(total)}</strong></div>`;

  $("#checkoutTotal").textContent = money.format(total);
  updateZipStatus();

  const hint = $("#taxHint");
  if (hint) {
    hint.textContent = isUS()
      ? "El total ya incluye los impuestos de venta de tu estado. No se añade nada más al pagar."
      : "Los pedidos fuera de EE. UU. no incluyen impuesto de venta; los aranceles se pagan al recibir.";
  }
  return total;
}

checkoutForm.addEventListener("submit", e => {
  e.preventDefault();
  const fields = $$("input, select", checkoutForm);
  let ok = true;
  fields.forEach(f => {
    const valid = f.checkValidity();
    f.setAttribute("aria-invalid", String(!valid));
    if (!valid) ok = false;
  });
  if (!ok) {
    const first = fields.find(f => f.getAttribute("aria-invalid") === "true");
    first?.focus();
    toast("Revisa los campos marcados");
    return;
  }
  const id = "FL-" + Math.floor(10000 + Math.random() * 89999);
  $("#orderId").textContent = id;
  $("#orderTotal").textContent = money.format(cartTotal());
  window.FLAnalytics?.track("order_placed", { total: cartTotal(), state: selectedState });
  checkoutForm.hidden = true;
  successBox.hidden = false;
  cart = [];
  saveCart();
  renderCart();
});

/* ---------------- Impuestos: selector de estado ---------------- */
const countrySel = $("#countrySel");
const stateSel = $("#stateSel");
const stateWrap = $("#stateWrap");

US_STATES.forEach(s => {
  const opt = document.createElement("option");
  opt.value = s.c;
  opt.textContent = s.n;
  stateSel.appendChild(opt);
});
stateSel.value = CONFIG.defaultState;

function syncStateField({ keepSelection = false } = {}) {
  const us = countrySel.value === "US";
  stateWrap.hidden = !us;
  stateSel.required = us;
  if (us && !stateSel.value) stateSel.value = CONFIG.defaultState;
  if (!us && !keepSelection) stateSel.value = "";
  if (!us) ship = { km: null, mi: null, zip: "", loading: false, error: "" };
  selectedState = us ? (stateSel.value || CONFIG.defaultState) : "";
  renderCart();
  if (checkout.classList.contains("is-open")) renderSummary();
}

countrySel.addEventListener("change", () => syncStateField());
stateSel.addEventListener("change", () => syncStateField({ keepSelection: true }));

/* Distancia por código postal (envío local) */
const zipInput = $("#zipInput");
let zipTimer;
zipInput?.addEventListener("input", () => {
  const clean = zipInput.value.replace(/\D/g, "").slice(0, 5);
  if (zipInput.value !== clean) zipInput.value = clean;
  clearTimeout(zipTimer);
  zipTimer = setTimeout(() => lookupDistance(clean), 450);
});

/* ---------------- Toast ---------------- */
let toastTimer;
const toastEl = $("#toast");
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("is-show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("is-show"), 2600);
}

/* ---------------- Header / navegación ---------------- */
const header = $("#header");
const onScroll = () => header.classList.toggle("is-stuck", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

const burger = $("#burger");
const nav = $("#nav");
const mobileNav = document.createElement("div");
mobileNav.className = "mobile-nav";
mobileNav.hidden = true;
mobileNav.innerHTML = `${nav.innerHTML}<button class="btn btn--dark" type="button" data-scroll="#producto">Comprar · ${money.format(CONFIG.price)}</button>`;
header.appendChild(mobileNav);

burger.addEventListener("click", () => {
  const open = burger.getAttribute("aria-expanded") === "true";
  burger.setAttribute("aria-expanded", String(!open));
  mobileNav.hidden = open;
});
mobileNav.addEventListener("click", e => {
  if (e.target.closest("a, [data-scroll]")) {
    burger.setAttribute("aria-expanded", "false");
    mobileNav.hidden = true;
  }
});

function scrollToSection(hash) {
  const target = document.querySelector(hash);
  if (!target) return;
  const offset = header.offsetHeight + 12;
  const y = target.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top: y, behavior: "smooth" });
}
document.addEventListener("click", e => {
  const trigger = e.target.closest("[data-scroll]");
  if (trigger) { e.preventDefault(); scrollToSection(trigger.dataset.scroll); }
  const anchor = e.target.closest('a[href^="#"]:not([href="#"])');
  if (anchor) { e.preventDefault(); scrollToSection(anchor.getAttribute("href")); }
});

/* ---------------- Video del hero ---------------- */
const heroVideo = $("#heroVideo");
const heroToggle = $("#heroToggle");
const heroSound = $("#heroSound");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (heroVideo && reduceMotion) {
  heroVideo.removeAttribute("autoplay");
  heroVideo.pause?.();
}

heroToggle?.addEventListener("click", () => {
  if (heroVideo.paused) {
    heroVideo.play();
    heroToggle.setAttribute("aria-label", "Pausar video de fondo");
    heroToggle.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`;
  } else {
    heroVideo.pause();
    heroToggle.setAttribute("aria-label", "Reproducir video de fondo");
    heroToggle.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10-6.5-10-6.5Z" fill="currentColor"/></svg>`;
  }
});
heroSound?.addEventListener("click", () => {
  const on = heroVideo.muted;
  heroVideo.muted = !on;
  heroSound.setAttribute("aria-pressed", String(on));
  heroSound.setAttribute("aria-label", on ? "Silenciar video de fondo" : "Activar sonido del video");
  if (on) heroVideo.play?.();
});

/* ---------------- Reveal on scroll ---------------- */
const revealTargets = [
  ".trust__item", ".gallery", ".buybox", ".sec-head", ".vcard", ".bento__card",
  ".steps__list li", ".review", ".acc", ".cta__inner", ".footer__grid > *"
];
if ("IntersectionObserver" in window && !reduceMotion) {
  const io = new IntersectionObserver(entries => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        entry.target.style.transitionDelay = `${Math.min(i * 60, 240)}ms`;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

  revealTargets.forEach(sel => $$(sel).forEach(el => {
    el.classList.add("reveal");
    io.observe(el);
  }));

  // Failsafe: nada queda oculto si el observer no se dispara (anclas, impresión, etc.)
  setTimeout(() => $$(".reveal:not(.is-in)").forEach(el => el.classList.add("is-in")), 1500);
}

/* ---------------- Accesibilidad: ESC ---------------- */
document.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  if (checkout.classList.contains("is-open")) closeCheckout();
  else if (drawer.classList.contains("is-open")) closeCart();
  else if (burger.getAttribute("aria-expanded") === "true") {
    burger.setAttribute("aria-expanded", "false");
    mobileNav.hidden = true;
  }
});

/* ---------------- Init ---------------- */
selectColor("verde");
syncStateField({ keepSelection: true });
renderCart();
$("#year").textContent = new Date().getFullYear();
